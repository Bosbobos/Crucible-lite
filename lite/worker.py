"""Отдельный потребитель. Повтор одного события перезаписывает тот же отчёт."""
import json
import os
import redis
from prometheus_client import Counter, start_http_server

bus = redis.Redis(
    host='redis',
    username=os.environ.get('REDIS_USER', 'worker'),
    password=os.environ.get('REDIS_PASSWORD'),
    decode_responses=True,
)
processed = Counter('reports_processed', 'Обработано отчётов')
start_http_server(8001)
try:
    bus.xgroup_create('jobs', 'reports', id='0', mkstream=True)
except redis.ResponseError as error:
    if 'BUSYGROUP' not in str(error):
        raise
while True:
    for cursor in ('0', '>'):  # сначала незавершённые после рестарта, потом новые
        for _, messages in bus.xreadgroup('reports', 'worker', {'jobs': cursor}, count=10, block=2000):
            for message_id, job in messages:
                data = json.loads(job['payload'])
                report = dict(task=data['problem'], characters=len(data['draft']), state=data['state'])
                bus.set('report:' + job['id'], json.dumps(report), ex=86400)
                bus.xack('jobs', 'reports', message_id)
                processed.inc()
                print('ready', job['id'])
