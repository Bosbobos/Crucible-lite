# SQL, Python (Pandas/Polars) и Big Data (PySpark, Hadoop, Hive)

В требованиях вакансии SQL, Pandas и Polars указаны как обязательные навыки, а **PySpark, Hadoop и Hive** — как значительное преимущество. Поскольку в проекте данные лежат в Hadoop-хранилище, на собеседовании почти наверняка проверят: (1) оконные функции SQL и сборку агрегатов без утечек, (2) понимание Polars vs Pandas и быстрых табличных расчётов в Python, (3) базовую архитектуру PySpark/Hive — откуда берётся Shuffle, как чинить Data Skew и чем отличается Broadcast Join от Sort-Merge Join.

## 1. SQL для антифрода — оконные функции и Point-in-Time без утечек

### Четыре базовых паттерна, которые спрашивают чаще всего

1. **Окна по времени (`RANGE BETWEEN`) vs по строкам (`ROWS BETWEEN`).**
   - `ROWS BETWEEN 5 PRECEDING AND 1 PRECEDING` берёт ровно 5 предыдущих *событий* (даже если они были год назад).
   - `RANGE BETWEEN INTERVAL '1 hour' PRECEDING AND CURRENT ROW` (или в секундах по `UNIX_TIMESTAMP`: `RANGE BETWEEN 3600 PRECEDING AND 1 PRECEDING`) берёт события строго за *последний час*.
2. **Исключение текущей строки (защита от self-leakage).**
   Если вы считаете `SUM(amount)` или `COUNT(*)` за последний час как признак транзакции, **никогда не включайте саму текущую строку** (или явно вычитайте `amount` и `1`), иначе признак «сумма за час $\ge$ суммы текущей транзакции» превратится в тривиальную утечку, а при наличии признака `fraud_cnt_1h` — в прямую утечку таргета!
3. **Point-in-Time Join (SCD Type 2 / As-Of Join).**
   Нельзя джойнить транзакции с таблицей лимитов или скоров клиента по простому `ON t.client_id = p.client_id` — вы подтянете будущие изменения профиля! Нужна строго последняя версия профиля на момент `t.tx_ts` (`p.valid_from <= t.tx_ts`).
4. **Дедупликация и поиск «дыр» (`EXISTS` vs `LEFT JOIN ... IS NULL` vs `NOT IN`).**
   Никогда не используйте `NOT IN (SELECT ...)` при возможных `NULL` в подзапросе — весь запрос вернёт ноль строк! Используйте `NOT EXISTS` или `LEFT JOIN ... WHERE right.id IS NULL`.

```af-widget
{"type": "sql-window-leakage", "title": "Какие транзакции попадают в часовое окно для tx_6 (12:40:00)", "summary": "Интерактивное сравнение ROWS BETWEEN, RANGE BETWEEN ... AND CURRENT ROW и строгого Point-in-Time окна (EXCLUDE CURRENT ROW / closed='left') на серии из 6 транзакций с одновременной операцией tx_5 в ту же секунду."}
```

### 6 типовых SQL-задач собеседования по антифроду

> [!quiz] SQL-задача 1. Rolling velocity за 1 час строго до текущей транзакции
> Таблица `transactions(tx_id, card_id, tx_ts, amount)`. Посчитайте для каждой транзакции количество и сумму операций по этой же карте за последний час **строго до** текущей транзакции (исключая её саму; предположим `tx_ts` представлен в `TIMESTAMP` или `BIGINT` epoch seconds).
>
> > [!solution]- Ответ и разбор
> > ```sql
> > -- Вариант 1: PostgreSQL / DuckDB / Spark SQL через UNIX-время в секундах
> > SELECT
> >     tx_id,
> >     card_id,
> >     tx_ts,
> >     amount,
> >     COUNT(*) OVER w - 1 AS tx_cnt_prev_1h,
> >     COALESCE(SUM(amount) OVER w, 0) - amount AS amount_sum_prev_1h
> > FROM transactions
> > WINDOW w AS (
> >     PARTITION BY card_id
> >     ORDER BY CAST(EXTRACT(EPOCH FROM tx_ts) AS BIGINT)
> >     RANGE BETWEEN 3600 PRECEDING AND CURRENT ROW
> > );
> > ```
> > **Нюанс для собеседования:** если две транзакции по одной карте имеют одинаковый до секунды `tx_ts`, `RANGE BETWEEN 3600 PRECEDING AND CURRENT ROW` включит обе, и вычитание только текущей строки оставит «соседа с той же секундой». В диалектах с поддержкой `EXCLUDE CURRENT ROW` (PostgreSQL 11+, DuckDB) лучше писать `RANGE BETWEEN INTERVAL '1 hour' PRECEDING AND CURRENT ROW EXCLUDE CURRENT ROW`, а в строгих Point-in-Time пайплайнах — `RANGE BETWEEN 3600 PRECEDING AND 1 PRECEDING` (строго до текущей секунды).

> [!quiz] SQL-задача 2. Поиск серий card testing (эскалация суммы)
> Найдите все `card_id`, у которых были хотя бы 3 транзакции подряд (по времени) в интервале не более 5 минут от первой до третьей, причём каждая следующая сумма строго больше предыдущей ($a_1 < a_2 < a_3$).
>
> > [!solution]- Ответ и разбор
> > ```sql
> > WITH ordered_tx AS (
> >     SELECT
> >         card_id,
> >         tx_ts,
> >         amount,
> >         LAG(tx_ts, 1) OVER (PARTITION BY card_id ORDER BY tx_ts, tx_id) AS ts_1,
> >         LAG(tx_ts, 2) OVER (PARTITION BY card_id ORDER BY tx_ts, tx_id) AS ts_2,
> >         LAG(amount, 1) OVER (PARTITION BY card_id ORDER BY tx_ts, tx_id) AS amt_1,
> >         LAG(amount, 2) OVER (PARTITION BY card_id ORDER BY tx_ts, tx_id) AS amt_2
> >     FROM transactions
> > )
> > SELECT DISTINCT card_id
> > FROM ordered_tx
> > WHERE ts_2 IS NOT NULL
> >   AND tx_ts - ts_2 <= INTERVAL '5 minutes'
> >   AND amt_2 < amt_1
> >   AND amt_1 < amount;
> > ```
> > **Почему добавлен `tx_id` в `ORDER BY`:** при совпадении `tx_ts` сортировка становится детерминированной.

> [!quiz] SQL-задача 3. Маржинальный вклад правила B поверх правила A
> Есть таблица `transactions(tx_id, is_fraud)` и `rule_hits(tx_id, rule_id)`. Посчитайте, сколько уникальных фрод-транзакций поймало правило `R_B`, которые **не** были пойманы правилом `R_A`, и сколько новых `FP` оно при этом добавило.
>
> > [!solution]- Ответ и разбор
> > ```sql
> > WITH flags AS (
> >     SELECT
> >         t.tx_id,
> >         t.is_fraud,
> >         MAX(CASE WHEN h.rule_id = 'R_A' THEN 1 ELSE 0 END) AS hit_a,
> >         MAX(CASE WHEN h.rule_id = 'R_B' THEN 1 ELSE 0 END) AS hit_b
> >     FROM transactions t
> >     LEFT JOIN rule_hits h
> >       ON t.tx_id = h.tx_id
> >      AND h.rule_id IN ('R_A', 'R_B')
> >     GROUP BY t.tx_id, t.is_fraud
> > )
> > SELECT
> >     COUNT(*) FILTER (WHERE hit_b = 1 AND hit_a = 0 AND is_fraud = 1) AS marginal_tp,
> >     COUNT(*) FILTER (WHERE hit_b = 1 AND hit_a = 0 AND is_fraud = 0) AS marginal_fp
> > FROM flags;
> > ```
> > В Hive/Spark SQL вместо `FILTER (WHERE ...)` используют `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`. Предварительная фильтрация `AND h.rule_id IN ('R_A', 'R_B')` в условии `LEFT JOIN` резко уменьшает размер джойна до группировки.

> [!quiz] SQL-задача 4. Point-in-Time Join транзакций с историей лимитов клиента
> Есть `transactions(tx_id, client_id, tx_ts)` и журнал изменений профиля `client_profile_hist(client_id, changed_at, daily_limit)`. Подтяните к каждой транзакции актуальный на момент `tx_ts` лимит клиента (без утечки из будущего).
>
> > [!solution]- Ответ и разбор
> > ```sql
> > WITH ranked AS (
> >     SELECT
> >         t.tx_id,
> >         t.client_id,
> >         t.tx_ts,
> >         p.daily_limit,
> >         ROW_NUMBER() OVER (
> >             PARTITION BY t.tx_id
> >             ORDER BY p.changed_at DESC
> >         ) AS rn
> >     FROM transactions t
> >     LEFT JOIN client_profile_hist p
> >       ON t.client_id = p.client_id
> >      AND p.changed_at <= t.tx_ts
> > )
> > SELECT tx_id, client_id, tx_ts, daily_limit
> > FROM ranked
> > WHERE rn = 1;
> > ```
> > **Ловушка:** если на миллион транзакций у каждого клиента по 500 записей истории, `JOIN` по диапазону размножит строки до отсечения `rn = 1`. В продакшене для таблиц истории всегда лучше иметь интервалы `[valid_from, valid_to)` (SCD Type 2) и джойнить `t.tx_ts >= p.valid_from AND t.tx_ts < p.valid_to` (или использовать `join_asof` в Polars / Spark `asofJoin`).

> [!quiz] SQL-задача 5. Подозрительные устройства (мультиаккаунтинг / карта-ферма)
> Найдите `device_id`, с которых в течение любых скользящих 24 часов оплачивали заказы не менее чем $3$ **разными** `card_id`.
>
> > [!solution]- Ответ и разбор
> > Прямой `COUNT(DISTINCT card_id) OVER (... RANGE ...)` запрещён в большинстве SQL-движков (Postgres, Spark SQL). Как это обходят в SQL:
> > ```sql
> > -- Вариант через self-join с ограничением окна 24 часа:
> > SELECT DISTINCT a.device_id
> > FROM transactions a
> > JOIN transactions b
> >   ON a.device_id = b.device_id
> >  AND b.tx_ts BETWEEN a.tx_ts - INTERVAL '24 hours' AND a.tx_ts
> > WHERE a.device_id IS NOT NULL
> > GROUP BY a.tx_id, a.device_id
> > HAVING COUNT(DISTINCT b.card_id) >= 3;
> > ```
> > **Обратите внимание на `WHERE a.device_id IS NOT NULL`!** В антифроде тысячи транзакций могут приходить с пустым `device_id`; без этой фильтрации self-join по `NULL` не сработает (или при `IS NOT DISTINCT FROM` взорвёт кластер декартовым произведением!).

> [!quiz] SQL-задача 6. Недельный Precision и FPR правила на зрелой когорте
> Таблица `tx(tx_id, tx_ts, is_fraud, label_confirmed_at)` и `hits(tx_id, rule_id)`. Нужно построить недельный отчёт по правилу `R1` (Precision и FPR), исключив транзакции моложе 30 дней от максимальной даты в витрине (чтобы не искажать метрики незрелой разметкой).
>
> > [!solution]- Ответ и разбор
> > ```sql
> > WITH max_dt AS (
> >     SELECT MAX(tx_ts) AS cutoff_max FROM tx
> > ),
> > mature_tx AS (
> >     SELECT
> >         t.tx_id,
> >         DATE_TRUNC('week', t.tx_ts) AS week_start,
> >         t.is_fraud,
> >         CASE WHEN h.tx_id IS NOT NULL THEN 1 ELSE 0 END AS is_hit
> >     FROM tx t
> >     CROSS JOIN max_dt m
> >     LEFT JOIN (
> >         SELECT DISTINCT tx_id FROM hits WHERE rule_id = 'R1'
> >     ) h ON t.tx_id = h.tx_id
> >     WHERE t.tx_ts <= m.cutoff_max - INTERVAL '30 days'
> > )
> > SELECT
> >     week_start,
> >     SUM(is_hit) AS hits_total,
> >     SUM(CASE WHEN is_hit = 1 AND is_fraud = 1 THEN 1 ELSE 0 END) * 1.0
> >         / NULLIF(SUM(is_hit), 0) AS precision_r1,
> >     SUM(CASE WHEN is_hit = 1 AND is_fraud = 0 THEN 1 ELSE 0 END) * 1.0
> >         / NULLIF(SUM(CASE WHEN is_fraud = 0 THEN 1 ELSE 0 END), 0) AS fpr_r1
> > FROM mature_tx
> > GROUP BY week_start
> > ORDER BY week_start;
> > ```
> > Отдельный `SELECT DISTINCT tx_id` по `hits` защищает от дублирования строк, если одно правило сработало на транзакцию дважды, а `NULLIF(..., 0)` — от деления на ноль.

## 2. Python — Pandas vs Polars для табличного AutoML

Почему команда AutoML на Python всё чаще переходит с Pandas на **Polars**?

| Критерий | **Pandas** | **Polars** |
|---|---|---|
| Движок и память | Python + NumPy, однопоточный (ограничен GIL), частые скрытые копии DataFrame | Rust + **Apache Arrow** (колоночная память, zero-copy, честный параллелизм на всех ядрах без GIL) |
| Режим исполнения | Только жадный (eager): каждая операция сразу аллоцирует промежуточный результат | **LazyFrame** (ленивый) + **Query Optimizer**: predicate pushdown, projection pushdown, слияние выражений |
| Пропуски и типы | Исторически капризен к `NaN` в целочисленных столбцах (`int` $\to$ `float64`) | Строгая типизация Arrow (`Int64`, `Utf8`, `Datetime`), единый `null` без превращения целых чисел в float |
| Оконные функции | `.groupby(...).rolling(...)` часто требует сортировки индекса и ломается на дубликатах | Выразительный `.over("card_id")` и сверхбыстрый `rolling()` / `group_by_dynamic()` / `join_asof()` |

> [!example] Пример: расчёт скользящих признаков и As-Of джойна в Polars (Lazy)
> ```python
> import polars as pl
>
> lf = (
>     pl.scan_parquet("s3://antifraud/tx/*.parquet")
>     .filter(pl.col("tx_ts") >= pl.datetime(2026, 1, 1))  # predicate pushdown!
>     .sort(["card_id", "tx_ts"])
>     .with_columns([
>         (
>             pl.col("amount")
>             .rolling_sum_by("tx_ts", window_size="1h", closed="left")
>             .over("card_id")
>             .fill_null(0.0)
>             .alias("amt_sum_prev_1h")
>         ),
>         (
>             pl.col("tx_id")
>             .rolling_count_by("tx_ts", window_size="1h", closed="left")
>             .over("card_id")
>             .fill_null(0)
>             .alias("tx_cnt_prev_1h")
>         ),
>     ])
> )
> df = lf.collect()
> ```
> Обратите внимание на `closed="left"` — интервал `[tx_ts - 1h, tx_ts)` автоматически **исключает текущую транзакцию**, устраняя self-leakage в одну строчку!

## 3. Big Data стек (Hadoop, Hive, PySpark) — уверенный Middle-минимум

Если у вас не было боевого Hadoop/Spark в прошлом опыте, на собеседовании от вас не ждут администрирования кластера YARN, но **ожидают уверенного понимания того, как читать данные и не «положить» джобу**.

### Hadoop и Hive

- **HDFS:** распределённая файловая система с крупными блоками (обычно $128\text{ МБ}$) и репликацией (обычно $3\times$). Плохо переносит миллионы крошечных файлов (перегрузка метаданных в `NameNode`) — отсюда правило укрупнять файлы после Spark-записи.
- **Форматы хранения — Parquet / ORC vs CSV/JSON:**
  - **Parquet / ORC** — **колоночные** форматы со статистиками min/max по row-groups и сжатием (Snappy/Zstd).
  - *Predicate Pushdown & Column Pruning:* если вы выбираете 5 колонок из 300 за один день, Spark/Hive прочитает с диска только 5 нужных колонок и пропустит блоки, где `amount` не попадает в диапазон.
- **Partitioning vs Bucketing в Hive:**
  - **Partitioning** (`PARTITIONED BY (dt)`): раскладывает данные по физическим подпапкам (`.../dt=2026-10-01/`). Идеально для фильтрации по дате (малая кардинальность!). Нельзя партиционировать по `user_id` — создаст миллионы папок и убьёт NameNode!
  - **Bucketing** (`CLUSTERED BY (card_id) INTO 256 BUCKETS`): хэширует строки по фиксированному числу файлов-бакетов. Ускоряет `JOIN` и `GROUP BY` по `card_id` между двумя большими таблицами, если обе забакетированы одинаково (**убирает Shuffle**).

### PySpark под капотом — 5 тем, которые спрашивают всегда

1. **Архитектура:** **Driver** (строит логический/физический план DAG и раздаёт задачи) + **Executors** (выполняют `Tasks` над партициями данных). Всё вычисляется **лениво (Lazy Evaluation)** до вызова Action (`count`, `collect`, `write`, `show`). **Catalyst Optimizer** переписывает план запроса (predicate pushdown, перестановка фильтров до join), а **Tungsten** управляет off-heap памятью и генерацией байткода.
2. **Narrow vs Wide Transformations (Shuffle!):**
   - *Narrow* (`filter`, `map`, `withColumn`, `select`): каждая входная партиция уходит в одну выходную — без пересылки по сети.
   - *Wide* (`groupBy`, `join`, `distinct`, `repartition`, глобальный `orderBy`): требует **Shuffle** — перераспределения данных по сети с сериализацией и сбросом на диск. **Shuffle — главный враг скорости в Spark.**
3. **Стратегии Join:**
   - **Broadcast Hash Join:** если одна таблица маленькая (например, справочник мерчантов, BIN-таблица или список из 500 правил $< 10\text{–}100\text{ МБ}$), Driver рассылает её копию всем Executors целиком (`F.broadcast(small_df)`). Большая таблица транзакций вообще **не перемешивается (0 shuffle)**!
   - **Sort-Merge Join:** дефолт для двух больших таблиц — обе таблицы хэш-партиционируются (shuffle), сортируются на каждом экзекьюторе и сливаются.
4. **Data Skew (перекос данных) — классический кейс антифрода:**
   - *Симптом:* 199 задач из 200 завершились за 10 секунд, а последняя 200-я задача висит 45 минут и падает по OOM.
   - *Причина в антифроде:* `groupBy("device_id")` или `join` по `device_id` / `ip`, где 10 миллионов строк имеют `NULL` (или один крупный корпоративный прокси / маркетплейс-аккаунт). Все эти миллионы строк летят в **одну партицию**!
   - *Как чинить:* (а) предварительно отфильтровать или отделить `NULL`/технические ключи; (б) включить **AQE (Adaptive Query Execution)** (`spark.sql.adaptive.enabled=true`, `spark.sql.adaptive.skewJoin.enabled=true` в Spark 3+); (в) ручной **Salting** — добавить к ключу случайный суффикс `0..K-1` для распределённой предагрегации в два этапа (при `groupBy`) или дублировать мелкую таблицу с `0..K-1` (при `join`).

```af-widget
{"type": "spark-skew-salting", "title": "Data Skew в антифроде и два способа его победить", "summary": "Сравнение нагрузки по 4 executors в PySpark: перекос на device_id = NULL (92% строк на одном узле), Broadcast Hash Join (0 shuffle для малого справочника) и Salting с суффиксом 0..3 для выравнивания горячих ключей."}
```
5. **Производительность Python-кода в PySpark:**
   - Обычные Python `udf` ужасно медленны (сериализация JVM $\leftrightarrow$ Python построчно через Pickle).
   - Используйте встроенные функции `pyspark.sql.functions` (исполняются в JVM/Tungsten), а если нужен кастомный NumPy/CatBoost-код — **`pandas_udf` (Vectorized UDF поверх Apache Arrow)**.
   - **`repartition(n)` vs `coalesce(n)`:** `repartition` делает полный Shuffle (нужен для увеличения числа партиций или выравнивания перекоса), `coalesce` только уменьшает число партиций без полного shuffle (опасно перед тяжёлой обработкой, но отлично перед сохранением в Parquet!).
   - Никогда не вызывать `.collect()` или `.toPandas()` на полной таблице транзакций — это взорвёт память Driver!

## 4. Блиц-проверка SQL & PySpark

> [!quiz] Вопрос 1. Падающий Spark Join
> Вы джойните таблицу из 2 млрд транзакций (`transactions`) с таблицей из 50 млн `device_info` по `device_id`. 99% тасков завершаются за минуту, а 1 таск падает с `OutOfMemoryError / Disk Spill`. Что почти наверняка произошло и как починить?
>
> > [!solution]- Ответ и разбор
> > Классический **Data Skew**: скорее всего, в `transactions` у большой доли операций `device_id` имеет значение `NULL`, пустую строку `""` или один популярный корпоративный/тестовый ID, и все эти миллионы строк при Sort-Merge Join улетели в один и тот же executor.
> > Как починить:
> > 1. Отфильтровать `device_id IS NOT NULL` перед джойном (или отделить `NULL`-строки и приклеить обратно через `unionByName` с `NULL`-колонками справа).
> > 2. Если перекос на реальном горячем ключе — включить AQE Skew Join в Spark 3 (`spark.sql.adaptive.skewJoin.enabled=true`) либо применить **Salting** (приклеить случайный суффикс `0..k-1` к ключу слева и размножить соответствующие ключи справа).

> [!quiz] Вопрос 2. Broadcast Join в AutoML-пайплайне
> У вас есть датафрейм из 500 млн транзакций и таблица из 2 000 BIN-кодов карт (размер 200 КБ), которую нужно подджойнить для получения страны банка. Какой тип джойна нужно гарантировать и как?
>
> > [!solution]- Ответ и разбор
> > Нужен **Broadcast Hash Join** (`transactions.join(F.broadcast(bins), on="bin", how="left")`). Маленькая таблица BIN-кодов будет разослана всем executor'ам в память, и 500 млн транзакций вообще не испытают Shuffle.

> [!quiz] Вопрос 3. Partitioning vs Bucketing в Hive
> Почему нельзя делать `PARTITIONED BY (client_id)` в Hive, если у вас 30 млн клиентов?
>
> > [!solution]- Ответ и разбор
> > Это создаст десятки миллионов каталогов и крошечных файлов в HDFS — **NameNode** исчерпает оперативную память на хранение метаданных (проблема *small files*), а чтение такой таблицы будет тратить больше времени на листинг файлов, чем на обработку данных. Партиционировать нужно по низкокардинальным полям (обычно по дате `dt` или месяцу), а для распределения по высококардинальному `client_id` использовать **Bucketing** на фиксированное число бакетов (например, `256` или `512`).

```vault-exercise
{"primer": "sq-af-05", "kind": "ask", "id": "af05-q1", "tag": "PySpark Transformations", "q": "Какая из перечисленных операций в PySpark НЕ вызывает Shuffle (является Narrow transformation)? Варианты: `1` — `df.groupBy('card_id').count()`, `2` — `df.filter(F.col('amount') > 1000).withColumn('log_amt', F.log1p('amount'))`, `3` — `df.repartition(200)`, `4` — `df.distinct()`. Введите номер.", "ans": 2, "show": "Вариант `2`: `filter` и `withColumn` работают независимо внутри каждой партиции.", "explain": "`filter` и `withColumn` — это узкие (narrow) трансформации: данные не нужно пересылать между узлами. `groupBy`, `repartition` и `distinct` требуют перераспределения ключей по сети (Shuffle)."}
```

```vault-exercise
{"primer": "sq-af-05", "kind": "ask", "id": "af05-q2", "tag": "SQL NOT IN ловушка", "q": "Таблица `all_cards` содержит 100 уникальных карт (`1..100`), а таблица `blocked_cards` содержит 2 значения: `1` и `NULL`. Сколько строк вернёт запрос `SELECT COUNT(*) FROM all_cards WHERE card_id NOT IN (SELECT card_id FROM blocked_cards)`?", "ans": 0, "show": "`0` строк (из-за трёхзначной логики SQL при наличии `NULL`).", "explain": "В SQL `x NOT IN (1, NULL)` разворачивается в `x != 1 AND x != NULL`, а сравнение с `NULL` даёт `UNKNOWN`. В итоге условие `WHERE` ложно для *каждой* строки, и запрос возвращает `0`! Правильно использовать `NOT EXISTS` или `WHERE card_id IS NOT NULL` внутри подзапроса."}
```
