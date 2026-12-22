"""Content Service. Владеет задачами и теорией. Ни базы, ни Redis у него нет: всё лежит в образе."""
import os

from fastapi import FastAPI, HTTPException, Response
from prometheus_client import Counter, Histogram, generate_latest

import catalog

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
requests = Counter('crucible_http_requests', 'Запросы', ['service', 'status'])
latency = Histogram('crucible_http_request_duration_seconds', 'Время ответа', ['service'])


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


@app.get('/metrics')
def metrics():
    return Response(generate_latest(), media_type='text/plain')


# Открытая часть. nginx пропускает сюда только вошедших, решений и подсказок в ответах нет.
@app.get('/api/v1/content/catalog')
def listing():
    return catalog.listing()


@app.get('/api/v1/content/problems/{key}')
def problem(key: str):
    if key not in catalog.cards:
        raise HTTPException(404)
    return catalog.problem(key)


@app.get('/api/v1/content/topics/{key}/{part}')
def theory(key: str, part: str):
    if key not in catalog.topics:
        raise HTTPException(404)
    return catalog.theory(key)


# Внутренняя часть, только для Practice API. В nginx для этих путей нет маршрута.
@app.get('/internal/daily')
def daily():
    return catalog.daily()


@app.get('/internal/cards/{key}')
def card(key: str):
    if key not in catalog.cards:
        raise HTTPException(404)
    return dict(problem=catalog.problem(key), solution=catalog.cards[key]['solution'], hints=catalog.cards[key]['hints'])
