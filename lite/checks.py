"""ДЗ 1–4, 7–9. Все запросы к локальному стенду. Запускается через ./stand check."""
import json
import secrets
import ssl
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from uuid import uuid4

tls = ssl.create_default_context(cafile='.secrets/server.crt')
base = 'https://localhost:29443'
headers = {'Content-Type':'application/json'}
served = []  # какой Pod API ответил на каждый запрос


def call(path, body=None, method=None, expect=200):
    req = Request(base + path, headers=headers, method=method,
                  data=json.dumps(body).encode() if body is not None else None)
    try:
        res = urlopen(req, context=tls, timeout=12)
    except HTTPError as err:
        res = err
    print(req.method if method else req.get_method(), path, res.status, flush=True)
    served.append(res.headers.get('X-API-Pod'))
    assert res.status == expect, (expect, res.read()[:180])
    if path.endswith('/login') and expect == 200:
        cookies = res.headers.get_all('Set-Cookie') or []
        headers['Cookie'] = '; '.join(c.split(';', 1)[0] for c in cookies)
        headers['X-CSRF-Token'] = json.load(res)['csrf']
    elif expect == 200 and 'json' in res.headers.get('Content-Type',''):
        return json.load(res)
    else:
        return res.read()


def login(name='owner', password=None):
    call('/api/v1/practice/auth/login',dict(name=name,password=password or Path('.secrets/owner').read_text().strip()))


def new_user(role):
    name = 'test-' + secrets.token_hex(5)
    password = secrets.token_hex(14)
    call('/api/v1/practice/users', dict(name=name,role=role,password=password,command_id=str(uuid4())))
    login(name,password)


def cmd(**args):
    return dict(command_id=str(uuid4()), **args)


def kube(*args):
    return subprocess.check_output(['./k', *args], text=True)


def dz01():
    assert b'Crucible' in call('/')
    print('Crucible: три задачи дня, черновик, самооценка и фоновый отчёт.')


def dz02():
    assert call('/hello') == b'hello-world'
    print(kube('get','deployment,statefulset,service'))


def dz03():
    login()
    new_user('owner')
    today = '/api/v1/learning/today'
    plan = call(today)
    assert plan['cache'] == 'miss' and call(today)['cache'] == 'hit'
    print('Redis: miss → hit')
    path = '/api/v1/practice/attempts'
    body = cmd(problem_id=plan['plan']['items'][0]['id'])
    first = call(path,body)
    assert call(path,body)['id'] == first['id']
    url = path + '/' + first['id']
    call(url+'/discard',cmd(expected_revision=1),'DELETE')
    call(url,expect=404)
    url = path + '/' + call(path,cmd(problem_id='P-001'))['id']
    call(url,cmd(draft='test',expected_revision=1),'PATCH')
    assert call(url)['draft'] == 'test'
    call(url,cmd(draft='old',expected_revision=1),'PATCH',409)
    call(url+'/submit',cmd(expected_revision=2))
    job = call(url+'/complete',cmd(expected_revision=3))['job_id']
    for _ in range(10):
        result = call('/api/v1/reports/jobs/'+job)
        if result['status']=='ready':
            break
        time.sleep(1)
    assert result['report']['characters'] == 4
    print('PostgreSQL → outbox → Redis Streams → worker', result)


def dzapi():
    """Удаляем Pod, который сохранил решение. Сессия в Redis и черновик в PostgreSQL остаются."""
    login()
    new_user('owner')
    path = '/api/v1/practice/attempts'
    url = path + '/' + call(path,cmd(problem_id='P-001'))['id']
    call(url,cmd(draft='saved before failure',expected_revision=1),'PATCH')
    victim = served[-1]
    print('Удаляем', victim)
    kube('delete','pod',victim,'--wait=false')
    start = len(served)
    for _ in range(20):
        assert call(url)['draft'] == 'saved before failure'
        time.sleep(0.5)
    kube('wait','--for=delete','pod/'+victim,'--timeout=60s')
    print(kube('rollout','status','deployment/api','--timeout=60s'))
    alive = set(kube('get','pod','-l','app=api','-o','jsonpath={.items[*].metadata.name}').split())
    assert len(alive) == 2 and victim not in alive
    mark = len(served)
    for _ in range(20):
        call(url)
    assert set(served[mark:]) == alive, served[mark:]
    call(url,cmd(draft='saved after failure',expected_revision=2),'PATCH')
    print('Во время замены отвечали', set(served[start:mark]), 'после неё', alive)


def dz04():
    login()
    path = '/api/v1/practice/current'
    subprocess.run(['./firewall','restore'],check=True,stdout=subprocess.DEVNULL)
    print(kube('get','networkpolicy'))
    call(path)
    def probe(pod, host, port):
        code = f"import socket;s=socket.socket();s.settimeout(2);print(s.connect_ex(('{host}',{port})))"
        opened = kube('exec','deployment/'+pod,'--','python','-c',code).strip() == '0'
        print(pod, '→', f'{host}:{port}', 'открыто' if opened else 'закрыто')
        return opened
    # Оба закрытых порта живые, их опрашивает agent. Это видно в Prometheus.
    assert probe('api','redis',6379)
    assert not probe('api','worker',8001)
    assert not probe('worker','postgres',5432)
    try:
        subprocess.run(['./firewall','broken'],check=True)
        time.sleep(1)
        call(path,expect=500)
    finally:
        subprocess.run(['./firewall','restore'],check=True,stdout=subprocess.DEVNULL)
    # Без БД обе реплики могли выйти из Service по readiness.
    time.sleep(4)
    kube('rollout','status','deployment/api','--timeout=60s')
    call(path)


def dz07():
    login()
    new_user('viewer')
    call('/api/v1/learning/today')
    call('/api/v1/practice/attempts',cmd(problem_id='P-001'),expect=403)
    # Отдельный клиент из запрещённого IP. TLS проверяется и здесь.
    node = json.loads(subprocess.check_output(['docker','inspect','bvs-kube-control-plane']))[0]
    address = node['NetworkSettings']['Networks']['bvs-kube_observe']['IPAddress']
    for ip, expected in (('10.94.5.200',403), ('10.94.5.201',200)):
        subprocess.run(['docker','run','--rm','--network','bvs-kube_observe','--ip',ip,
            '-v',str(Path('.secrets/server.crt').resolve())+':/ca:ro','bvs-kube-api:local','python','-c',
            """import http.client,socket,ssl,sys
address,expected=sys.argv[1:]
conn=http.client.HTTPSConnection('localhost',30443,context=ssl.create_default_context(cafile='/ca'))
conn._create_connection=lambda *a,**kw:socket.create_connection((address,30443),3)
conn.request('GET','/')
status=conn.getresponse().status
print('ACL',socket.gethostbyname(socket.gethostname()),status)
assert status==int(expected)""",address,str(expected)],check=True)


def dz08():
    call('/')
    call('/.env',expect=403)
    call('/private/data',expect=403)
    print('Ждём опустошения очереди лимитера')
    time.sleep(61)
    if time.time() % 60 > 48:
        time.sleep(61 - time.time() % 60)
    for _ in range(10):
        call('/hello')
    call('/hello',expect=429)
    time.sleep(7)  # первая зона уже пустила бы ещё один запрос
    call('/hello',expect=429)


def dz09():
    def prom(expr):
        return json.load(urlopen('http://127.0.0.1:29120/api/v1/query?query='+expr))['data']['result']
    call('/')
    # После замены Pod ждём, пока agent обновит список адресов из DNS.
    for _ in range(12):
        time.sleep(5)
        values = [row['value'][1] for row in prom('up')]
        if values == ['1'] * 13:
            break
    for expr in ('up','pg_up','nginx_up','redis_up','crucible_http_requests_total',
                 'crucible_http_request_duration_seconds_count','reports_processed_total','crucible_outbox_pending'):
        rows=prom(expr)
        print(expr,[(row['metric']['instance'],row['value'][1]) for row in rows])
        assert rows
        if expr.endswith('up'):
            assert all(row['value'][1]=='1' for row in rows)
            if expr=='up':
                assert len(rows)==13
    assert json.load(urlopen('http://127.0.0.1:29121/api/health'))['database']=='ok'


def dzcontent():
    """Content Service: доступ, граница данных и работа Practice API без него."""
    catalog = '/api/v1/content/catalog'
    call(catalog,expect=401)
    login()
    new_user('owner')
    assert call(catalog)['problems']
    assert served[-1].startswith('content-'), served[-1]
    public = call('/api/v1/content/problems/P-001')
    assert 'solution' not in public and 'hints' not in public
    # Внутренний путь снаружи не ведёт в Content: nginx отдаёт страницу интерфейса.
    assert b'<html' in call('/internal/cards/P-001')
    for host, port in (('postgres',5432), ('redis',6379)):
        code = f"import socket;s=socket.socket();s.settimeout(2);print(s.connect_ex(('{host}',{port})))"
        assert kube('exec','deployment/content','--','python','-c',code).strip() != '0'
        print('content →', f'{host}:{port}', 'закрыто')
    path = '/api/v1/practice/attempts'
    url = path + '/' + call(path,cmd(problem_id='P-001'))['id']
    try:
        kube('scale','deployment/content','--replicas=0')
        kube('wait','--for=delete','pod','-l','app=content','--timeout=60s')
        call(url,cmd(draft='content is down',expected_revision=1),'PATCH')
        assert call(url)['draft'] == 'content is down'
        call(url+'/submit',cmd(expected_revision=2),expect=503)
        assert call(url)['revision'] == 2
        print('Без Content черновик сохраняется, сдача ждёт решения из материалов')
    finally:
        kube('scale','deployment/content','--replicas=2')
        print(kube('rollout','status','deployment/content','--timeout=60s'))
    time.sleep(3)
    assert call(url+'/submit',cmd(expected_revision=2))['solution']['text']


if __name__ == '__main__':
    globals()['dz' + sys.argv[1]]()
