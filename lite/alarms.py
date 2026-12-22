"""ДЗ 10. Проверяем не только событие, но и фактическую доставку на вебхук."""
import subprocess
import time
from urllib.parse import urlencode
from graylog import api

def compose(*args):
    return subprocess.check_output(['docker','compose', *args], text=True)


def kube(*args):
    return subprocess.check_output(['./k', *args], text=True)


# Журналы Compose несут поле tag, журналы Pod — путь к файлу на узле.
sources = [('tag', name) for name in compose('ps','--format','{{.Name}}').splitlines()
           if name.split('bvs-kube-')[1].rsplit('-',1)[0] not in ('mongo','opensearch','graylog','alert-receiver')]
files = subprocess.check_output(['docker','exec','bvs-kube-control-plane','sh','-c','ls /var/log/containers/*_bvs_*'],text=True)
sources += [('filename', name) for name in files.splitlines() if '/logs-' not in name]
for field, name in sources:
    for _ in range(10):  # строки нового Pod появляются в индексе через несколько секунд
        count = api('GET','/search/universal/relative?' + urlencode(dict(query=f'{field}:"{name}"',range=0,limit=1)))['total_results']
        if count:
            break
        time.sleep(2)
    print(name.split('/')[-1][:60], count)
    assert count > 0, name

start = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
def get(*expected):
    status = subprocess.check_output(['curl','-sS','--cacert','.secrets/server.crt','-o','/dev/null',
        '-w','%{http_code}','https://localhost:29443/api/v1/practice/current'], text=True)
    print(status)
    assert status in expected

try:
    kube('scale','deployment/api','--replicas=0')
    # Последние Pod отвечают, пока выполняют preStop.
    kube('wait','--for=delete','pod','-l','app=api','--timeout=60s')
    get('502','504')  # соединение отклонено либо не установлено за 2 с
finally:
    kube('scale','deployment/api','--replicas=2')
    print(kube('rollout','status','deployment/api','--timeout=90s'))
time.sleep(3)  # новые адреса попадают в Service
for _ in range(6):
    get('401')
for _ in range(20):
    logs = compose('logs','--since',start,'alert-receiver')
    if 'АЛЕРТ' in logs and 'ВАРНИНГ' in logs:
        print('Получены оба вебхука после', start)
        break
    time.sleep(5)
else:
    raise SystemExit('Проверьте Alerts и журнал alert-receiver')
