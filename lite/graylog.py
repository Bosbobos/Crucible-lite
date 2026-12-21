"""ДЗ 10. Настраивает Graylog через его REST API (то же самое можно сделать мышкой в интерфейсе).

Что создаётся:
  1. Вход GELF UDP :12201 — сюда docker присылает журналы всех контейнеров.
  2. JSON-разбор: строки журналов наших сервисов — это JSON ({"status": 502, "uri": ...}),
     Graylog раскладывает их на поля, по которым потом ищут и строят условия.
  3. Уведомление — HTTP-запрос в контейнер alert-receiver.
  4. АЛЕРТ (сбой): за последнюю минуту есть хоть один ответ 5xx — сервис упал или не отвечает.
  5. ВАРНИНГ (нештатная ситуация): за минуту 5 и больше отказов 401/429 — похоже на подбор пароля.

Повторный запуск безопасен: уже созданное пропускается.
Запуск: python3 bvs/dz10/setup_graylog.py
"""
import base64
import json
import time
import urllib.error
import urllib.request
from pathlib import Path

URL = 'http://127.0.0.1:29130/api'
PASSWORD = Path('.secrets/bvs/graylog-admin').read_text().strip()
AUTH = 'Basic ' + base64.b64encode(f'admin:{PASSWORD}'.encode()).decode()
RECEIVER = 'http://alert-receiver:8080/graylog'
ALL_EVENTS_STREAM = '000000000000000000000002'   # встроенный поток Graylog «All events»


def api(method, path, body=None):
    request = urllib.request.Request(URL + path, method=method,
                                     data=None if body is None else json.dumps(body).encode(),
                                     headers={'Authorization': AUTH, 'X-Requested-By': 'bvs-setup',
                                              'Content-Type': 'application/json', 'Accept': 'application/json'})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as error:
        raise SystemExit(f'Graylog {method} {path}: {error.code} {error.read().decode()[:500]}') from None


def wait_ready():
    for _ in range(60):
        try:
            if api('GET', '/system').get('lifecycle') == 'running':
                return
        except (urllib.error.URLError, ConnectionError):
            pass
        time.sleep(5)
    raise SystemExit('Graylog не ответил за 5 минут')


def gelf_input():
    for item in api('GET', '/system/inputs')['inputs']:
        if item['title'] == 'Docker GELF UDP':
            return item['id']
    created = api('POST', '/system/inputs', {
        'title': 'Docker GELF UDP', 'type': 'org.graylog2.inputs.gelf.udp.GELFUDPInput', 'global': True,
        'configuration': {'bind_address': '0.0.0.0', 'port': 12201, 'recv_buffer_size': 262144,
                          'decompress_size_limit': 8388608}})
    print('Создан вход GELF UDP :12201')
    return created['id']


def json_extractor(input_id):
    existing = api('GET', f'/system/inputs/{input_id}/extractors')['extractors']
    if any(e['title'] == 'JSON из message' for e in existing):
        return
    api('POST', f'/system/inputs/{input_id}/extractors', {
        'title': 'JSON из message', 'cursor_strategy': 'copy', 'source_field': 'message', 'target_field': '',
        'extractor_type': 'json', 'converters': [], 'order': 0,
        # Разбираем только строки, похожие на JSON-объект.
        'condition_type': 'regex', 'condition_value': r'^\{',
        'extractor_config': {'list_separator': ', ', 'kv_separator': '=', 'key_prefix': '', 'key_separator': '_',
                             'replace_key_whitespace': False, 'key_whitespace_replacement': '_'}})
    print('Создан JSON-разбор журналов')


def notification():
    # Graylog по умолчанию запрещает HTTP-запросы на незнакомые адреса: разрешаем один.
    allow = api('GET', '/system/urlwhitelist')
    if not any(e['value'] == RECEIVER for e in allow['entries']):
        allow['entries'].append({'id': 'bvs-alert-receiver', 'title': 'alert-receiver', 'type': 'literal',
                                 'value': RECEIVER})
        api('PUT', '/system/urlwhitelist', allow)
    for item in api('GET', '/events/notifications?per_page=100')['notifications']:
        if item['title'] == 'Вебхук стенда':
            return item['id']
    created = api('POST', '/events/notifications', {
        'title': 'Вебхук стенда', 'description': 'POST в alert-receiver',
        'config': {'type': 'http-notification-v1', 'url': RECEIVER}})
    print('Создано уведомление (вебхук в alert-receiver)')
    return created['id']


def event(title, description, priority, query, op, threshold, notification_id):
    for item in api('GET', '/events/definitions?per_page=100')['event_definitions']:
        if item['title'] == title:
            return
    api('POST', '/events/definitions?schedule=true', {
        'title': title, 'description': description, 'priority': priority, 'alert': True,
        'config': {
            'type': 'aggregation-v1', 'query': query, 'query_parameters': [], 'streams': [],
            'group_by': [], 'series': [{'id': 'count', 'type': 'count'}],
            'conditions': {'expression': {'expr': op, 'left': {'expr': 'number-ref', 'ref': 'count'},
                                          'right': {'expr': 'number', 'value': threshold}}},
            'search_within_ms': 60_000, 'execute_every_ms': 60_000, 'event_limit': 10},
        'field_spec': {}, 'key_spec': [],
        'notification_settings': {'grace_period_ms': 0, 'backlog_size': 5},
        'notifications': [{'notification_id': notification_id}],
        'storage': [{'type': 'persist-to-streams-v1', 'streams': [ALL_EVENTS_STREAM]}]})
    print('Создано событие:', title)


def main():
    wait_ready()
    json_extractor(gelf_input())
    notify = notification()
    # Приоритет Graylog: 1 — низкий, 2 — обычный, 3 — высокий.
    event('АЛЕРТ: сбой — ответы 5xx',
          'Сервис отвечает ошибкой 5xx: упал, не отвечает или потерял БД. Проверка раз в минуту.',
          3, 'status:>=500', '>', 0, notify)
    event('ВАРНИНГ: много отказов 401/429',
          'За минуту 5 и больше неудачных входов или срабатываний лимита — похоже на подбор пароля.',
          2, 'status:401 OR status:429', '>=', 5, notify)
    print('Graylog настроен: http://127.0.0.1:29130 (admin, пароль в .secrets/bvs/graylog-admin)')


if __name__ == '__main__':
    main()
