# Crucible Lite

Crucible Lite — это учебная платформа для ежедневной практики: план дня, стол с задачей (черновик, сохранение, проверка, фоновый отчёт) и библиотека с теорией по 154 темам и 353 задачами. Само приложение работает в Kubernetes (`kind`), а вокруг него настроены WAF, балансировка, сетевая изоляция, раздельные роли и токены между сервисами, резервное копирование, метрики и централизованные журналы.

| «Сегодня» | Стол с задачей | Библиотека |
|---|---|---|
| ![Экран «Сегодня»](assets/today.png) | ![Стол с задачей](assets/task.png) | ![Библиотека](assets/theory.png) |

---

## Архитектура

### Уровень 1. Обзор: что в Kubernetes, а что снаружи

Само приложение целиком живёт внутри кластера Kubernetes (`kind`, namespace `bvs`). Стек мониторинга и журналирования намеренно вынесен **за пределы кластера**, в Docker Compose (`lite/compose.yaml`): если кластер или приложение сломаются, метрики и журналы останутся живы и помогут разобраться в причине.

```mermaid
flowchart TB
  User["Браузер / клиент (HTTPS :29443)"]

  subgraph K8S["Kubernetes · кластер kind (namespace: bvs)"]
    direction TB
    Edge["Вход: WAF → HAProxy → web"]
    Services["Сервисы: Practice API · Content Service · Report Worker"]
    Data["Хранилища: PostgreSQL · Redis"]
    Collectors["Сборщики: Prometheus --agent · Fluent Bit (DaemonSet)"]
    Edge --> Services --> Data
    Collectors -. "scrape метрик" .-> Services
    Collectors -. "scrape метрик" .-> Data
    Collectors -. "логи /var/log/containers" .-> Edge
  end

  subgraph COMPOSE["Docker Compose · вне кластера (наблюдаемость и ИБ)"]
    direction TB
    subgraph OBS["Сеть observe"]
      Prom["Prometheus :29120"]
      Graf["Grafana :29121"]
      Node["node-exporter :9100"]
      Prom --> Graf
      Prom --> Node
    end
    subgraph LOG["Сеть logging (internal)"]
      Graylog["Graylog :29130"]
      OS["OpenSearch"]
      Mongo["MongoDB"]
      Alert["alert-receiver (вебхуки)"]
      Graylog --> OS
      Graylog --> Mongo
      Graylog --> Alert
    end
  end

  User --> Edge
  Collectors -- "remote_write (10.94.5.10:9090)" --> Prom
  Collectors -- "GELF UDP (10.94.18.10:12201)" --> Graylog
  OBS -. "GELF UDP :12202" .-> Graylog
```

### Уровень 2. Внутри кластера: реплики, порты и границы доступа

На этой схеме показаны точное число экземпляров каждого пода, рабочие порты и правила изоляции (`NetworkPolicy` + аутентификация):

```mermaid
flowchart TB
  User["HTTPS :29443 → node :30443"]

  subgraph K8S_DETAIL["Kubernetes · namespace bvs (вход по умолчанию закрыт: deny-in)"]
    direction TB

    WAF["waf · Deployment (×1)\nModSecurity / OWASP CRS + 2 зоны лимита\n:8443"]
    HA["haproxy · Deployment (×1)\nL7 roundrobin + healthcheck /hello\n:8080 · stats/metrics :8404"]

    subgraph WEB_TIER["Слой web (Deployment, ×3 реплики)"]
      W1["web-1\nnginx :8080\nexporter :9113"]
      W2["web-2\nnginx :8080\nexporter :9113"]
      W3["web-3\nnginx :8080\nexporter :9113"]
    end

    subgraph APP_TIER["Сервисы приложения"]
      API["api · Deployment (×2)\nPractice API · :8000\nuser 10001 · /ready: PG + Redis"]
      CONTENT["content · Deployment (×2)\nContent Service · HTTP :8000\nmetrics :8001 · user 10001"]
      WORKER["worker · Deployment (×1)\nReport Worker · metrics :8001\nuser 10001"]
    end

    subgraph DATA_TIER["Хранилища (StatefulSet, PVC 1Gi)"]
      PG[("postgres-0 (×1)\nPostgreSQL :5432\npg-exporter :9187")]
      REDIS[("redis-0 (×1)\nRedis + ACL :6379\nredis-exporter :9121")]
    end

    subgraph TEL_TIER["Сборщики в кластере"]
      AGENT["agent · Deployment (×1)\nPrometheus --agent"]
      LOGS["logs · DaemonSet (×1 на ноду)\nFluent Bit"]
    end
  end

  User --> WAF
  WAF --> HA
  HA --> W1 & W2 & W3

  W1 & W2 & W3 -- "/api/v1/practice/*\nсессия lite + CSRF" --> API
  W1 & W2 & W3 -- "/api/v1/content/*\nEd25519 JWT (без api)" --> CONTENT
  API -- "/internal/*\nBearer token" --> CONTENT

  API --> PG
  API -- "ACL: api\nsession/today/report/jobs" --> REDIS
  WORKER -- "ACL: worker\nтолько jobs и report:*" --> REDIS

  AGENT -. ":8000 (api) · :8001 (content, worker)\n:8404 · :9113 · :9187 · :9121" .-> API & CONTENT & WORKER & HA & PG & REDIS
  LOGS -. "/var/log/containers/*_bvs_*.log" .-> K8S_DETAIL
```

Запрос от браузера сначала попадает на WAF, который отсекает запрещённые пути и ограничивает частоту обращений с одного адреса. Дальше трафик идёт в HAProxy, а он распределяет его по кругу между тремя репликами `web`. Каждый контейнер `web` — это nginx со статикой интерфейса и отдельным nginx-экспортером метрик на порту `9113`.

При входе Practice API (`api`) проверяет пароль (Argon2) и выдаёт две куки (`HttpOnly; Secure; SameSite=Strict`): серверную сессию `lite` в Redis (она нужна для всех изменений и мгновенного выхода) и короткий 15-минутный JWT `access_token`, подписанный приватным ключом **`Ed25519`**. Запросы к каталогу и теории `web` отправляет **напрямую в Content Service (`content`)**, который хранит только публичный ключ и проверяет подпись локально — без походов в `api`, Redis и PostgreSQL. Поэтому даже при полной остановке `api` чтение материалов продолжает работать.

Доступ к внутренним маршрутам `/internal/*` в `content` (эталонные решения и подсказки) закрыт отдельным сервисным `Bearer`-токеном из K8s `Secret`, который есть только у `api` и `content`. Метрики `content` вынесены на отдельный порт `8001`, и `NetworkPolicy` пускает `agent` только туда, закрывая ему HTTP-порт `8000`. Внутри Redis включён ACL (`user default off`) с тремя минимальными пользователями: `api`, `worker` (только стрим `jobs` и запись `report:*`, без доступа к `session:*`) и `exporter` (только статистика). Все три Python-сервиса работают от непривилегированного пользователя `10001` (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: drop: [ALL]`).

Если `content` временно остановить, пользователь всё равно сможет сохранить черновик (условие задачи уже скопировано в таблицу попыток в PostgreSQL), а вот сдача ответа вернёт `503` и не сдвинет номер ревизии, пока сервис не вернётся.

---

## Быстрый старт

Для первого запуска понадобятся Docker Desktop (желательно выделить Linux-ВМ около 8 ГБ памяти), `kind`, `kubectl`, Node.js 24 с `npm`, OpenSSL 3 и окружение conda `IAD`. Для сквозного браузерного теста дополнительно нужен Chromium из Playwright.

```sh
cd lite
./stand build       # собирает интерфейс и четыре локальных образа
./stand up          # готовит секреты, кластер kind, сети, манифесты и Compose
./stand ps          # показывает состояние подов, сервисов, дисков и контейнеров Compose
cat .secrets/owner  # пароль пользователя owner (не публикуйте его)
```

После первой сборки достаточно запускать `./stand up` — в том числе после перезагрузки ноутбука. Останавливается стенд командой `./stand down`: она штатно завершает базы и сохраняет все данные на дисках. Удалять кластер через `kind delete` не стоит, иначе пропадут PVC с PostgreSQL и Redis.

| Что открыть | Адрес | Примечание |
|---|---|---|
| Приложение | `https://localhost:29443` | Самоподписанный сертификат из `.secrets/server.crt` |
| Grafana | `http://127.0.0.1:29121` | Просмотр дашбордов открыт без входа |
| Prometheus | `http://127.0.0.1:29120/targets` | 13 активных целей (`up=1`) |
| Graylog | `http://127.0.0.1:29130` | Вход `admin`, пароль лежит в `.secrets/bvs/graylog-admin` |

Браузер предупредит о самоподписанном сертификате, потому что он выпущен локально. Его отпечаток можно сверить вручную:

```sh
openssl x509 -in lite/.secrets/server.crt -noout -fingerprint -sha256
```

---

## Как всё устроено изнутри

Ниже — основные инженерные решения стенда.

### Образы и запуск в Kubernetes

Приложение собирается в четыре локальных образа. Три Python-сервиса (`api`, `worker`, `content`) строятся из одного `lite/Dockerfile` с флагом `--target`, а `web` — из собранной статики фронтенда (`lite/Dockerfile.web`). Для сборки используется `lite/Dockerfile.dockerignore`, построенный по принципу белого списка: сначала исключается всё (`*`), а потом явно добавляются нужные файлы, чтобы локальные секреты или мусор случайно не попали в образ.

В манифестах (`lite/kube/`) задано `imagePullPolicy: Never`, поэтому кластер берёт образы только из локального хранилища узла `kind`, куда их загружает скрипт `./images`. На случай перезапуска или замены реплик у подов выставлен `preStop: sleep 5`: эта пауза даёт старому процессу доработать уже открытые соединения, пока Kubernetes параллельно убирает его IP из `Service` и `EndpointSlice`. Порт стенда в `lite/kind.yaml` привязан к `127.0.0.1`, чтобы кластер не слушал внешнюю сеть.

### Хранение данных, защита от повторов и очередь отчётов

Схема PostgreSQL (`lite/schema.sql`) рассчитана на то, что пользователь может случайно открыть две вкладки или дважды отправить один и тот же запрос при обрыве связи. Обычное ограничение `UNIQUE(student, state)` здесь не подходит: оно ломает историю завершённых попыток и при этом позволяет держать одновременно несколько открытых состояний. Вместо него используется частичный уникальный индекс `one_open`, который оставляет не больше одной открытой попытки на человека и не мешает накапливать историю.

Два типа сбоев разведены на два разных механизма. Параметр `expected_revision` защищает от одновременной правки из двух вкладок: из двух запросов с одной и той же ревизией проходит первый, а второй получает `409 Conflict` и не затирает чужой текст. Параметр `command_id` вместе с таблицей квитанций `receipts` защищает от сетевого повтора одного запроса: если клиент прислал тот же `command_id` ещё раз, сервер возвращает уже сохранённый ответ и игнорирует новое тело.

Отчёты по попыткам собираются не во время HTTP-запроса, а через транзакционный `outbox`. Сначала задание записывается в таблицу `outbox` в одной транзакции с изменением попытки, потом публикуется в Redis Streams (`jobs`), и только после успешного `XADD` в базе ставится `published_at`. Фоновый `worker` читает стрим, собирает отчёт и подтверждает обработку командой `XACK`. Если он упадёт до `XACK`, сообщение останется в списке ожидающих (PEL) и после перезапуска будет обработано заново, начиная с курсора `0`.

### Сетевая сегментация

Внутри кластера действует запрет по умолчанию через `NetworkPolicy` (правила применяет `kindnet` в таблице `nftables` `inet kindnet-network-policies`). Разрешены только нужные связи: `web` может ходить в `api` и `content`, `api` — в PostgreSQL, Redis и `content`. В проверке подтверждено, что `api` достаёт до Redis (`6379`), но не может открыть порт `worker:8001`, а `worker` и `web` не достают до PostgreSQL (`5432`). Content Service также изолирован от обеих баз.

Если временно убрать политику доступа к PostgreSQL, запросы к API начинают падать с `500`, а сразу после возврата политики снова возвращают `200`. Важная деталь работы `nftables`: уже установленные соединения при этом не рвутся, потому что `conntrack` пропускает пакеты в состоянии `established,related`, а сбой виден только на новых подключениях.

### Резервное копирование и переключение при сбое

Скрипт `lite/restore` восстанавливает дамп PostgreSQL в новую базу и сверяет данные: в прогоне в исходной и восстановленной БД оказалось по 44 попытки, содержимое таблиц совпало. Поскольку PostgreSQL и Redis самого стенда работают в одном экземпляре, переключение при отказе основного узла проверяется на отдельном Docker-полигоне скриптом `lite/failover`: повышенная копия PostgreSQL приняла новую строку, а Redis после команды `REPLICAOF NO ONE` сохранил записи `before` и `after`.

Отказ реплики приложения проверялся прямо на работающем кластере: во время серии из 20 чтений был удалён Pod `api`, сохранивший черновик. Все 20 запросов завершились с кодом `200` и сохранили сессию и текст, Kubernetes создал замену, после чего обе реплики снова отвечали и прошла новая запись.

### Балансировка и нагрузка

HAProxy распределяет трафик между тремя репликами `web`. В проверке видны три разных значения заголовка `X-Replica`; при уменьшении числа реплик до двух отвечают две, при возврате — снова три.

Нагрузочный сценарий `k6` (`lite/load.js`) прогонялся 30 секунд через всю цепочку (WAF → HAProxy → `web` → `api` → базы). Стенд обработал **6 332 запроса** без единой ошибки; 95-й перцентиль задержки составил **109,45 мс**, а самый медленный ответ занял **1,09 с**. В этом профиле нагрузки не было обращений к Content Service.

### Разграничение прав, TLS, WAF и лимиты

В приложении есть две роли — `owner` и `viewer`. В проверке пользователь `viewer` может читать данные, но на попытку изменения получает `403`. На уровне ACL по IP адрес `10.94.5.200` получает `403`, а соседний `10.94.5.201` проходит с кодом `200`. HTTPS на порту `29443` проверяется против локального сертификата `.secrets/server.crt`.

Перед HAProxy стоит WAF с правилами OWASP CRS (`lite/rules.conf`) и ограничением частоты (`lite/limits.conf`). Оба защищённых служебных пути в проверке возвращают `403`. Серия из десяти быстрых запросов проходит с `200`, а одиннадцатый — и повтор через 7 секунд в той же минуте — получает `429 Too Many Requests`.

### Метрики, журналы и оповещения

Внутри кластера запущен `Prometheus --agent` (`lite/agent.yml`). Он сам не хранит историю, а каждые 5 секунд снимает метрики и отправляет их по `remote_write` в Prometheus из Docker Compose (`10.94.5.10:9090`). Все **13 целей** показывают `up=1`: проверяются `pg_up`, `redis_up`, `nginx_up`, счётчик запросов, гистограмма задержек, обработки `worker`, остаток `outbox` и состояние Grafana.

Журналы собираются в Graylog по протоколу GELF UDP (`127.0.0.1:12202`) — от подов их везёт `DaemonSet` Fluent Bit, от контейнеров мониторинга они идут напрямую из Docker Compose. В проверке подтверждено, что в Graylog приходят строки каждого контейнера Pod, а также Grafana, Prometheus и node-exporter. Скрипт `lite/alarms.py` проверяет два уведомления на вебхук: отказ API (при нуле реплик возникает `504`) и серию ответов `401`.

---

## Как управлять стендом без обёрток

Скрипт `./k` внутри `lite/` — это просто короткая запись для обычного `kubectl`, которая подставляет явные `--kubeconfig`, `--context` и `-n bvs`, чтобы команда случайно не задела другой кластер на компьютере:

```sh
kubectl --kubeconfig ./.secrets/kube --context kind-bvs-kube -n bvs <команда>
```

Если команды запускаются из папки `lite/`, удобно держать под рукой несколько базовых приёмов:

| Что нужно сделать | Команда |
|---|---|
| Посмотреть состояние кластера и Compose | `./stand ps` |
| Увидеть поды вместе с их IP и нодой | `kubectl --kubeconfig ./.secrets/kube --context kind-bvs-kube -n bvs get pod -o wide` |
| Посмотреть все основные объекты сразу | `./k get deploy,statefulset,daemonset,svc,pvc` |
| Проверить, на какие живые IP ведёт `Service` | `./k get endpointslices` |
| Узнать, почему Pod не стартует | `./k describe pod <имя>` |
| Посмотреть свежие логи контейнера `web` | `./k logs -l app=web -c web --since=5m` |
| Зайти в терминал внутри `api` | `./k exec -it deployment/api -- sh` |
| Пересоздать поды после правки ConfigMap | `./k rollout restart deployment/<имя>` |
| Увидеть реальные правила `nftables` на ноде | `docker exec bvs-kube-control-plane nft list table inet kindnet-network-policies` |

Kubernetes не перечитывает сам файлы из ConfigMap (если они смонтированы через `subPath`) и не заменяет поды, когда образ пересобран с прежним тегом. Поэтому после правок нужен явный перезапуск:

| Что изменилось | Что выполнить из `lite/` |
|---|---|
| `haproxy.cfg` | `./config && ./k rollout restart deployment/haproxy` |
| `web.conf` | `./config && ./k rollout restart deployment/web` |
| `rules.conf`, `limits.conf` | `./config && ./k rollout restart deployment/waf` |
| `kube/firewall.yaml` | `./firewall restore` |
| Python-код или фронтенд | `./stand build && ./images && ./k rollout restart deployment/api deployment/worker deployment/content deployment/web` |
| Реплики и другие манифесты | `./stand up` |

---

## Проверки

Каждый сценарий можно запустить отдельно из папки `lite/`:

```sh
./stand check 01       # доступность приложения по HTTPS
./stand check 02       # состав сервисов в Kubernetes
./stand check 03       # SQL CRUD, command_id, 409, кэш и отчёт worker
./stand check api      # замена Pod API без потери сессии и черновика
./stand check content  # изоляция Content Service и поведение при его остановке
./stand check 04       # NetworkPolicy, блокировки портов и восстановление
./stand check 05       # restore БД и переключение на полигоне
./stand check 06       # балансировка HAProxy и нагрузка k6
./stand check 07       # роли owner/viewer, IP ACL и TLS
./stand check 08       # правила WAF (403) и лимит частоты (429)
./stand check 09       # цели Prometheus, метрики и Grafana
./stand check 10       # логи в Graylog, 504, серия 401 и вебхуки
./stand check ui       # браузерный прогон Playwright
```

Сводный прогон запускается командой `./stand check all`. Проверки заводят собственные тестовые учётные записи и попытки, а сценарии `04` и `10` ненадолго останавливают API. Из-за лимита на вход не стоит выполнять больше десяти входов в минуту, иначе сработает `429`.

---

## Структура репозитория

```text
.
├── assets/            # скриншоты интерфейса
├── apps/web/          # фронтенд (Vite + React)
├── bvs/dz09/grafana/  # provisioning и дашборды Grafana
├── content/           # учебные темы (topics) и задачи (problems)
└── lite/              # стенд: Dockerfile, конфиги, скрипты и манифесты kube/
    ├── kube/          # Deployment, StatefulSet, DaemonSet, Service, NetworkPolicy
    ├── DEFENSE.md     # подробный разбор архитектуры, SQL и конфигураций
    ├── TICKETS.md     # вопросы с привязкой к строкам кода
    └── VERIFICATION.md # протокол локальных проверок и их границы
```

---

## Планы по улучшению

- Разделить `lite/requirements.lock` и базовые слои образов для `api`, `worker` и `content`, чтобы не пересобирать все три при обновлении одного пакета.
- Перейти к отказоустойчивым кластерным установкам PostgreSQL и Redis непосредственно внутри основного контура.
- Выключить анонимный режим просмотра в Grafana и добавить полноценную ротацию ключей Ed25519 для JWT.
