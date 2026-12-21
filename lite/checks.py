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


def call(path, body=None, method=None, expect=200):
    req = Request(base + path, headers=headers, method=method,
                  data=json.dumps(body).encode() if body is not None else None)
    try:
        res = urlopen(req, context=tls, timeout=12)
    except HTTPError as err:
        res = err
    print(req.method if method else req.get_method(), path, res.status, flush=True)
    assert res.status == expect, (expect, res.read()[:180])
    if path.endswith('/login') and expect == 200:
        headers['Cookie'] = res.headers['Set-Cookie'].split(';')[0]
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


def dz01():
    assert b'Crucible' in call('/')
    print('Crucible: три задачи дня, черновик, самооценка и фоновый отчёт.')


def dz02():
    assert call('/hello') == b'hello-world'
    print(subprocess.check_output(['docker','compose','ps','--format','{{.Service}} {{.State}}'], text=True))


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


def dz04():
    login()
    path = '/api/v1/practice/current'
    subprocess.run(['./firewall'],check=True)
    call(path)
    probe = ['docker','compose','exec','-T','api','python','-c']
    # Реальный сосед в той же сети messages, TCP 8001 экспортирует метрики worker.
    subprocess.run(probe+["import socket;assert socket.create_connection(('redis',6379),2)"],check=True)
    subprocess.run(probe+["import socket;s=socket.socket();s.settimeout(2);assert s.connect_ex(('worker',8001)) != 0"],check=True)
    try:
        subprocess.run(['./firewall','broken'],check=True)
        call(path,expect=500)
    finally:
        subprocess.run(['./firewall'],check=True,stdout=subprocess.DEVNULL)
    call(path)


def dz07():
    login()
    new_user('viewer')
    call('/api/v1/learning/today')
    call('/api/v1/practice/attempts',cmd(problem_id='P-001'),expect=403)
    # Отдельный клиент из запрещённого IP. TLS проверяется и здесь.
    subprocess.run(['docker','run','--rm','--network','bvs-lite_entrance','--ip','10.93.0.200',
        '-v',str(Path('.secrets/server.crt').resolve())+':/ca:ro','bvs-lite-api','python','-c',
        """import http.client,ssl
conn=http.client.HTTPSConnection('localhost',8443,context=ssl.create_default_context(cafile='/ca'))
import socket
conn._create_connection=lambda *a,**kw:socket.create_connection(('waf',8443),3)
conn.request('GET','/')
status=conn.getresponse().status
print('ACL',status)
assert status==403"""],check=True)
    call('/')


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
    time.sleep(6)
    for expr in ('up','pg_up','nginx_up','redis_up','crucible_http_requests_total',
                 'crucible_http_request_duration_seconds_count','reports_processed_total','crucible_outbox_pending'):
        rows=prom(expr)
        print(expr,[(row['metric']['instance'],row['value'][1]) for row in rows])
        assert rows
        if expr.endswith('up'):
            assert all(row['value'][1]=='1' for row in rows)
            if expr=='up':
                assert len(rows)==8
    assert json.load(urlopen('http://127.0.0.1:29121/api/health'))['database']=='ok'


if __name__ == '__main__':
    globals()['dz' + sys.argv[1]]()
