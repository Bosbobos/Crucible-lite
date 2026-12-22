"""Content Service. Владеет задачами и теорией. Ни базы, ни Redis у него нет: всё лежит в образе."""
import hmac
import os
from pathlib import Path

import jwt
from fastapi import FastAPI, HTTPException, Request
from prometheus_client import Counter, Histogram, start_http_server

import catalog

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
requests = Counter('crucible_http_requests', 'Запросы', ['service', 'status'])
latency = Histogram('crucible_http_request_duration_seconds', 'Время ответа', ['service'])
JWT_PUBLIC_KEY = Path(os.environ.get('JWT_PUBLIC_KEY_FILE', '/secrets/jwt-public.pem')).read_text()
INTERNAL_TOKEN = Path(os.environ.get('INTERNAL_TOKEN_FILE', '/secrets/internal-token')).read_text().strip()
# Метрики на отдельном порту 8001, чтобы Prometheus-агент не имел доступа к HTTP-порту 8000.
start_http_server(8001)


def require_user(request: Request):
    token = request.cookies.get('access_token')
    if not token:
        raise HTTPException(401, 'Требуется вход')
    try:
        return jwt.decode(
            token,
            JWT_PUBLIC_KEY,
            algorithms=['EdDSA'],
            audience='crucible-content',
            issuer='crucible-api',
        )
    except jwt.PyJWTError:
        raise HTTPException(401, 'Недействительный или истёкший токен')


def require_internal(request: Request):
    header = request.headers.get('authorization', '')
    if not header.startswith('Bearer '):
        raise HTTPException(403, 'Только для внутренних сервисов')
    provided = header[7:].strip()
    if not provided or not hmac.compare_digest(provided, INTERNAL_TOKEN):
        raise HTTPException(403, 'Неверный внутренний токен')


@app.middleware('http')
async def measure(request, call_next):
    with latency.labels('content').time():
        result = await call_next(request)
    result.headers['X-API-Pod'] = os.environ.get('HOSTNAME', 'content')
    requests.labels('content', result.status_code).inc()
    return result


@app.get('/ready')
def ready():
    return {'ok': True}


# Открытая часть для вошедших пользователей: проверка подписи Ed25519 локально, без api и Redis.
@app.get('/api/v1/content/catalog')
def listing(request: Request):
    require_user(request)
    return catalog.listing()


@app.get('/api/v1/content/problems/{key}')
def problem(key: str, request: Request):
    require_user(request)
    if key not in catalog.cards:
        raise HTTPException(404)
    return catalog.problem(key)


@app.get('/api/v1/content/topics/{key}/{part}')
def theory(key: str, part: str, request: Request):
    require_user(request)
    if key not in catalog.topics:
        raise HTTPException(404)
    return catalog.theory(key)


# Внутренняя часть, только для Practice API (проверяется Bearer-токен из K8s Secret).
@app.get('/internal/daily')
def daily(request: Request):
    require_internal(request)
    return catalog.daily()


@app.get('/internal/cards/{key}')
def card(key: str, request: Request):
    require_internal(request)
    if key not in catalog.cards:
        raise HTTPException(404)
    return dict(problem=catalog.problem(key), solution=catalog.cards[key]['solution'], hints=catalog.cards[key]['hints'])
