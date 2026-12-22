# Crucible Lite

Тренажёр математики: план на день, решение задач, самопроверка, библиотека с теорией и фоновый отчёт. Проект к курсу «Безопасность высоконагруженных систем».

```text
браузер ── HTTPS :29443
   │
   ▼
Kubernetes (kind)                                       Docker Compose
  WAF → HAProxy → web × 3 → Practice API × 2 → PostgreSQL  Prometheus ← Grafana
                       │          │       └──→ Redis ↔ worker  Graylog → OpenSearch, MongoDB
                       └→ Content × 2 (задачи и теория)
  agent (метрики), Fluent Bit (журналы) ───────────────►  alert-receiver
```

| Папка | Что внутри |
|---|---|
| `lite/api.py`, `schema.sql` | Practice API: вход, права, попытки, план дня; его таблицы |
| `lite/content.py`, `catalog.py` | Content Service: задачи и теория, без базы и Redis |
| `lite/worker.py` | Report Worker: отчёты по сообщениям из Redis Streams |
| `lite/pods.yaml`, `lite/kube/` | Манифесты Kubernetes: вход и web, приложение, базы, сетевые политики, сбор метрик и журналов |
| `lite/*.conf`, `lite/haproxy.cfg` | nginx, WAF, лимиты, балансировщик, Fluent Bit |
| `lite/compose.yaml`, `lite/logs.yaml` | Мониторинг и журналы |
| `lite/checks.py`, `pods`, `restore`, `failover`, `alarms.py` | Проверки домашних заданий |
| `apps/web` | Интерфейс |
| `content` | Задачи и теория |
| `bvs/dz09/grafana` | Панели Grafana |

```sh
cd lite
./stand up          # запустить
./stand ps          # состояние
./stand check 04    # проверка одного ДЗ: 01…10, api, content
./stand down        # остановить, данные сохраняются
```
