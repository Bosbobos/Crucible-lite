"""ДЗ 10. Проверяем не только событие, но и фактическую доставку на вебхук."""
import subprocess
import time
from urllib.parse import urlencode
from graylog import api

def compose(*args):
    return subprocess.check_output(['docker','compose', *args], text=True)


for tag in compose('ps','--format','{{.Name}}').splitlines():
    if tag.split('lite-')[1].rsplit('-',1)[0] in ('mongo','opensearch','graylog','alert-receiver'):
        continue
    params = urlencode(dict(query=f'tag:"{tag}"',range=86400,limit=1,fields='tag'))
    count = api('GET','/search/universal/relative?' + params)['total_results']
    print(tag, count)
    assert count > 0, tag

start = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
def get(expected):
    status = subprocess.check_output(['curl','-sS','--cacert','.secrets/server.crt','-o','/dev/null',
        '-w','%{http_code}','https://localhost:29443/api/v1/practice/current'], text=True)
    print(status)
    assert status == expected

try:
    compose('stop','api')
    get('502')
finally:
    compose('start','api')
    subprocess.run(['./firewall'],check=True,stdout=subprocess.DEVNULL)
time.sleep(3)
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
