"""Practice API: вход, права, попытки, план дня. Две реплики, одна транзакция на команду."""
import json
import os
import random
import secrets
import time
import threading
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote
from uuid import UUID, uuid4

import httpx
import jwt
import psycopg
import redis
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.encoders import jsonable_encoder
from prometheus_client import Counter, Gauge, Histogram, generate_latest
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
bus = redis.Redis(
    host='redis',
    username=os.environ.get('REDIS_USER', 'api'),
    password=os.environ.get('REDIS_PASSWORD'),
    decode_responses=True,
    socket_timeout=2,
)
JWT_PRIVATE_KEY = Path(os.environ.get('JWT_PRIVATE_KEY_FILE', '/secrets/jwt-private.pem')).read_text()
INTERNAL_TOKEN = Path(os.environ.get('INTERNAL_TOKEN_FILE', '/secrets/internal-token')).read_text().strip()
passwords = PasswordHasher()
ACCESS_TTL = 900
ACCESS_REFRESH_WINDOW = 300


def issue_access_token(response: Response, name: str):
    now = int(time.time())
    access = jwt.encode(
        {'sub': name, 'iat': now, 'exp': now + ACCESS_TTL,
         'iss': 'crucible-api', 'aud': 'crucible-content'},
        JWT_PRIVATE_KEY,
        algorithm='EdDSA',
    )
    response.set_cookie('access_token', access, secure=True, httponly=True, samesite='strict', max_age=ACCESS_TTL)


def access_needs_refresh(token: str | None) -> bool:
    if not token:
        return True
    try:
        payload = jwt.decode(token, options={'verify_signature': False})
        return int(payload.get('exp', 0)) - int(time.time()) < ACCESS_REFRESH_WINDOW
    except (jwt.PyJWTError, ValueError, TypeError):
        return True


@app.middleware('http')
async def session(request, call_next):
    if request.url.path in ('/metrics','/ready'):
        return await call_next(request)
    key = 'session:' + request.cookies.get('lite', '')
    request.scope['session'] = json.loads(bus.get(key) or '{}')
    result = await call_next(request)
    if request.url.path == '/api/v1/practice/auth/login' and result.status_code == 200:
        token = secrets.token_urlsafe(32)
        bus.set('session:' + token, json.dumps(request.session), ex=28800)
        result.set_cookie('lite', token, secure=True, httponly=True, samesite='strict')
        issue_access_token(result, request.session['name'])
    elif request.url.path == '/api/v1/practice/auth/logout' and not request.session:
        bus.delete(key)
        result.delete_cookie('lite')
        result.delete_cookie('access_token')
    elif request.session.get('name') and result.status_code < 400:
        if request.url.path == '/api/v1/practice/auth/session' or access_needs_refresh(request.cookies.get('access_token')):
            issue_access_token(result, request.session['name'])
    return result

requests = Counter('crucible_http_requests', 'Запросы', ['service', 'status'])
latency = Histogram('crucible_http_request_duration_seconds', 'Время ответа', ['service'])
pending = Gauge('crucible_outbox_pending', 'Не опубликовано')


def db():
    return psycopg.connect(host='postgres', dbname='practice_db', user='practice',
                           password=os.environ['APP_PASSWORD'], connect_timeout=2, row_factory=dict_row)


with db() as conn:
    for role in ('owner', 'viewer'):
        conn.execute('INSERT INTO users VALUES (%s,%s,%s) ON CONFLICT DO NOTHING',
                     (role, role, passwords.hash(Path("accounts",role).read_text().strip())))


@app.middleware('http')
async def measure(request, call_next):
    with latency.labels('practice').time():
        result = await call_next(request)
    result.headers["X-API-Pod"] = os.environ.get("HOSTNAME", "api")
    requests.labels('practice', result.status_code).inc()
    return result


@app.get("/ready")
def ready():
    with db() as conn:
        conn.execute("SELECT 1")
    bus.ping()
    return {"ok": True}


@app.get('/metrics')
def metrics():
    with db() as conn:
        pending.set(conn.execute('SELECT count(*) FROM outbox WHERE published_at IS NULL').fetchone()['count'])
    return Response(generate_latest(), media_type='text/plain')


@app.post('/api/v1/practice/auth/login')
def login(request: Request, body: dict):
    name = body.get('name', 'owner')
    with db() as conn:
        user = conn.execute('SELECT * FROM users WHERE name=%s', (name,)).fetchone()
    try:
        if not user or not passwords.verify(user['password_hash'], body.get('password', '')):
            raise HTTPException(401)
    except VerifyMismatchError:
        raise HTTPException(401, 'Неверный пароль')
    request.session.update(name=name, csrf=secrets.token_hex(16))
    return request.session


def authorize(request, write=False):
    name = request.session.get('name')
    if not name:
        raise HTTPException(401)
    if write and request.headers.get('x-csrf-token') != request.session['csrf']:
        raise HTTPException(403)
    return name


@app.post('/api/v1/practice/auth/logout')
def logout(request: Request):
    authorize(request, True)
    request.session.clear()
    return {}


def content(path):
    """Запрос к Content Service. Он недоступен — 503, а всё, что материалов не требует, продолжает работать."""
    try:
        answer = httpx.get(
            'http://content:8000' + path,
            headers={'Authorization': 'Bearer ' + INTERNAL_TOKEN},
            timeout=2,
        )
    except httpx.HTTPError:
        raise HTTPException(503, 'Материалы временно недоступны')
    if answer.status_code != 200:
        raise HTTPException(404 if answer.status_code == 404 else 503)
    return answer.json()


def card(key):
    return content('/internal/cards/' + quote(str(key), safe=''))


def today(student):
    midnight = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    order = random.Random(student + str(midnight.date())).sample(content('/internal/daily'), 4)
    tasks = [card(key)['problem'] for key in order]
    return dict(catalog_available=True, settings=dict(timezone='UTC', revision=1),
                plan=dict(id=str(midnight.date()), generated_at=midnight.isoformat(), revision=1,
                          items=tasks[:3], preview_new=tasks[3:]))


def attempt(row):
    # Условие сохранено вместе с попыткой. У попыток прежней версии его нет, тогда спрашиваем Content.
    task = row['data'].get('problem') or card(row['problem'])['problem']
    return {**row, **row['data'], 'problem': task, 'problem_id': task['id'], 'title': task['title']}


@app.get('/api/v1/{path:path}')
def read(path: str, request: Request):
    name = authorize(request)
    if path == 'practice/auth/session':
        return request.session
    if path == 'learning/today':
        key = 'today:' + name + time.strftime(':%Y%m%d', time.gmtime())
        if saved := bus.get(key):
            return dict(json.loads(saved), cache='hit')
        plan = today(name)
        bus.set(key, json.dumps(plan), ex=3600)
        return dict(plan, cache='miss')
    if path == 'learning/extra-practice':
        return dict(status='ready', problem=today(name)['plan']['preview_new'][0])
    with db() as conn:
        if path == 'practice/current':
            row = conn.execute("SELECT * FROM attempts WHERE student=%s AND state IN ('running','paused','verifying')", (name,)).fetchone()
            return dict(attempt=attempt(row) if row else None)
        if path == 'practice/attempts':
            rows = conn.execute('SELECT * FROM attempts WHERE student=%s ORDER BY started_at DESC', (name,))
            return dict(attempts=[dict(attempt(row), verdicts=[p['verdict'] for p in row['data'].get('part_outcomes', [])]) for row in rows])
        if path.startswith('practice/attempts/'):
            row = conn.execute('SELECT * FROM attempts WHERE id=%s AND student=%s', (path.split('/')[2], name)).fetchone()
            if row:
                return attempt(row)
        if path.startswith('reports/jobs/'):
            key = path.split('/')[-1]
            if conn.execute("SELECT 1 FROM outbox WHERE id=%s AND payload->>'student'=%s", (key, name)).fetchone():
                result = bus.get('report:' + key)
                return dict(status='ready', report=json.loads(result)) if result else dict(status='pending')
    raise HTTPException(404)


def change(conn, name, path, body):
    if path == 'practice/users':
        if body['role'] not in ('viewer', 'owner') or len(body['password']) < 12:
            raise HTTPException(422)
        conn.execute('INSERT INTO users VALUES (%s,%s,%s)',
                     (body['name'], body['role'], passwords.hash(body['password'])))
        return dict(name=body['name'], role=body['role'])
    if path == 'practice/attempts':
        task = card(body.get('problem_id'))['problem']
        return attempt(conn.execute('INSERT INTO attempts(id,student,problem,state,data) VALUES (%s,%s,%s,\'running\',%s) RETURNING *',
                                    (uuid4(), name, task['id'], Jsonb(dict(problem=task)))).fetchone())
    if not path.startswith('practice/attempts/') or len(path.split('/')) not in (3, 4):
        raise HTTPException(404)
    parts = path.split('/')
    key, action = parts[2], parts[3] if len(parts) == 4 else 'save'
    row = conn.execute('SELECT * FROM attempts WHERE id=%s AND student=%s FOR UPDATE', (key, name)).fetchone()
    if not row or body.get('expected_revision') != row['revision'] or row['state'] in ('completed', 'abandoned'):
        raise HTTPException(409, 'Обновите попытку')
    data, state = row['data'], row['state']
    if action == 'discard':
        conn.execute('DELETE FROM attempts WHERE id=%s', (key,))
        return dict(deleted=key)
    if action == 'save':
        state = body.get('state', state)
        if state not in ('running', 'paused', 'abandoned', row['state']) or not isinstance(body.get('draft', ''), str):
            raise HTTPException(422)
        data['draft'] = body.get('draft', '')
    elif action == 'submit':
        state = 'verifying'
        solution = card(row['problem'])['solution']
        if body.get('mode') == 'give_up':  # «Не смог решить»: разбор открыт без своего решения
            data.setdefault('help', []).append(dict(kind='solution'))
    elif action == 'complete' and state == 'verifying':
        state = 'completed'
        data.update({k: body[k] for k in ('part_outcomes','effective_support','reflection','freshness','error_tag','error_rule') if k in body})
        data['active_seconds'] = int(time.time() - row['started_at'].timestamp())
        data['job_id'] = str(uuid4())
        payload = dict(student=name, problem=row['problem'], draft=data.get('draft',''), state=state)
        conn.execute('INSERT INTO outbox(id,payload) VALUES (%s,%s)', (data['job_id'], Jsonb(payload)))
    elif action == 'help':
        kind = body['kind']
        data.setdefault('help', []).append(dict(kind=kind))
        if kind in ('theory', 'core'):
            material = content('/api/v1/content/topics/' + attempt(row)['problem']['topic_id'] + '/theory')
        elif kind == 'solution':
            material = dict(text=card(row['problem'])['solution'])
        elif kind in ('h1','h2','h3') and int(kind[1]) <= len(hints := card(row['problem'])['hints']):
            material = dict(text=hints[int(kind[1])-1])
        else:
            raise HTTPException(422)
    else:
        raise HTTPException(422)
    updated = conn.execute("""UPDATE attempts SET data=%s,state=%s,revision=revision+1,
        completed_at=CASE WHEN %s='completed' THEN now() END WHERE id=%s RETURNING *""",
        (Jsonb(data), state, state, key)).fetchone()
    result = attempt(updated)
    if action == 'help':
        return dict(attempt=result, material=material)
    if action == 'submit':
        return dict(attempt=result, solution=dict(text=solution))
    return result


@app.api_route('/api/v1/{path:path}', methods=['POST', 'PATCH', 'DELETE'])
def command(request: Request, path: str, body: dict):
    name = authorize(request, True)
    if (request.method == 'DELETE') != path.endswith('/discard') or (request.method == 'PATCH') != (path.startswith('practice/attempts/') and len(path.split('/')) == 3):
        raise HTTPException(405)
    try:
        command_id = UUID(body['command_id'])
    except (ValueError, KeyError, TypeError):
        raise HTTPException(422)
    try:
        with db() as conn:
            user = conn.execute('SELECT role FROM users WHERE name=%s FOR UPDATE', (name,)).fetchone()
            if not user or user['role'] != 'owner':
                raise HTTPException(403)
            saved = conn.execute('SELECT response FROM receipts WHERE student=%s AND command_id=%s', (name, command_id)).fetchone()
            if saved:
                return saved['response']
            result = jsonable_encoder(change(conn, name, path, body))
            conn.execute('INSERT INTO receipts VALUES (%s,%s,%s)', (name, command_id, Jsonb(result)))
            return result
    except psycopg.errors.UniqueViolation:
        raise HTTPException(409, 'Запись уже существует')


def publish():
    with db() as conn:
        for row in conn.execute('SELECT * FROM outbox WHERE published_at IS NULL FOR UPDATE'):
            bus.xadd('jobs', {'id': str(row['id']), 'payload': json.dumps(row['payload'])})
            conn.execute('UPDATE outbox SET published_at=now() WHERE id=%s', (row['id'],))
        conn.execute("DELETE FROM outbox WHERE published_at < now() - interval '1 day'")


def relay():
    while True:
        try:
            publish()
        except (redis.RedisError, psycopg.Error) as error:
            print(type(error).__name__, flush=True)
        time.sleep(2)


threading.Thread(target=relay, daemon=True).start()
