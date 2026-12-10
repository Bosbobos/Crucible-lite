# Массивы, связанные списки, стек, очередь, дек и куча

## Контекст

Структуры данных представляют собой способы организации, хранения и управления данными в памяти компьютера, которые определяют эффективность алгоритмов и общую производительность программ. Понимание структур данных критически важно для разработки масштабируемых и производительных приложений. В данной лекции рассматриваются линейные структуры данных — массивы и связные списки, а также абстрактные типы данных (АТД) — стеки, очереди и деки, которые могут быть реализованы на основе этих структур данных.

**Применение.** Линейные структуры данных находят широкое применение в современном программировании и системном дизайне. Массивы обеспечивают быстрый доступ к элементам по индексу и активно используются в научных вычислениях, обработке изображений и реализации других структур данных. Односвязные списки с оптимизированными операциями добавления в конец идеально подходят для реализации очередей, управления памятью и создания более сложных динамических структур. Стеки применяются в компиляторах для разбора выражений, в браузерах для истории навигации и в алгоритмах обхода графов в глубину. Очереди используются в операционных системах для планирования процессов, в сетевых протоколах для буферизации данных и в алгоритмах обхода в ширину. Деки объединяют преимущества стеков и очередей, находя применение в алгоритмах скользящего окна, реализации отмены операций и оптимизации алгоритмов поиска. Очереди с приоритетом являются основой для алгоритмов кратчайшего пути, планирования задач и компрессии данных. Знание этих структур и их оптимальных реализаций позволяет разработчикам создавать эффективные решения и успешно проходить технические интервью.

### Введение

10.1. Основные операции.................................................................................. 54

10.2. Визуализация работы очереди с приоритетом................................................... 55

10.3. Лучший вариант реализации очереди с приоритетом.......................................... 56 10.3.1. Рекомендация: `heapq`........................................................................ 56

10.3.2. Сравнение подходов к реализации....................................................... 56

10.3.3. Когда использовать каждый подход?..................................................... 57

10.3.4. Производительность в реальных условиях.............................................. 59

10.3.5. Итоговые рекомендации.................................................................... 59

10.4. Устройство heapq..................................................................................... 59

10.4.1. Свойства двоичной кучи.................................................................... 59

10.4.2. Представление в массиве.................................................................. 60

10.4.3. Сложность операций........................................................................ 60

10.5. Применения очереди с приоритетом.............................................................. 60

11. **Сводная таблица временной сложности**............................................................... 61
12. **Выбор структуры данных в Python**...................................................................... 62
13. **Если кратко**.................................................................................................. 62

*Source: w09.pdf, с. 4*

## 1. Основные понятия

> [!definition] Определение
> **Структура данных** — это конкретный способ организации, хранения и представления данных в памяти компьютера, определяющий способы доступа и модификации этих данных. Структура данных явно специфицирует физическое размещение элементов и механизмы управления памятью.

- Массив (последовательное расположение в памяти)
- Связный список (узлы с указателями)
- Хеш-таблица (массив + функция хеширования)
- Двоичное дерево поиска (узлы с двумя указателями)

> [!definition] Определение
> **Абстрактный тип данных (АТД)** — это математическая модель, определяющая тип данных через набор допустимых операций и их поведение без указания конкретной реализации. АТД описывает, *что* можно делать с данными, но не *как* это реализовано.

- Стек (`push`, `pop`) $\to$ может быть реализован массивом или списком.
- Очередь (`enqueue`, `dequeue`) $\to$ может быть реализована массивом или списком.
- Дек (добавление/удаление с обеих сторон) $\to$ может быть реализован массивом или списком.
- Множество (`add`, `remove`, `contains`) $\to$ может быть реализовано хеш-таблицей, деревом или списком.

*Ключевое различие:* один и тот же АТД может иметь разные реализации на основе различных структур данных, каждая со своими характеристиками производительности и использования памяти.

*Source: w09.pdf, разд. 1, с. 5–6*

## 2. Классификация структур данных и АТД

Структуры данных и АТД можно классифицировать по различным критериям, что помогает понять их особенности и области применения.

### 2.1. По организации данных

#### 2.1.1. Линейные

Элементы располагаются в последовательности, где каждый элемент имеет единственного предшественника и преемника (кроме первого и последнего).

> [!example] Пример
> - Массивы (Arrays)
> - Связные списки (Linked Lists)
> - Стеки (Stacks)
> - Очереди (Queues)
> - Деки (Deques)

#### 2.1.2. Нелинейные

Элементы не образуют последовательность; один элемент может быть связан с несколькими другими.

> [!example] Пример
> - Деревья (Trees)
> - Графы (Graphs)
> - Множества (Sets)
> - Хеш-таблицы (Hash Tables)

### 2.2. По способу доступа к данным

#### 2.2.1. Произвольный доступ

Можно обратиться к любому элементу за константное время.

- Массивы
- Хеш-таблицы

#### 2.2.2. Последовательный доступ

Для достижения элемента необходимо пройти через предыдущие.

- Связные списки
- Стеки
- Очереди

*Source: w09.pdf, разд. 2, с. 6–7*

## 3. Массив (Array)

> [!definition] Определение
> **Массив** — это фундаментальная структура данных, которая хранит элементы в непрерывной области памяти. Элементы массива располагаются последовательно, и каждый элемент может быть доступен по индексу за константное время $O(1)$.

В низкоуровневых языках (C, C++) массивы обычно хранят элементы одного типа. В высокоуровневых языках (Python, JavaScript) массивы (списки) могут содержать элементы разных типов, но это достигается через хранение указателей на объекты.

**Вычисление адреса элемента** (для массивов фиксированного типа):

$$
\text{адрес = базовый\_адрес + (индекс}\times\text{размер\_элемента).}
$$

*Source: w09.pdf, разд. 3, с. 7*

## 3.1. Типы массивов

Классификация массивов на статические и динамические наиболее актуальна для языков с явным управлением памятью (C, C++). В языках с автоматическим управлением памятью (Python, Java, JavaScript) различие проявляется иначе: как возможность или невозможность изменения размера после создания.

### 3.1.1. Массив фиксированного размера

#### Характеристики

- Размер определяется при создании и не изменяется.
- Непрерывная область памяти фиксированного размера.

#### Примеры реализации

- **C/C++:** статический массив на стеке: `int arr[5]`.
- **Java:** массивы фиксированного размера: `int[] arr = new int[5]`.
- **Python:** модуль `array`: `array.array('i', [1, 2, 3])` (редко используется).

### 3.1.2. Динамический массив (массив изменяемого размера)

#### Характеристики

- Размер может изменяться во время выполнения программы.
- Использует концепцию ёмкости (capacity) и размера (size).
- При заполнении происходит перевыделение памяти (обычно удвоение ёмкости).

#### Примеры реализации

- **C++:** `std::vector<int>`.
- **Python:** `list` (основной тип последовательности).
- **Java:** `ArrayList<Integer>`.
- **JavaScript:** `Array`.

```text
Динамический массив arr = [10, 20, 30]
_ Размер (size): 3.
_ Ёмкость (capacity): 8.
```

![Рисунок на с. 8](/source-figures/asd-09-linear-structures-fig01.png "Рисунок на с. 8")

### 3.2. Основные операции

- **get(index)** — получить элемент по индексу.
- **set(index, value)** — установить значение элемента по индексу.
- **append(item)** — добавить элемент в конец (для динамических).
- **prepend(item)** — добавить элемент в начало.
- **insert(index, item)** — вставить элемент по индексу.
- **remove(index)** — удалить элемент по индексу.
- **pop()** — удалить и вернуть последний элемент.
- **find(item)** — найти индекс первого вхождения элемента.
- **size()** — получить количество элементов.
- **clear()** — удалить все элементы.

### 3.3. Временная сложность операций

| Операция | Динамический массив | Примечание |
| --- | --- | --- |
| get(index) | $O(1)$ | Прямой доступ по адресу |
| set(index, value) | $O(1)$ | Прямой доступ по адресу |
| append(item) | $O(1)$* | *Амортизированно |
| prepend(item) | $O(n)$ | Сдвиг всех элементов |
| insert(index, item) | $O(n)$ | Сдвиг элементов справа |
| remove(index) | $O(n)$ | Сдвиг элементов слева |
| pop() | $O(1)$ | Удаление с конца |
| find(item) | $O(n)$ | Линейный поиск |
| size() | $O(1)$ | Хранится отдельно |
| clear() | $O(n)$ | Обработка каждого элемента |

\***Амортизированная сложность:** при добавлении элемента в конец списка обычно требуется $O(1)$ времени, но, когда список заполнен, Python выделяет новую память (удваивая размер) и копирует все элементы за $O(n)$ времени. Однако такие дорогие операции происходят редко: при удвоении размера следующие $n/2$ операций будут быстрыми, поэтому, если усреднить стоимость всех операций, получается $O(1)$ на операцию. Это называется амортизированной сложностью — когда редкие дорогие операции «размазываются» по множеству дешёвых операций.

**Примечание по временной сложности:** операции get(index), set(index, value), find(item) имеют идентичную временную сложность для статических массивов. Однако операции изменения размера (append, prepend, insert, remove, pop, clear) недоступны для статических массивов из-за фиксированного размера, определяемого на этапе компиляции.

### 3.4. Пример роста ёмкости

```text
Добавление элементов в динамический массив
Исходное состояние (capacity = 4)
```

![Рисунок на с. 10](/source-figures/asd-09-linear-structures-fig02.png "Рисунок на с. 10")

```text
Добавление элемента 50 — превышение ёмкости — resize():
1. Выделение новой памяти (capacity = 8)
2. Копирование существующих элементов
3. Добавление нового элемента
4. Освобождение старой памяти
```

![Рисунок на с. 10](/source-figures/asd-09-linear-structures-fig03.png "Рисунок на с. 10")

*Source: w09.pdf, разд. 3.1, с. 7–10*

## 3.5. Преимущества и недостатки массивов

### 3.5.1. Преимущества

- **Быстрый доступ:** $O(1)$ по индексу благодаря арифметике указателей.
- **Кеш-эффективность:** последовательное расположение в памяти.
- **Простота:** интуитивная модель данных.
- **Компактность:** минимальные накладные расходы памяти.

### 3.5.2. Недостатки

- **Дорогие вставки/удаления:** $O(n)$ в произвольной позиции.
- **Фрагментация:** при частых операциях `resize()`.
- **Потеря памяти:** ёмкость может не уменьшаться при удалении.

### 3.6. Варианты использования

| Массивы фиксированного размера | Динамические массивы |
| --- | --- |
| Embedded-системs с ограниченной памятью | коллекций с изменяющимся размером |
| высокопроизводительныt вычислениz | буферы потоков данных |
| случаи с известным заранее размером данных | реализация стеков и очередей |
| матричные операции в научных вычислениях | общие назначения в высокоуровневых языках |

*Source: w09.pdf, разд. 3.5, с. 10*

## 3.7. Массивы в Python: есть ли они и какие бывают?

В Python есть несколько видов «массивов», но важно понимать различия между ними.

### 3.7.1. `list` --- НЕнастоящий массив

Python list — это динамический массив указателей, а не массив данных.

```python
my_list = [3.14, 42, {'a': 1}, 'hello', [1, 2, 3]]
```

Внутренне это выглядит так.

```text
Массив указателей (непрерывный блок памяти)
   [0]       [1]       [2]       [3]       [4]
  0x1F40    0x2A00    0x3E10    0x5C80    0x8B20

        Объекты в~разных областях памяти
   3.14      42     {'a': 1}    'hello'  [1, 2, 3]
```

**Проблемы** `list` **как массива:**

- дополнительные затраты памяти на каждый элемент (указатель + объект);
- медленные математические операции из-за косвенного доступа;
- может содержать разнотипные данные, что снижает эффективность.

### 3.7.2. `tuple` --- неизменяемый массив указателей

`Tuple` (кортеж) похож на список, но является неизменяемым. Он также хранит указатели на объекты.

```python
my_tuple = (3.14, 42, {'a': 1}, 'hello', [1, 2, 3])
```

Внутренняя структура аналогична `list`.

```text
Массив указателей (непрерывный блок памяти фиксированного размера)
   [0]       [1]       [2]       [3]       [4]
  0x1F40    0x2A00    0x3E10    0x5C80    0x8B20

        Объекты в~разных областях памяти
   3.14      42     {'a': 1}    'hello'  [1, 2, 3]
```

**Преимущества tuple перед** `list`**:**

- экономия памяти — нет дополнительного резерва для возможного роста;
- повышенная производительность при создании и доступе к элементам;
- возможность хеширования — можно использовать как ключи в словарях;
- гарантия неизменности — защита от случайного изменения данных.

### 3.7.3. `array.array` — настоящий массив

Модуль `array` предоставляет типизированные динамические массивы, то есть массивы с элементами одного типа.

```python
import array

# Создание массива целых чисел
int_array = array.array('i', [1, 2, 3, 4, 5])    # 'i' = signed int
print(int_array)  # array('i', [1, 2, 3, 4, 5])

# Типы данных
float_array = array.array('f', [1.1, 2.2, 3.3])  # 'f' = float
char_string = 'hello'                            # str
byte_array = array.array('b', b'hello')          # 'b' = signed char (bytes)

# Основные операции
int_array.append(6)
print(int_array[0])
int_array.extend([7, 8, 9])
```

### Типы для array.array

| Код | Тип | Размер (байт) | Диапазон |
| --- | --- | --- | --- |
| ’b’ | signed char | $1$ | $-128$ до $127$ |
| ’B’ unsigned char |  | $1$ | $0$ до $255$ |
| ’h’ | signed short | $2$ | $-32768$ до $32767$ |
| ’H’ unsigned short |  | $2$ | $0$ до $65535$ |
| ’i’ | signed int | $4$ | $-2^{31}\text{ до }2^{31}-1$ |
| ’I’ | unsigned int | $4$ | $0\text{ до }2^{32}-1$ |
| ’l’ | signed long | $4/8$ зависит от платформы |  |
| ’f’ | float | $4$ | одинарная точность |
| ’d’ | double | $8$ | двойная точность |

### Сравнение производительности

```python
import array
import time

size = 1000000

# Тест с list
start = time.time()
list_data = list(range(size))
list_time = time.time() - start

# Тест с tuple
start = time.time()
tuple_data = tuple(range(size))
tuple_time = time.time() - start

# Тест с array.array
start = time.time()
array_data = array.array('i', range(size))
array_time = time.time() - start

print(f"\nВремя создания ({size} элементов):")
print(f"list:  {list_time:.4f}s")                  # 0.0438s
print(f"tuple: {tuple_time:.4f}s")                 # 0.0402s
print(f"array: {array_time:.4f}s")                 # 0.1535s

# Сравнение памяти
print(f"\nПамять:")
print(f"list:  {sys.getsizeof(list_data)} байт")   # 8000056 байт
print(f"tuple: {sys.getsizeof(tuple_data)} байт")  # 8000040 байт
print(f"array: {sys.getsizeof(array_data)} байт")  # 4091948 байт
```

Почему `array.array` медленнее при создании?

1. **Преобразование типов:** Python `int` (объект) $\to$ C `int`.
2. **Проверка типов:** каждый элемент проверяется на соответствие типу `'i'`.
3. **Копирование данных:** данные копируются в непрерывный блок памяти.
4. **Валидация:** проверка на переполнение и корректность значений.

Вывод: `array.array` медленнее при создании из-за преобразования типов, но быстрее при вычислениях и экономичнее по памяти.

### 3.7.4. NumPy arrays --- статические массивы для научных вычислений

NumPy предоставляет наиболее эффективные **статические массивы фиксированного размера** для численных вычислений. В отличие от Python `list`, размер NumPy массива нельзя изменить без создания новой копии.

```python
import numpy as np

# Создание массивов (размер фиксирован при создании)
arr1d = np.array([1, 2, 3, 4, 5])
arr2d = np.array([[1, 2, 3], [4, 5, 6]])

# Типы данных
int_arr = np.array([1, 2, 3], dtype=np.int32)
float_arr = np.array([1.0, 2.0, 3.0], dtype=np.float64)
bool_arr = np.array([True, False, True], dtype=np.bool_)

print(f"1D массив: {arr1d}")
print(f"2D массив:\n{arr2d}")
print(f"Тип данных: {int_arr.dtype}")
print(f"Размер: {arr2d.shape}")
```

### Преимущества NumPy

Несмотря на статическую природу, NumPy предоставляет огромную производительность для **векторизованных операций** на существующих массивах.

```python
import numpy as np
import time

# Сравнение операций
size = 1000000

# Python list
py_list1 = list(range(size))
py_list2 = list(range(size))

start = time.time()
py_result = [a + b for a, b in zip(py_list1, py_list2)]
py_time = time.time() - start

# NumPy array
np_arr1 = np.arange(size)
np_arr2 = np.arange(size)

start = time.time()
np_result = np_arr1 + np_arr2  # Векторизованная операция!
np_time = time.time() - start

print(f"Python list: {py_time:.4f}s")                 # 0.0812s
print(f"NumPy array: {np_time:.4f}s")                 # 0.0041s
print(f"NumPy быстрее в~{py_time/np_time:.0f} раз!")  # в~20 раз!
```

**Почему NumPy быстрее для операций над существующими данными?**

- Данные хранятся непрерывно в памяти (лучше кеширование).
- Операции реализованы на C/Fortran (без интерпретации Python).
- Фиксированный тип элементов (нет дополнительных затрат на проверку типов).

**Но** изменение размера массива медленнее, чем у `list`! Любое изменение размера требует создания новой копии массива — операция с временной сложностью $O(n)$.

### Многомерные массивы

```python
import numpy as np

# 3D массив
arr_3d = np.zeros((3, 4, 5))  # 3*4*5 массив нулей
print(f"Форма: {arr_3d.shape}")
print(f"Размерность: {arr_3d.ndim}")
print(f"Общее количество элементов: {arr_3d.size}")

# Математические операции
matrix_a = np.array([[1, 2], [3, 4]])
matrix_b = np.array([[5, 6], [7, 8]])

# Поэлементное умножение
elementwise = matrix_a * matrix_b
print(f"Поэлементное:\n{elementwise}")

# Матричное умножение
matrix_mult = matrix_a @ matrix_b  # Современный синтаксис (Python 3.5+)
# Или: matrix\_mult = np.dot(matrix\_a, matrix\_b)  \# Старый способ
print(f"Матричное:\n{matrix_mult}")
```

### 3.7.5. Сравнительная таблица

| Характеристика | `list` | `tuple` | `array.array` | `numpy.array` |
| --- | --- | --- | --- | --- |
| Тип элементов | Любые объекты | Любые объекты | Один примитивный тип | Один тип (широкий выбор) |
| Изменяемый | Да | Нет | Да | Да |
| Размер | Динамический | Статический | Динамический | Статический |
| Производительность | Низкая для чисел | Низкая для чисел | Средняя | Очень высокая |
| Использование | Общего назначения | Неизменяемые последовательности | Экономия памяти | Научные вычисления |

### 3.7.6. Практические рекомендации

### Используй list в следующих случаях.

```python
# Смешанные типы данных
mixed_data = [1, "hello", 3.14, [1, 2, 3]]

# Часто изменяется размер
dynamic_list = []
for item in data_source:
    if condition(item):
        dynamic_list.append(process(item))
```

В $95\%$ случаев используй `list` — он проще и быстрее для большинства задач.

### Используй tuple, когда данные не должны изменяться, а также в следующих случаях.

```python
# Нужно вернуть несколько значений из функции
def get_name_age():
    return ("Alice", 25)  # Возврат tuple

name, age = get_name_age()  # Распаковка

# Нужен ключ для~словаря
person = ("Bob", 30, "Engineer")
people_dict = {person: "employee_001"}  # tuple как ключ
```

### Используй array.array в следующих случаях.

```python
# Много числовых данных одного типа + экономия памяти
import array
sensor_data = array.array('f')  # Данные с датчиков
for value in sensor_readings:
    sensor_data.append(float(value))
```

### Используй NumPy в следующих случаях.

```python
# Научные вычисления, машинное обучение
import numpy as np

# Векторизованные операции
data = np.random.randn(1000000)
normalized = (data - np.mean(data)) / np.std(data)

# Многомерные данные
image = np.zeros((480, 640, 3), dtype=np.uint8)  # RGB изображение
```

**Вывод:** в Python есть разные виды массивов для разных задач. `list` — это не массив в классическом понимании, а `array.array` и NumPy предоставляют настоящие массивы с лучшей производительностью и меньшим потреблением памяти.

*Source: w09.pdf, разд. 3.7, с. 10–17*

## 4. Односвязный список (Singly Linked List)

> [!definition] Определение
> **Односвязный список** — это линейная структура данных, состоящая из узлов, каждый из которых содержит данные и ссылку на следующий узел. В отличие от массива, элементы списка не расположены в памяти последовательно, а связаны через указатели.

### 4.1. Основные операции

- **append(item)** — добавить элемент в конец списка.
- **prepend(item)** — добавить элемент в начало списка.
- **insert(index, item)** — вставить элемент по индексу.
- **delete(item)** — удалить элемент по значению.
- **find(item)** — найти элемент в списке.
- **is_empty()** — проверить, пуст ли список.
- **size()** — получить количество элементов.

### 4.2. Визуализация работы односвязного списка

```text
Пустой список
head  None
tail  None
```

```text
Добавление элементов
append(1):    head  [1|next]  None

                       tail

append(2):    head  [1|next]  [2|next]  None

                                  tail
prepend(0):   head  [0|next]  [1|next]  [2|next]  None

                                             tail

insert(2, 5): head  [0|next]  [1|next]  [5|next]  [2|next]  None

                                                        tail

delete(1):    head  [0|next]  [5|next]  [2|next]  None

                                             tail
```

### 4.3. Реализация на Python

```python
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None

class SinglyLinkedList:
    def __init__(self):
        self.head = None  # Указатель на первый элемент
        self.tail = None  # Указатель на последний элемент
        self._size = 0

    def append(self, data):
        """Добавляет элемент в конец списка - O(1)"""
        new_node = Node(data)

        if not self.head:
            self.head = self.tail = new_node
        else:
            self.tail.next = new_node
            self.tail = new_node

        self._size += 1

    def prepend(self, data):
        """Добавляет элемент в начало списка - O(1)"""
        new_node = Node(data)
        new_node.next = self.head
        self.head = new_node

        # Если список был пустым, обновляем tail
        if not self.tail:
            self.tail = new_node

        self._size += 1

    def insert(self, index, data):
        """Вставляет элемент по~индексу - O(n)"""
        if index < 0 or index > self._size:
            raise IndexError("Index out of range")

        if index == 0:
            self.prepend(data)
            return

        if index == self._size:
            self.append(data)
            return

        new_node = Node(data)
        current = self.head
        for _ in range(index - 1):
            current = current.next

        new_node.next = current.next
        current.next = new_node
        self._size += 1

    def delete(self, data):
        """Удаляет первый найденный элемент - O(n)"""
        if not self.head:
            raise ValueError("List is empty")

        # Удаляем первый элемент
        if self.head.data == data:
            self.head = self.head.next

            # Если список стал пустым, обновляем tail
            if not self.head:
                self.tail = None

            self._size -= 1
            return

        # Ищем элемент для удаления
        current = self.head
        while current.next:
            if current.next.data == data:
                # Если удаляем последний элемент, обновляем tail
                if current.next == self.tail:
                    self.tail = current

                current.next = current.next.next
                self._size -= 1
                return

            current = current.next

        raise ValueError(f"Element {data} not found")

    def find(self, data):
        """Находит элемент в списке - O(n)"""
        current = self.head
        index = 0
        while current:
            if current.data == data:
                return index
            current = current.next
            index += 1
        return -1

    def is_empty(self):
        """Проверяет, пуст ли список - O(1)"""
        return self.head is None

    def size(self):
        """Возвращает размер списка - O(1)"""
        return self._size

    def get_first(self):
        """Возвращает первый элемент - O(1)"""
        if not self.head:
            raise ValueError("List is empty")
        return self.head.data

    def get_last(self):
        """Возвращает последний элемент - O(1)"""
        if not self.tail:
            raise ValueError("List is empty")
        return self.tail.data

    def __str__(self):
        result = []
        current = self.head
        while current:
            result.append(str(current.data))
            current = current.next
        return "  ".join(result) + "  None"

# Пример использования
sll = SinglyLinkedList()

sll.append(1)
sll.append(2)
sll.prepend(0)
print(f"Список: {sll}")  # 0  1  2  None
print(f"Первый элемент: {sll.get_first()}")  # 0
print(f"Последний элемент: {sll.get_last()}")  # 2

sll.insert(2, 5)
print(f"После вставки: {sll}")  # 0  1  5  2  None

sll.delete(1)
print(f"После удаления: {sll}")  # 0  5  2  None
```

```asd-code
{"id": "singly-linked-list", "title": "Односвязный список SinglyLinkedList с указателем tail", "code": "class Node:\n    def __init__(self, data):\n        self.data = data\n        self.next = None\n\n\nclass SinglyLinkedList:\n    def __init__(self):\n        self.head = None  # Указатель на первый элемент\n        self.tail = None  # Указатель на последний элемент\n        self._size = 0\n\n    def append(self, data):\n        \"\"\"Добавляет элемент в конец списка - O(1)\"\"\"\n        new_node = Node(data)\n\n        if not self.head:\n            self.head = self.tail = new_node\n        else:\n            self.tail.next = new_node\n            self.tail = new_node\n\n        self._size += 1\n\n    def prepend(self, data):\n        \"\"\"Добавляет элемент в начало списка - O(1)\"\"\"\n        new_node = Node(data)\n        new_node.next = self.head\n        self.head = new_node\n\n        # Если список был пустым, обновляем tail\n        if not self.tail:\n            self.tail = new_node\n\n        self._size += 1\n\n    def insert(self, index, data):\n        \"\"\"Вставляет элемент по индексу - O(n)\"\"\"\n        if index < 0 or index > self._size:\n            raise IndexError(\"Index out of range\")\n\n        if index == 0:\n            self.prepend(data)\n            return\n\n        if index == self._size:\n            self.append(data)\n            return\n\n        new_node = Node(data)\n        current = self.head\n        for _ in range(index - 1):\n            current = current.next\n\n        new_node.next = current.next\n        current.next = new_node\n        self._size += 1\n\n    def delete(self, data):\n        \"\"\"Удаляет первый найденный элемент - O(n)\"\"\"\n        if not self.head:\n            raise ValueError(\"List is empty\")\n\n        # Удаляем первый элемент\n        if self.head.data == data:\n            self.head = self.head.next\n\n            # Если список стал пустым, обновляем tail\n            if not self.head:\n                self.tail = None\n\n            self._size -= 1\n            return\n\n        # Ищем элемент для удаления\n        current = self.head\n        while current.next:\n            if current.next.data == data:\n                # Если удаляем последний элемент, обновляем tail\n                if current.next == self.tail:\n                    self.tail = current\n\n                current.next = current.next.next\n                self._size -= 1\n                return\n\n            current = current.next\n\n        raise ValueError(f\"Element {data} not found\")\n\n    def find(self, data):\n        \"\"\"Находит элемент в списке - O(n)\"\"\"\n        current = self.head\n        index = 0\n        while current:\n            if current.data == data:\n                return index\n            current = current.next\n            index += 1\n        return -1\n\n    def is_empty(self):\n        \"\"\"Проверяет, пуст ли список - O(1)\"\"\"\n        return self.head is None\n\n    def size(self):\n        \"\"\"Возвращает размер списка - O(1)\"\"\"\n        return self._size\n\n    def get_first(self):\n        \"\"\"Возвращает первый элемент - O(1)\"\"\"\n        if not self.head:\n            raise ValueError(\"List is empty\")\n        return self.head.data\n\n    def get_last(self):\n        \"\"\"Возвращает последний элемент - O(1)\"\"\"\n        if not self.tail:\n            raise ValueError(\"List is empty\")\n        return self.tail.data\n\n    def __str__(self):\n        result = []\n        current = self.head\n        while current:\n            result.append(str(current.data))\n            current = current.next\n        return \" -> \".join(result) + \" -> None\"\n\n\n# Пример использования\nsll = SinglyLinkedList()\n\nsll.append(1)\nsll.append(2)\nsll.prepend(0)\nprint(f\"Список: {sll}\")\nprint(f\"Первый элемент: {sll.get_first()}\")\nprint(f\"Последний элемент: {sll.get_last()}\")\n\nsll.insert(2, 5)\nprint(f\"После вставки: {sll}\")\n\nsll.delete(1)\nprint(f\"После удаления: {sll}\")", "expected_output": "Список: 0 -> 1 -> 2 -> None\nПервый элемент: 0\nПоследний элемент: 2\nПосле вставки: 0 -> 1 -> 5 -> 2 -> None\nПосле удаления: 0 -> 5 -> 2 -> None\n"}
```

### 4.4. Сравнение с другими структурами данных

| Операция | Односвязный список | Массив | Python list |
| --- | --- | --- | --- |
| Доступ по индексу | $O(n)$ | $O(1)$ | $O(1)$ |
| Вставка в начало | $O(1)$ | $O(n)$ | $O(n)$ |
| Вставка в конец | $O(1)$ | $O(1)$* | $O(1)$* |
| Удаление из начала | $O(1)$ | $O(n)$ | $O(n)$ |
| Поиск элемента | $O(n)$ | $O(n)$ | $O(n)$ |

*Амортизированно

### 4.5. Когда использовать односвязный список

**Преимущества:**

- эффективная вставка/удаление в начале — $O(1)$;
- эффективная вставка в конце — $O(1)$ с `tail`;
- динамический размер;
- простота реализации.

**Недостатки:**

- нет прямого доступа к элементам по индексу,
- дополнительная память на указатели,
- плохая локальность данных,
- нельзя эффективно удалять с конца.

**Рекомендации:**

- для изучения структур данных;
- когда нужны частые вставки/удаления в начале.

*Source: w09.pdf, разд. 4, с. 17–21*

## 5. Двусвязный список (Doubly Linked List)

> [!definition] Определение
> **Двусвязный список** — это линейная структура данных, где каждый узел содержит данные и две ссылки: на следующий и на предыдущий узел. Это позволяет обходить список в обе стороны.

### 5.1. Основные операции

- **append(item)** — добавить элемент в конец списка.
- **prepend(item)** — добавить элемент в начало списка.
- **insert(index, item)** — вставить элемент по индексу.
- **delete(item)** — удалить элемент по значению.
- **find(item)** — найти элемент в списке.
- **reverse()** — обратить список.
- **is_empty()** — проверить, пуст ли список.
- **size()** — получить количество элементов.

### 5.2. Визуализация работы двусвязного списка

```text
Пустой список:
head -> None
tail -> None

append(1):
head -> [None|1|None] <- tail

append(2):
head -> [None|1|•] <--> [•|2|None] <- tail

prepend(0):
head -> [None|0|•] <--> [•|1|•] <--> [•|2|None] <- tail

delete(1):
head -> [None|0|•] <--> [•|2|None] <- tail

Где:
• — указатель на соседний узел;
<--> — двунаправленная связь;
-> — односторонняя связь.
```

### 5.3. Реализация на Python

```python
class DoublyNode:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

class DoublyLinkedList:
    def __init__(self):
        self.head = None
        self.tail = None
        self._size = 0

    def append(self, data):
        """Добавляет элемент в конец списка"""
        new_node = DoublyNode(data)

        if not self.head:
            self.head = self.tail = new_node
        else:
            self.tail.next = new_node
            new_node.prev = self.tail
            self.tail = new_node

        self._size += 1

    def prepend(self, data):
        """Добавляет элемент в начало списка"""
        new_node = DoublyNode(data)

        if not self.head:
            self.head = self.tail = new_node
        else:
            new_node.next = self.head
            self.head.prev = new_node
            self.head = new_node

        self._size += 1

    def delete(self, data):
        """Удаляет элемент по значению"""
        current = self.head

        while current:
            if current.data == data:
                # Удаляем узел
                if current.prev:
                    current.prev.next = current.next
                else:
                    self.head = current.next

                if current.next:
                    current.next.prev = current.prev
                else:
                    self.tail = current.prev

                self._size -= 1
                return

            current = current.next

        raise ValueError(f"Element {data} not found")

    def remove_node(self, node):
        if node.prev:
            node.prev.next = node.next
        else:
            self.head = node.next

        if node.next:
            node.next.prev = node.prev
        else:
            self.tail = node.prev

        self._size -= 1

    def find(self, data):
        """Находит элемент в списке"""
        current = self.head
        index = 0

        while current:
            if current.data == data:
                return index
            current = current.next
            index += 1

        return -1

    def reverse(self):
        """Обращает список"""
        current = self.head

        while current:
            # Меняем местами next и prev
            current.next, current.prev = current.prev, current.next
            current = current.prev  # Теперь prev указывает на~следующий

        # Меняем местами head и tail
        self.head, self.tail = self.tail, self.head

    def is_empty(self):
        return self.head is None

    def size(self):
        return self._size

    def __str__(self):
        result = []
        current = self.head
        while current:
            result.append(str(current.data))
            current = current.next
        return "   ".join(result)

# Пример использования
dll = DoublyLinkedList()

dll.append(1)
dll.append(2)
dll.prepend(0)
print(f"Список: {dll}")           # 0 <-> 1 <-> 2

dll.delete(1)
print(f"После удаления: {dll}")   # 0 <-> 2

dll.reverse()
print(f"После обращения: {dll}")  # 2 <-> 0
```

```asd-code
{"id": "doubly-linked-list", "title": "Двусвязный список DoublyLinkedList с методами delete, remove_node и reverse", "code": "class DoublyNode:\n    def __init__(self, data):\n        self.data = data\n        self.next = None\n        self.prev = None\n\n\nclass DoublyLinkedList:\n    def __init__(self):\n        self.head = None\n        self.tail = None\n        self._size = 0\n\n    def append(self, data):\n        \"\"\"Добавляет элемент в конец списка\"\"\"\n        new_node = DoublyNode(data)\n\n        if not self.head:\n            self.head = self.tail = new_node\n        else:\n            self.tail.next = new_node\n            new_node.prev = self.tail\n            self.tail = new_node\n\n        self._size += 1\n\n    def prepend(self, data):\n        \"\"\"Добавляет элемент в начало списка\"\"\"\n        new_node = DoublyNode(data)\n\n        if not self.head:\n            self.head = self.tail = new_node\n        else:\n            new_node.next = self.head\n            self.head.prev = new_node\n            self.head = new_node\n\n        self._size += 1\n\n    def delete(self, data):\n        \"\"\"Удаляет элемент по значению\"\"\"\n        current = self.head\n\n        while current:\n            if current.data == data:\n                # Удаляем узел\n                if current.prev:\n                    current.prev.next = current.next\n                else:\n                    self.head = current.next\n\n                if current.next:\n                    current.next.prev = current.prev\n                else:\n                    self.tail = current.prev\n\n                self._size -= 1\n                return\n\n            current = current.next\n\n        raise ValueError(f\"Element {data} not found\")\n\n    def remove_node(self, node):\n        if node.prev:\n            node.prev.next = node.next\n        else:\n            self.head = node.next\n\n        if node.next:\n            node.next.prev = node.prev\n        else:\n            self.tail = node.prev\n\n        self._size -= 1\n\n    def find(self, data):\n        \"\"\"Находит элемент в списке\"\"\"\n        current = self.head\n        index = 0\n\n        while current:\n            if current.data == data:\n                return index\n            current = current.next\n            index += 1\n\n        return -1\n\n    def reverse(self):\n        \"\"\"Обращает список\"\"\"\n        current = self.head\n\n        while current:\n            # Меняем местами next и prev\n            current.next, current.prev = current.prev, current.next\n            current = current.prev  # Теперь prev указывает на следующий\n\n        # Меняем местами head и tail\n        self.head, self.tail = self.tail, self.head\n\n    def is_empty(self):\n        return self.head is None\n\n    def size(self):\n        return self._size\n\n    def __str__(self):\n        result = []\n        current = self.head\n        while current:\n            result.append(str(current.data))\n            current = current.next\n        return \" <-> \".join(result)\n\n\n# Пример использования\ndll = DoublyLinkedList()\n\ndll.append(1)\ndll.append(2)\ndll.prepend(0)\nprint(f\"Список: {dll}\")\n\ndll.delete(1)\nprint(f\"После удаления: {dll}\")\n\ndll.reverse()\nprint(f\"После обращения: {dll}\")", "expected_output": "Список: 0 <-> 1 <-> 2\nПосле удаления: 0 <-> 2\nПосле обращения: 2 <-> 0\n"}
```

### 5.4. Сравнение с односвязным списком

| Операция | Односвязный | Двусвязный |
| --- | --- | --- |
| Вставка в начало | $O(1)$ | $O(1)$ |
| Вставка в конец | $O(1)$ | $O(1)$ |
| Удаление из начала | $O(1)$ | $O(1)$ |
| Удаление из конца | $O(n)$ | $O(1)$ |
| Удаление по ссылке | $O(n)$ | $O(1)$ |
| Обход назад | Невозможен | $O(n)$ |

### 5.5. Когда использовать двусвязный список

**Преимущества:**

- эффективные операции с обеих сторон;
- можно обходить в обе стороны;
- легко удалять узел, имея на него ссылку;
- подходит для реализации дека.

**Недостатки:**

- больше памяти на указатели,
- сложнее в реализации,
- нужно следить за двумя указателями.

*Source: w09.pdf, разд. 5, с. 22–25*

## 6. Циклический список (Circular Linked List)

> [!definition] Определение
> **Циклический список** — это вариант связного списка, где последний узел указывает на первый, образуя кольцо. Может быть как односвязным, так и двусвязным.

### 6.1. Основные операции

- **append(item)** — добавить элемент в список.
- **prepend(item)** — добавить элемент в начало.
- **delete(item)** — удалить элемент.
- **find(item)** — найти элемент.
- **traverse()** — обойти список.
- **is_empty()** — проверить, пуст ли список.
- **size()** — получить количество элементов.

### 6.2. Визуализация циклического списка

```text
Циклический односвязный список

     ___________________________________
                                        |
  [1|next]  [2|next]  [3|next]  [4|next]

   head                             tail

Обход: 1  2  3  4  1  2  3  4  ...
```

### 6.3. Реализация на Python

```python
class CircularNode:
    """Узел циклического связанного списка"""
    def __init__(self, data):
        self.data = data
        self.next = None

    def __str__(self):
        return str(self.data)


class OptimizedCircularLinkedList:
    """Оптимизированная версия циклического списка с tail-указателем"""
    def __init__(self):
        self.tail = None  # Указывает на~последний элемент
        self._size = 0

    @property
    def head(self):
        """Голова списка через tail"""
        return self.tail.next if self.tail else None

    def is_empty(self):
        return self.tail is None

    def size(self):
        return self._size

    def append(self, data):
        """O(1) добавление в конец"""
        new_node = CircularNode(data)

        if not self.tail:
            self.tail = new_node
            new_node.next = new_node
        else:
            new_node.next = self.tail.next  # На head
            self.tail.next = new_node       # Связываем
            self.tail = new_node            # Обновляем tail

        self._size += 1

    def prepend(self, data):
        """O(1) добавление в~начало"""
        new_node = CircularNode(data)

        if not self.tail:
            self.tail = new_node
            new_node.next = new_node
        else:
            new_node.next = self.tail.next  # На старый head
            self.tail.next = new_node       # Новый head

        self._size += 1

    def delete_head(self):
        """O(1) удаление головы"""
        if not self.tail:
            raise ValueError("Список пуст")

        if self.tail.next == self.tail:  # Единственный элемент
            self.tail = None
        else:
            self.tail.next = self.tail.next.next

        self._size -= 1

    def delete(self, data):
        """Удаление по значению"""
        if not self.tail:
            raise ValueError("Список пуст")

        # Единственный элемент
        if self.tail.next == self.tail:
            if self.tail.data == data:
                self.tail = None
                self._size -= 1
                return
            else:
                raise ValueError(f"Элемент {data} не найден")

        # Удаление головы
        if self.tail.next.data == data:
            self.delete_head()
            return

        # Поиск в остальной части
        current = self.tail.next  # Начинаем с головы
        while current.next != self.tail.next:  # До возврата к голове
            if current.next.data == data:
                # Особый случай: удаляем хвост
                if current.next == self.tail:
                    self.tail = current

                current.next = current.next.next
                self._size -= 1
                return
            current = current.next

        raise ValueError(f"Элемент {data} не найден")

    def find(self, data):
        """Поиск элемента"""
        if not self.tail:
            return False

        current = self.head
        while True:
            if current.data == data:
                return True
            current = current.next
            if current == self.head:
                break

        return False

    def traverse(self, count=None):
        """Безопасный обход"""
        if not self.tail:
            return []

        result = []
        current = self.head
        iterations = 0
        max_iterations = count if count else self._size

        while iterations < max_iterations:
            result.append(current.data)
            current = current.next
            iterations += 1

            if current == self.head and count is None:
                break

        return result

    def display(self):
        """Вывод списка"""
        if not self.tail:
            print("Список пуст")
            return

        elements = self.traverse()
        print(" -> ".join(map(str, elements)) + " -> [циклически в~начало]")
        print(f"Голова: {self.head.data}, Хвост: {self.tail.data}")

    def __str__(self):
        if self.is_empty():
            return "[]"
        return "[" + " -> ".join(map(str, self.traverse())) + " -> циклически]"

    def __len__(self):
        return self._size


# Демонстрация работы
if __name__ == "__main__":
    cll = OptimizedCircularLinkedList()

    # Добавление элементов
    cll.append(1)
    cll.append(2)
    cll.append(3)
    print(f"После добавления 1,2,3: {cll}")
    # Вывод. После добавления 1,2,3: [1 -> 2 -> 3 -> циклически]

    # Добавление в~начало
    cll.prepend(0)
    print(f"После добавления 0 в начало: {cll}")
    # Вывод. После добавления 0 в начало: [0 -> 1 -> 2 -> 3 -> циклически]

    # Размер списка
    print(f"Размер списка: {len(cll)}")
    # Вывод. Размер списка: 4

    # Поиск элементов
    print(f"Найден элемент 2: {cll.find(2)}")
    # Вывод. Найден элемент 2: True

    print(f"Найден элемент 5: {cll.find(5)}")
    # Вывод. Найден элемент 5: False

    # Обход с повторениями
    print(f"Обход 6 элементов: {cll.traverse(6)}")
    # Вывод. Обход 6 элементов: [0, 1, 2, 3, 0, 1]

    # Удаление головы
    cll.delete_head()
    print(f"После удаления головы: {cll}")
    # Вывод. После удаления головы: [1 -> 2 -> 3 -> циклически]

    # Удаление по значению
    cll.delete(2)
    print(f"После удаления элемента 2: {cll}")
    # Вывод. После удаления элемента 2: [1 -> 3 -> циклически]

    # Детальный вывод
    cll.display()
    # Вывод. 1 -> 3 -> [циклически в начало]
    # Вывод. Голова: 1, Хвост: 3
```

```asd-code
{"id": "circular-linked-list", "title": "Оптимизированный циклический список с tail-указателем", "code": "class CircularNode:\n    \"\"\"Узел циклического связанного списка\"\"\"\n    def __init__(self, data):\n        self.data = data\n        self.next = None\n\n    def __str__(self):\n        return str(self.data)\n\n\nclass OptimizedCircularLinkedList:\n    \"\"\"Оптимизированная версия циклического списка с tail-указателем\"\"\"\n    def __init__(self):\n        self.tail = None  # Указывает на последний элемент\n        self._size = 0\n\n    @property\n    def head(self):\n        \"\"\"Голова списка через tail\"\"\"\n        return self.tail.next if self.tail else None\n\n    def is_empty(self):\n        return self.tail is None\n\n    def size(self):\n        return self._size\n\n    def append(self, data):\n        \"\"\"O(1) добавление в конец\"\"\"\n        new_node = CircularNode(data)\n\n        if not self.tail:\n            self.tail = new_node\n            new_node.next = new_node\n        else:\n            new_node.next = self.tail.next  # На head\n            self.tail.next = new_node       # Связываем\n            self.tail = new_node            # Обновляем tail\n\n        self._size += 1\n\n    def prepend(self, data):\n        \"\"\"O(1) добавление в начало\"\"\"\n        new_node = CircularNode(data)\n\n        if not self.tail:\n            self.tail = new_node\n            new_node.next = new_node\n        else:\n            new_node.next = self.tail.next  # На старый head\n            self.tail.next = new_node       # Новый head\n\n        self._size += 1\n\n    def delete_head(self):\n        \"\"\"O(1) удаление головы\"\"\"\n        if not self.tail:\n            raise ValueError(\"Список пуст\")\n\n        if self.tail.next == self.tail:  # Единственный элемент\n            self.tail = None\n        else:\n            self.tail.next = self.tail.next.next\n\n        self._size -= 1\n\n    def delete(self, data):\n        \"\"\"Удаление по значению\"\"\"\n        if not self.tail:\n            raise ValueError(\"Список пуст\")\n\n        # Единственный элемент\n        if self.tail.next == self.tail:\n            if self.tail.data == data:\n                self.tail = None\n                self._size -= 1\n                return\n            else:\n                raise ValueError(f\"Элемент {data} не найден\")\n\n        # Удаление головы\n        if self.tail.next.data == data:\n            self.delete_head()\n            return\n\n        # Поиск в остальной части\n        current = self.tail.next  # Начинаем с головы\n        while current.next != self.tail.next:  # До возврата к голове\n            if current.next.data == data:\n                # Особый случай: удаляем хвост\n                if current.next == self.tail:\n                    self.tail = current\n\n                current.next = current.next.next\n                self._size -= 1\n                return\n            current = current.next\n\n        raise ValueError(f\"Элемент {data} не найден\")\n\n    def find(self, data):\n        \"\"\"Поиск элемента\"\"\"\n        if not self.tail:\n            return False\n\n        current = self.head\n        while True:\n            if current.data == data:\n                return True\n            current = current.next\n            if current == self.head:\n                break\n\n        return False\n\n    def traverse(self, count=None):\n        \"\"\"Безопасный обход\"\"\"\n        if not self.tail:\n            return []\n\n        result = []\n        current = self.head\n        iterations = 0\n        max_iterations = count if count else self._size\n\n        while iterations < max_iterations:\n            result.append(current.data)\n            current = current.next\n            iterations += 1\n\n            if current == self.head and count is None:\n                break\n\n        return result\n\n    def display(self):\n        \"\"\"Вывод списка\"\"\"\n        if not self.tail:\n            print(\"Список пуст\")\n            return\n\n        elements = self.traverse()\n        print(\" -> \".join(map(str, elements)) + \" -> [циклически в начало]\")\n        print(f\"Голова: {self.head.data}, Хвост: {self.tail.data}\")\n\n    def __str__(self):\n        if self.is_empty():\n            return \"[]\"\n        return \"[\" + \" -> \".join(map(str, self.traverse())) + \" -> циклически]\"\n\n    def __len__(self):\n        return self._size\n\n\n# Демонстрация работы\nif __name__ == \"__main__\":\n    cll = OptimizedCircularLinkedList()\n\n    # Добавление элементов\n    cll.append(1)\n    cll.append(2)\n    cll.append(3)\n    print(f\"После добавления 1,2,3: {cll}\")\n\n    # Добавление в начало\n    cll.prepend(0)\n    print(f\"После добавления 0 в начало: {cll}\")\n\n    # Размер списка\n    print(f\"Размер списка: {len(cll)}\")\n\n    # Поиск элементов\n    print(f\"Найден элемент 2: {cll.find(2)}\")\n    print(f\"Найден элемент 5: {cll.find(5)}\")\n\n    # Обход с повторениями\n    print(f\"Обход 6 элементов: {cll.traverse(6)}\")\n\n    # Удаление головы\n    cll.delete_head()\n    print(f\"После удаления головы: {cll}\")\n\n    # Удаление по значению\n    cll.delete(2)\n    print(f\"После удаления элемента 2: {cll}\")\n\n    # Детальный вывод\n    cll.display()", "expected_output": "После добавления 1,2,3: [1 -> 2 -> 3 -> циклически]\nПосле добавления 0 в начало: [0 -> 1 -> 2 -> 3 -> циклически]\nРазмер списка: 4\nНайден элемент 2: True\nНайден элемент 5: False\nОбход 6 элементов: [0, 1, 2, 3, 0, 1]\nПосле удаления головы: [1 -> 2 -> 3 -> циклически]\nПосле удаления элемента 2: [1 -> 3 -> циклически]\n1 -> 3 -> [циклически в начало]\nГолова: 1, Хвост: 3\n"}
```

| Тип списка | Вставка в начало | Вставка в конец | Удаление начала |
| --- | --- | --- | --- |
| Односвязный | $O(1)$ | $O(1)$* | $O(1)$ |
| Двусвязный | $O(1)$ | $O(1)$ | $O(1)$ |
| Циклический | $O(n)$ | $O(n)$ | $O(n)$ |
| Циклический + `tail` | $O(1)$ | $O(1)$ | $O(1)$ |

*Таблица 1. Сравнение типов связанных списков*

*при наличии `tail`-указателя

**Вывод:** циклический список с `tail` оптимален по производительности и памяти.

### 6.4. Применения циклических списков

1. **Карусель/слайдер** в пользовательских интерфейсах
2. **Round-robin-планирование** в операционных системах
3. **Кольцевой буфер** для потоковой обработки данных
4. **Игры** — очерёдность ходов игроков
5. **Музыкальные плейлисты** с повтором

### 6.5. Пример: игра <<Передай предмет>>

```python
class Game:
    def _init_(self, players):
        self.players = OptimizedCircularLinkedList()
        for player in players:
            self.players.append(player)
        self.current_player = self.players.head

    def pass_item(self, steps):
        """Передаем предмет на указанное количество шагов"""
        for _ in range(steps):
            self.current_player = self.current_player.next
        return self.current_player.data

    def eliminate_player(self):
        """Исключаем текущего игрока"""
        eliminated = self.current_player.data
        self.players.delete(eliminated)
        # Обновляем current\_player
        if self.players.head:
            self.current_player = self.players.head
        return eliminated

# Пример игры
game = Game(["Алиса", "Боб", "Виктор", "Дарья"])
print("Начинаем игру!")

step = 3
while game.players.size() > 1:
    player = game.pass_item(step)
    eliminated = game.eliminate_player()
    print(f"Предмет у {player}, исключен: {eliminated}")

print(f"Победитель: {game.players.head.data}")
```

### 6.6. Итоговые рекомендации

В Python связные списки — это учебный материал, а не практический инструмент. Встроенных связных списков НЕТ. Либо можно воспользоваться внешней библиотекой `llist`.

1. **Односвязный список** — для изучения.
2. **Двусвязный список** — когда нужен доступ с обеих сторон.
3. **Циклический список** — для циклических алгоритмов.

**Золотое правило:** используй встроенные структуры Python (`list`, `deque`) для продуктивной работы, а связные списки — для понимания принципов и специфических алгоритмов.

*Source: w09.pdf, разд. 6, с. 26–31*

## 7. Стек (Stack)

> [!definition] Определение
> **Стек** — это АТД, работающий по принципу LIFO (Last In, First Out — последний пришёл, первый ушёл). Можно представить стек как стопку книг: новую книгу можно положить только сверху, и взять можно также только верхнюю книгу.

### 7.1. Основные операции

- **push(item)** — добавить элемент на вершину стека.
- **pop()** — удалить и вернуть элемент с вершины стека.
- **peek()/top()** — получить элемент с вершины без удаления.
- **is_empty()** — проверить, пуст ли стек.
- **size()** — получить количество элементов.

*Примечание: peek и top — это просто разные названия одной операции. Выбери один термин и используй его последовательно в рамках проекта. В Python-сообществе чаще используется peek().*

### 7.2. Визуализация работы стека

```text
push(1)    push(2)    push(3)    pop() 3    pop() 2   pop() 1

   1          2          3          2          1
              1          2          1
                         1
```

### 7.3. Реализация на Python на основе фиксированного массива

Для понимания принципов работы стека полезно рассмотреть реализацию на основе массива фиксированного размера.

```python
class FixedStack:
    def __init__(self, capacity):
        self.capacity = capacity
        # Создаем массив фиксированного размера
        self.items = [None] * capacity
        # Индекс верхнего элемента
        self.top_index = -1

    def push(self, item):
        """Добавляет элемент на вершину стека"""
        if self.is_full():
            raise OverflowError("Stack overflow")

        self.top_index += 1
        self.items[self.top_index] = item

    def pop(self):
        """Удаляет и возвращает элемент с вершины стека"""
        if self.is_empty():
            raise IndexError("pop from empty stack")

        item = self.items[self.top_index]
        self.items[self.top_index] = None  # Очищаем ссылку
        self.top_index -= 1
        return item

    def peek(self):
        """Возвращает элемент с вершины без удаления"""
        if self.is_empty():
            raise IndexError("peek from empty stack")
        return self.items[self.top_index]

    def is_empty(self):
        """Проверяет, пуст ли стек"""
        return self.top_index == -1

    def is_full(self):
        """Проверяет, заполнен ли стек"""
        return self.top_index == self.capacity - 1

    def size(self):
        """Возвращает количество элементов в стеке"""
        return self.top_index + 1

    def __str__(self):
        if self.is_empty():
            return "Stack([])"
        return f"Stack({self.items[:self.top_index + 1]})"

# Пример использования

fixed_stack = FixedStack(5)  # Стек максимум на 5 элементов

for i in range(3):
    fixed_stack.push(i)
print(f"Добавили {i}, размер: {fixed_stack.size()}")
# Добавили 2, размер: 3

print(f"Стек: {fixed_stack}") # Стек: Stack([0, 1, 2])
print(f"Верхний элемент: {fixed_stack.peek()}") # 2

while not fixed_stack.is_empty():
    item = fixed_stack.pop()
print(f"Извлекли {item}, размер: {fixed_stack.size()}")
# Извлекли 0, размер: 0
```

```asd-code
{"id": "fixed-stack", "title": "Стек на массиве фиксированного размера (FixedStack)", "code": "class FixedStack:\n    def __init__(self, capacity):\n        self.capacity = capacity\n        # Создаем массив фиксированного размера\n        self.items = [None] * capacity\n        # Индекс верхнего элемента\n        self.top_index = -1\n\n    def push(self, item):\n        \"\"\"Добавляет элемент на вершину стека\"\"\"\n        if self.is_full():\n            raise OverflowError(\"Stack overflow\")\n\n        self.top_index += 1\n        self.items[self.top_index] = item\n\n    def pop(self):\n        \"\"\"Удаляет и возвращает элемент с вершины стека\"\"\"\n        if self.is_empty():\n            raise IndexError(\"pop from empty stack\")\n\n        item = self.items[self.top_index]\n        self.items[self.top_index] = None  # Очищаем ссылку\n        self.top_index -= 1\n        return item\n\n    def peek(self):\n        \"\"\"Возвращает элемент с вершины без удаления\"\"\"\n        if self.is_empty():\n            raise IndexError(\"peek from empty stack\")\n        return self.items[self.top_index]\n\n    def is_empty(self):\n        \"\"\"Проверяет, пуст ли стек\"\"\"\n        return self.top_index == -1\n\n    def is_full(self):\n        \"\"\"Проверяет, заполнен ли стек\"\"\"\n        return self.top_index == self.capacity - 1\n\n    def size(self):\n        \"\"\"Возвращает количество элементов в стеке\"\"\"\n        return self.top_index + 1\n\n    def __str__(self):\n        if self.is_empty():\n            return \"Stack([])\"\n        return f\"Stack({self.items[:self.top_index + 1]})\"\n\n\n# Пример использования\nfixed_stack = FixedStack(5)  # Стек максимум на 5 элементов\n\nfor i in range(3):\n    fixed_stack.push(i)\nprint(f\"Добавили {i}, размер: {fixed_stack.size()}\")\n\nprint(f\"Стек: {fixed_stack}\")\nprint(f\"Верхний элемент: {fixed_stack.peek()}\")\n\nwhile not fixed_stack.is_empty():\n    item = fixed_stack.pop()\nprint(f\"Извлекли {item}, размер: {fixed_stack.size()}\")", "expected_output": "Добавили 2, размер: 3\nСтек: Stack([0, 1, 2])\nВерхний элемент: 2\nИзвлекли 0, размер: 0\n"}
```

### 7.4. Лучший вариант реализации стека

Для большинства практических задач **лучшим выбором** является использование встроенного `list`.

```python
# Создание стека
stack = []

# Основные операции
stack.append(item)      # push - O(1) амортизированно
item = stack.pop()      # pop - O(1)
top = stack[-1]         # peek - O(1)
size = len(stack)       # size - O(1)
stack.clear()           # clear - O(1)
```

```asd-widget
{"type": "algorithm-trace", "title": "Стек: последний пришёл, первый вышел", "summary": "Операции из § 7.2, с. 32. Вершина справа.", "steps": [{"label": "Пустой стек", "cells": ["∅"]}, {"label": "push(1)", "cells": [1], "active": [0]}, {"label": "push(2)", "cells": [1, 2], "active": [1]}, {"label": "push(3)", "cells": [1, 2, 3], "active": [2]}, {"label": "pop() → 3", "cells": [1, 2], "active": [1]}, {"label": "pop() → 2", "cells": [1], "active": [0]}, {"label": "pop() → 1", "cells": ["∅"]}]}
```

### 7.5. Сравнение подходов к реализации

| Реализация | push | pop | Память | Сложность реализации |
| --- | --- | --- | --- | --- |
| Массив (фиксированный) | $O(1)$ | $O(1)$ | Отличная | Средняя |
| Связный список | $O(1)$ | $O(1)$ | Удовлетворительная | Простая |
| `list` | $O(1)$* | $O(1)$ | Отличная | Очень простая |
| `collections.deque` | $O(1)$ | $O(1)$ | Хорошая | Простая |
| `queue.LifoQueue` | $O(1)$ | $O(1)$ | Хорошая | Простая** |

##### Пояснения к колонкам

**Память:**

- *отличная* — минимальные накладные расходы, компактное хранение;
- *хорошая* — умеренные накладные расходы (блочная структура, метаданные);
- *удовлетворительная* — значительные накладные расходы на указатели.

**Простота:**

- *очень простая* — встроенные методы, минимум кода;
- *простая* — понятная логика, готовые решения;
- *средняя* — требует управления индексами и размером.

*Амортизированно при увеличении размера **Потокобезопасная, но с накладными расходами на синхронизацию

#### 7.5.1. Когда использовать каждый подход?

`list` **— основной выбор:**

- максимальная производительность,
- простота использования,
- не требуется потокобезопасность.

```python
# Пример: вычисление постфиксной записи
def evaluate_postfix(expression):
    stack = []

    for token in expression.split():
        if token in ['+', '-', '*', '/']:
            b = stack.pop()
            a = stack.pop()
            result = eval(f"{a} {token} {b}")
            stack.append(result)
        else:
            stack.append(float(token))

    return stack[0]

# evaluate_postfix("3 4 + 2 *") -> 14.0
```

`collections.deque` **— альтернатива:**

- когда нужны операции с обеих сторон,
- гарантированное $O(1)$ без амортизации,
- большие объёмы данных.

```python
from collections import deque

stack = deque()
stack.append(item)    # push
item = stack.pop()    # pop
```

`queue.LifoQueue` **— для многопоточности:**

- многопоточные приложения,
- нужна потокобезопасность,
- блокирующие операции.

```python
import queue

stack = queue.LifoQueue()
stack.put(item)       # push (блокирующий)
item = stack.get()    # pop (блокирующий)
```

**Фиксированный массив — для** `embedded`**-систем:**

- ограниченная память,
- предсказуемое потребление ресурсов,
- критичная производительность.

#### 7.5.2. Производительность в реальных условиях

**Бенчмарк (**$1000000$ **операций)**

| Реализация | push (сек) | pop (сек) | Память (Мб) |
| --- | --- | --- | --- |
| Фиксированный массив | $0.04$ | $0.04$ | * $\approx8$ |
| `list` | $0.06$ | $0.05$ | $\approx24$ |
| `collections.deque` | $0.08$ | $0.08$ | $\approx26$ |
| Связный список | $0.15$ | $0.14$ | $\approx40$ |
| `queue.LifoQueue` | ** $0.25$ | ** $0.24$ | $\approx26$ |

* Фиксированная память для `capacity = 1 000 000` ** Накладные расходы на синхронизацию

#### 7.5.3. Итоговые рекомендации

1. **По умолчанию** $\to$ `list`.
2. **Многопоточность** $\to$ `queue.LifoQueue`.
3. **Embedded-системы** $\to$ фиксированный массив.
4. **Специфические требования** $\to$ `collections.deque`.
5. **Для обучения** $\to$ связный список.

**Золотое правило:** используй `list` до тех пор, пока не появятся специфические требования к потокобезопасности или памяти.

### 7.6. Применение стека

1. **Вычисление арифметических выражений**
   - Преобразование инфиксной записи в постфиксную
   - Вычисление значения постфиксных выражений
2. **Проверка сбалансированности скобок**
3. **Рекурсивные вызовы функций**
4. **Обход деревьев и графов в глубину (DFS)**
5. **Операции отмены (Undo) в редакторах**

### 7.7. Пример: Проверка сбалансированности скобок

```python
def is_balanced_parentheses(expression):
    """
    Проверяет, сбалансированы ли скобки в выражении
    Поддерживает: (), [], {}
    """
    stack = []
    opening = {'(', '[', '{'}
    closing = {')', ']', '}'}
    pairs = {'(': ')', '[': ']', '{': '}'}

    for char in expression:
        if char in opening:
            stack.append(char)
        elif char in closing:
            if not stack:
                return False  # Закрывающая скобка без открывающей

            last_opening = stack.pop()
            if pairs[last_opening] != char:
                return False  # Неправильная пара скобок

    return len(stack) == 0  # Все скобки должны быть закрыты

print(is_balanced_parentheses("()"))           # True
print(is_balanced_parentheses("()[]{}"))       # True
print(is_balanced_parentheses("([{}])"))       # True
print(is_balanced_parentheses("([)]"))         # False
print(is_balanced_parentheses("((())"))        # False
```

```asd-code
{"id": "stack-balanced-parentheses", "title": "Проверка сбалансированности скобок с помощью стека", "code": "def is_balanced_parentheses(expression):\n    \"\"\"\n    Проверяет, сбалансированы ли скобки в выражении\n    Поддерживает: (), [], {}\n    \"\"\"\n    stack = []\n    opening = {'(', '[', '{'}\n    closing = {')', ']', '}'}\n    pairs = {'(': ')', '[': ']', '{': '}'}\n\n    for char in expression:\n        if char in opening:\n            stack.append(char)\n        elif char in closing:\n            if not stack:\n                return False  # Закрывающая скобка без открывающей\n\n            last_opening = stack.pop()\n            if pairs[last_opening] != char:\n                return False  # Неправильная пара скобок\n\n    return len(stack) == 0  # Все скобки должны быть закрыты\n\n\nprint(is_balanced_parentheses(\"()\"))       # True\nprint(is_balanced_parentheses(\"()[]{}\"))   # True\nprint(is_balanced_parentheses(\"([{}])\"))   # True\nprint(is_balanced_parentheses(\"([)]\"))     # False\nprint(is_balanced_parentheses(\"((())\"))    # False", "expected_output": "True\nTrue\nTrue\nFalse\nFalse\n"}
```

*Source: w09.pdf, разд. 7, с. 32–37*

## 8. Очередь (Queue)

> [!definition] Определение
> **Очередь** — это линейная структура данных, работающая по принципу FIFO (First In, First Out — первый пришёл, первый ушёл). Аналогия: обычная очередь в магазине — кто первый встал, того первого и обслуживают.

### 8.1. Основные операции

- **enqueue(item)** — добавить элемент в конец очереди.
- **dequeue()** — удалить и вернуть элемент из начала очереди.
- **front()** — получить первый элемент без удаления.
- **rear()** — получить последний элемент без удаления.
- **isEmpty()** — проверить, пуста ли очередь.
- **size()** — получить количество элементов.

### 8.2. Визуализация работы очереди

```text
Пустая очередь: [].

enqueue(A): [A].

         front/rear

enqueue(B): [A, B].

          front rear

enqueue(C): [A, B, C].

           front  rear

dequeue() A: [B, C].

             front rear

dequeue() B: [C].

            front/rear
```

```asd-widget
{"type": "algorithm-trace", "title": "Очередь: первый пришёл, первый вышел", "summary": "Операции из § 8.2, с. 38. Голова слева, хвост справа.", "steps": [{"label": "Пустая очередь", "cells": ["∅"]}, {"label": "enqueue(A)", "cells": ["A"], "active": [0]}, {"label": "enqueue(B)", "cells": ["A", "B"], "active": [1]}, {"label": "enqueue(C)", "cells": ["A", "B", "C"], "active": [2]}, {"label": "dequeue() → A", "cells": ["B", "C"], "active": [0]}, {"label": "dequeue() → B", "cells": ["C"], "active": [0]}]}
```

### 8.3. Наивная реализация очереди на Python на основе списка

```python
class SimpleQueue:
    def __init__(self):
        self.items = []

    def enqueue(self, item):
        """Добавляет элемент в конец очереди"""
        self.items.append(item)

    def dequeue(self):
        """Удаляет и возвращает элемент из начала очереди"""
        if self.is_empty():
            raise IndexError("dequeue from empty queue")
        return self.items.pop(0)  # Неэффективно: O(n)

    def front(self):
        """Возвращает первый элемент без удаления"""
        if self.is_empty():
            raise IndexError("front from empty queue")
        return self.items[0]

    def rear(self):
        """Возвращает последний элемент без удаления"""
        if self.is_empty():
            raise IndexError("rear from empty queue")
        return self.items[-1]

    def is_empty(self):
        """Проверяет, пуста ли очередь"""
        return len(self.items) == 0

    def size(self):
        """Возвращает количество элементов в очереди"""
        return len(self.items)

    def __str__(self):
        return f"Queue({self.items})"

# Пример использования
simple_queue = SimpleQueue()
simple_queue.enqueue(1)
simple_queue.enqueue(2)
simple_queue.enqueue(3)

print(f"Очередь: {simple_queue}")                   # Queue([1, 2, 3])
print(f"Первый элемент: {simple_queue.front()}")    # 1
print(f"Последний элемент: {simple_queue.rear()}")  # 3
print(f"Извлекаем: {simple_queue.dequeue()}")       # 1
print(f"Очередь после извлечения: {simple_queue}")  # Queue([2, 3])
```

### 8.4. Лучший вариант реализации очереди

#### 8.4.1. Рекомендация: `collections.deque`

Для большинства практических задач **лучшим выбором** является использование встроенного `collections.deque`.

```python
from collections import deque

# Создание очереди
queue = deque()

# Основные операции
queue.append(item)      # enqueue — O(1)
item = queue.popleft()  # dequeue — O(1)
front = queue[0]        # peek_front — O(1)
rear = queue[-1]        # peek_rear — O(1)
size = len(queue)       # size — O(1)
queue.clear()           # clear — O(n)
```

```asd-code
{"id": "queue-code", "title": "Последовательность операций с очередью", "code": "from collections import deque\n\nqueue = deque()\nqueue.append(\"A\")\nqueue.append(\"B\")\nqueue.append(\"C\")\nprint(queue.popleft())\nprint(queue.popleft())\nprint(list(queue))\n", "expected_output": "A\nB\n['C']\n"}
```

#### 8.4.2. Сравнение подходов к реализации

| Реализация | enqueue | dequeue | Память | Сложность реализации |
| --- | --- | --- | --- | --- |
| Массив (простой) | $O(1)$ | $O(n)$ | Отличная | Простая |
| Массив (кольцевой) | $O(1)$ | $O(1)$ | Отличная | Средняя |
| Связный список | $O(1)$ | $O(1)$ | Хорошая | Простая |
| `collections.deque` | $O(1)$ | $O(1)$ | Отличная | Очень простая |
| `queue.Queue` | $O(1)$ | $O(1)$ | Хорошая | Простая* |

*Потокобезопасная, но с накладными расходами

#### 8.4.3. Когда использовать каждый подход?

`collections.deque` **— основной выбор:**

- высокая производительность,
- не требуется потокобезопасность,
- размер очереди заранее неизвестен.

```python
from collections import deque

print_queue = deque()

# Добавление документов
print_queue.append("doc1.pdf")   # enqueue
print_queue.append("report.txt") # enqueue
print_queue.append("image.jpg")  # enqueue

# Печать документов
while print_queue:
    current_doc = print_queue.popleft() # dequeue
    print(f"Печатается: {current_doc}")

# Печатается: doc1.pdf
# Печатается: report.txt
# Печатается: image.jpg
```

```asd-code
{"id": "deque-sliding-window", "title": "Максимум в скользящем окне с помощью collections.deque", "code": "from collections import deque\n\n# Пример: скользящее окно максимумов\ndef sliding_window_maximum(nums, k):\n    dq = deque()  # хранит индексы\n    result = []\n\n    for i in range(len(nums)):\n        # Удаляем элементы вне окна\n        while dq and dq[0] <= i - k:\n            dq.popleft()\n\n        # Удаляем меньшие элементы\n        while dq and nums[dq[-1]] < nums[i]:\n            dq.pop()\n\n        dq.append(i)\n\n        if i >= k - 1:\n            result.append(nums[dq[0]])\n\n    return result\n\nprint(sliding_window_maximum([1, 3, -1, -3, 5, 3, 6, 7], 3))", "expected_output": "[3, 3, 5, 5, 6, 7]\n"}
```

**Кольцевой буфер (массив) — для высокой производительности:**

- фиксированный максимальный размер,
- критичная производительность.

```python
class CircularQueue:
    def __init__(self, capacity):
        self.buffer = [None] * capacity
        self.head = 0
        self.tail = 0
        self.size = 0
        self.capacity = capacity

    def enqueue(self, item):
        if self.size >= self.capacity:
            raise OverflowError("Queue is full")

        self.buffer[self.tail] = item
        self.tail = (self.tail + 1) % self.capacity
        self.size += 1

    def dequeue(self):
        if self.size == 0:
            raise IndexError("Queue is empty")

        item = self.buffer[self.head]
        self.head = (self.head + 1) % self.capacity
        self.size -= 1
        return item
```

`queue.Queue` **— для многопоточности:**

- многопоточные приложения;
- использование паттерна Producer — Consumer;
- требуется блокирующее поведение;
- нужны ограничения на размер.

```python
import queue
import threading

# Потокобезопасная очередь
q = queue.Queue(maxsize=100)

def producer():
    for i in range(10):
        q.put(f"task_{i}")

def consumer():
    while True:
        task = q.get()
        if task is None:
            break
        print(f"Processing {task}")
        q.task_done()
```

**Связный список — для обучения:**

- понимание структур данных,
- кастомная логика узлов,
- специфические требования к памяти,
- академические цели.

#### 8.4.4. Производительность в реальных условиях

**Бенчмарк (**$1000000$ **операций)**

| Реализация | enqueue (сек) | dequeue (сек) | Память (Мб) |
| --- | --- | --- | --- |
| `list` (как очередь) | $0.08$ | $45.2$* | $\approx24$ |
| `collections.deque` | $0.08$ | $0.09$ | $\approx24$ |
| Кольцевой буфер | $0.06$ | $0.06$ | фиксированная |
| Связный список | $0.12$ | $0.13$ | $\approx40$** |
| `queue.Queue` | $0.15$ | $0.16$ | $\approx28$*** |

*$O(n)$ операция из-за сдвига элементов **включая накладные расходы на указатели ***дополнительные расходы на thread-safety

#### 8.4.5. Итоговые рекомендации

1. **По умолчанию** → `collections.deque`.
2. **Многопоточность** → `queue.Queue`.
3. **Максимальная производительность** →кольцевой буфер.
4. **Никогда не используйте** → `list` с `pop(0)`.

### 8.5. Применения очереди

1. **Планирование задач в операционных системах**
2. **Обработка запросов в веб-серверах**
3. **Обход графов в ширину (BFS)**
4. **Управление печатью документов**
5. **Моделирование реальных очередей (в банках, магазинах)**

*Source: w09.pdf, разд. 8, с. 37–43*

## 9. Дек (Deque)

> [!definition] Определение
> **Дек (Double-ended queue, двусторонняя очередь)** — это линейная структура данных, которая позволяет добавлять и удалять элементы с обеих сторон: как с начала, так и с конца. Дек объединяет функциональность стека и очереди.

### 9.1. Основные операции

- **add_front(item)** — добавить элемент в начало.
- **add_rear(item)** — добавить элемент в конец.
- **remove_front()** — удалить и вернуть элемент из начала.
- **remove_rear()** — удалить и вернуть элемент из конца.
- **peek_front()** — получить первый элемент без удаления.
- **peek_rear()** — получить последний элемент без удаления.
- **is_empty()** — проверить, пуст ли дек.
- **size()** — получить количество элементов в деке.

### 9.2. Визуализация работы дека

```text
Пустой дек
 _____________________________________
|                                     |
|_____________________________________|
front/rear не~определены

add_front(1)
 _____________________________________
|                  1                  |
|_____________________________________|

              front/rear

add_rear(2)
 _____________________________________
|                  1     2            |
|_____________________________________|

                 front  rear

add_front(3)
 _____________________________________
|            3     1     2            |
|_____________________________________|

           front        rear

add_rear(4)
 _____________________________________
|            3     1     2     4      |
|_____________________________________|

           front              rear

add_front(5)
 _____________________________________
|      5     3     1     2     4      |
|_____________________________________|

     front                    rear
remove_front()
 _____________________________________
|            3     1     2     4      |
|_____________________________________|

           front              rear

remove_rear()
 _____________________________________
|            3     1     2            |
|_____________________________________|

           front        rear
```

### 9.3. Реализация дека на Python на основе двусвязного списка

```python
class Node:
    def __init__(self, data):
        self.data = data
        self.next = None
        self.prev = None

class LinkedDeque:
    def __init__(self):
        self.front_node = None
        self.rear_node = None
        self._size = 0

    def add_front(self, item):
        """Добавляет элемент в начало дека"""
        new_node = Node(item)

        if self.is_empty():
            self.front_node = self.rear_node = new_node
        else:
            new_node.next = self.front_node
            self.front_node.prev = new_node
            self.front_node = new_node

        self._size += 1

    def add_rear(self, item):
        """Добавляет элемент в конец дека"""
        new_node = Node(item)

        if self.is_empty():
            self.front_node = self.rear_node = new_node
        else:
            self.rear_node.next = new_node
            new_node.prev = self.rear_node
            self.rear_node = new_node

        self._size += 1

    def remove_front(self):
        """Удаляет и возвращает элемент из начала дека"""
        if self.is_empty():
            raise IndexError("remove_front from empty deque")

        data = self.front_node.data
        self.front_node = self.front_node.next

        if self.front_node is None:
            # Дек стал пустым
            self.rear_node = None
        else:
            self.front_node.prev = None

        self._size -= 1
        return data

    def remove_rear(self):
        """Удаляет и возвращает элемент из конца дека"""
        if self.is_empty():
            raise IndexError("remove_rear from empty deque")

        data = self.rear_node.data
        self.rear_node = self.rear_node.prev

        if self.rear_node is None:
            # Дек стал пустым
            self.front_node = None
        else:
            self.rear_node.next = None

        self._size -= 1
        return data

    def peek_front(self):
        """Возвращает первый элемент без удаления"""
        if self.is_empty():
            raise IndexError("peek_front from empty deque")
        return self.front_node.data

    def peek_rear(self):
        """Возвращает последний элемент без удаления"""
        if self.is_empty():
            raise IndexError("peek_rear from empty deque")
        return self.rear_node.data

    def is_empty(self):
        """Проверяет, пуст ли дек"""
        return self.front_node is None

    def size(self):
        """Возвращает количество элементов в деке"""
        return self._size
```

*Source: w09.pdf, разд. 9, с. 43–45*

## 9.4. Лучший вариант реализации дека

### 9.4.1. Рекомендация: `collections.deque`

Для большинства практических задач **лучшим выбором** является использование встроенного `collections.deque`.

```python
from collections import deque

# Создание дека
dq = deque()

# Основные операции
dq.append(item)         # add_rear - O(1)
dq.appendleft(item)     # add_front - O(1)
item = dq.pop()         # remove_rear - O(1)
item = dq.popleft()     # remove_front - O(1)
front = dq[0]           # peek_front - O(1)
rear = dq[-1]           # peek_rear - O(1)
size = len(dq)          # size - O(1)
dq.clear()              # clear - O(n)
```

```asd-code
{"id": "deque-extended-ops", "title": "Ограничение maxlen, rotate, reverse и поиск в collections.deque", "code": "from collections import deque\n\n# Ограниченный размер (кольцевой буфер)\ndq = deque(maxlen=3)\ndq.extend([1, 2, 3, 4])\nprint(\"maxlen=3:\", list(dq))       # [2, 3, 4]\n\n# Ротация элементов\ndq = deque([1, 2, 3, 4, 5])\ndq.rotate(2)\nprint(\"rotate(2):\", list(dq))      # [4, 5, 1, 2, 3]\ndq.rotate(-1)\nprint(\"rotate(-1):\", list(dq))     # [5, 1, 2, 3, 4]\n\n# Обращение\ndq.reverse()\nprint(\"reverse():\", list(dq))      # [4, 3, 2, 1, 5]\n\n# Поиск и подсчет\nitem = 3\ncount = dq.count(item)             # количество вхождений - O(n)\nindex = dq.index(item)             # индекс первого вхождения - O(n)\nprint(f\"count({item}):\", count, f\"index({item}):\", index)", "expected_output": "maxlen=3: [2, 3, 4]\nrotate(2): [4, 5, 1, 2, 3]\nrotate(-1): [5, 1, 2, 3, 4]\nreverse(): [4, 3, 2, 1, 5]\ncount(3): 1 index(3): 1\n"}
```

### 9.4.2. Сравнение подходов к реализации

| Реализация | Добавление* | Удаление* | Память | Сложность реализации |
| --- | --- | --- | --- | --- |
| `collections.deque` | $O(1)$ | $O(1)$ | Отличная | Очень простая |
| Двусвязный список | $O(1)$ | $O(1)$ | Удовлетворительная | Средняя |
| Кольцевой буфер | $O(1)$ | $O(1)$ | Отличная | Сложная |
| Два стека | $O(1)$** | $O(n)$** | Хорошая | Средняя |
| Динамический массив | $O(n)$ | $O(n)$ | Отличная | Простая |

*Речь только о добавлении и удалении в начале или конце массива **Амортизированная сложность для реализации с двумя стеками

#### Пояснения к колонкам

**Память:**

- *отличная* — минимальные накладные расходы, эффективное использование;
- *хорошая* — умеренные накладные расходы;
- *удовлетворительная* — значительные накладные расходы на указатели.

**Простота:**

- *очень простая* — готовое решение, минимум кода;
- *простая* — понятная логика реализации;
- *средняя* — требует понимания указателей или сложных алгоритмов;
- *сложная* — требует управления индексами и модульной арифметикой.

### 9.4.3. Когда использовать каждый подход?

`collections.deque` **— основной выбор:**

- максимальная производительность,
- простота использования,
- алгоритмы со скользящими окнами.

```python
from collections import deque

# Пример: скользящее окно максимумов
def sliding_window_maximum(nums, k):
    dq = deque()  # хранит индексы
    result = []

    for i in range(len(nums)):
        # Удаляем элементы вне окна
        while dq and dq[0] <= i - k:
            dq.popleft()

        # Удаляем меньшие элементы
        while dq and nums[dq[-1]] < nums[i]:
            dq.pop()

        dq.append(i)

        if i >= k - 1:
            result.append(nums[dq[0]])

    return result
```

**Двусвязный список — для обучения и кастомизации:**

- понимание структур данных,
- специфическая логика узлов,
- академические цели.

```python
class DoublyLinkedDeque:
    def __init__(self):
        self.head = None
        self.tail = None
        self.size = 0

    def addFront(self, item):
        new_node = Node(item)
        if self.head is None:
            self.head = self.tail = new_node
        else:
            new_node.next = self.head
            self.head.prev = new_node
            self.head = new_node
        self.size += 1
```

**Кольцевой буфер — для embedded=систем:**

- ограниченная память,
- фиксированный размер,
- критичная производительность.

```python
class CircularDeque:
    def __init__(self, capacity):
        self.buffer = [None] * capacity
        self.front = 0
        self.rear = 0
        self.size = 0
        self.capacity = capacity

    def addRear(self, item):
        if self.size >= self.capacity:
            raise OverflowError("Deque is full")

        self.buffer[self.rear] = item
        self.rear = (self.rear + 1) % self.capacity
        self.size += 1
```

### 9.4.4. Производительность в реальных условиях

**Бенчмарк (**$1000000$ **операций)**

| Реализация | add операции (сек) | remove операции (сек) | Память (Мб) |
| --- | --- | --- | --- |
| `collections.deque` | $0.07$ | $0.08$ | $26$ |
| Двусвязный список | $0.18$ | $0.19$ | $48$ |
| Кольцевой буфер | $0.05$ | $0.05$ | $8$ |
| Два стека | $0.09$ | $0.15$* | $32$ |
| Динамический массив | $25.4$** | $25.6$** | $24$ |

*Амортизированное время с периодическими $O(n)$ операциями **$O(n)$ операции вставки/удаления в начало

### 9.4.5. Итоговые рекомендации

1. **По умолчанию** $\to$ `collections.deque`.
2. **Embedded-системы** $\to$ кольцевой буфер.
3. **Для обучения** $\to$ двусвязный список.
4. **Специфические требования** $\to$ кастомная реализация.
5. **Никогда не используй** $\to$ динамический массив с операциями в начале.

**Золотое правило:** `collections.deque` оптимален для $99\%$ случаев использования дека в Python.

### 9.5. Устройство collections.deque

`collections.deque` реализован как **двусвязный список блоков** (блочная структура), а не как простой массив или связный список.

Вместо выделения памяти для каждого элемента отдельно (как в обычном связном списке), deque выделяет блоки.

```text
Обычный связный список
[data|next] -> [data|next] -> [data|next]  # Много указателей

deque
[62 элемента] <--> [62 элемента] <--> [62 элемента]  # Меньше указателей
```

#### Основные компоненты структуры

Размер блока: `BLOCKLEN = 62 элемента` (в CPython).

##### Структура блока

```text
typedef struct block {
    struct block *leftlink;   //указатель на левый блок
    struct block *rightlink;  //указатель на правый блок
    PyObject *data[BLOCKLEN]; //массив указателей на объекты
} block;
```

##### Основная структура deque

```text
typedef struct {
    PyObject_HEAD
    block *leftblock;        //первый блок
    block *rightblock;       //последний блок
    Py_ssize_t leftindex;    //индекс первого элемента
    Py_ssize_t rightindex;   //индекс последнего элемента
    Py_ssize_t len;          //общее количество элементов
    //...
} dequeobject;
```

#### Визуальное представление дека

```text
    leftblock              rightblock

    [Блок A]   [Блок B]   [Блок C]

Блок A:                    Блок B:                    Блок C:
 _______________           _______________           ________________
| [0 ] пусто    |         | [0 ] = ‘g’    |         | [0 ] = ‘n’     |
| [1 ] пусто    |         | [1 ] = ‘h’    |         | [1 ] = ‘o’     |
| ...           |   <-->  | [2 ] = ‘i’    |   <-->  | [2 ] пусто     |
| [30] = ‘a’    |         | [3 ] = ‘j’    |         | [3 ] пусто     |
| [31] = ‘b’    |         | [4 ] = ‘k’    |         | ...            |
| [32] = ‘c’    |         | [5 ] = ‘l’    |         | [61] пусто     |
| ...           |         | [6 ] = ‘m’    |         | leftlink = B   |
| [61] = ‘f’    |         | [7 ] пусто    |         | rightlink=None |
| leftlink =None|         | ...           |         |________________|
| rightlink = B |         | [61] пусто    |         leftindex =  0
|_______________|         | leftlink = A  |         rightindex = 1
leftindex = 30            | rightlink = C |
rightindex = 61           |_______________|
                           leftindex =  0
                           rightindex = 6
```

#### Преимущества блочной структуры

| Критерий | Массив | Связный список | Блочная структура |
| --- | --- | --- | --- |
| `append()` | $O(1)$* | $O(1)$ | $O(1)$ |
| `appendleft()` | $O(n)$ | $O(1)$ | $O(1)$ |
| `pop()` | $O(1)$ | $O(1)$ | $O(1)$ |
| `popleft()` | $O(n)$ | $O(1)$ | $O(1)$ |
| Кэш-локальность | Отличная | Плохая | Хорошая |

*с амортизацией

#### Ключевые особенности

1. **Блоки фиксированного размера** (обычно $62$ элемента).
2. **Двусвязный список блоков** для быстрого перехода.
3. **Индексы границ** для отслеживания начала и конца данных.
4. **Ленивое выделение памяти** — новые блоки создаются по мере необходимости.
5. **Эффективное использование памяти** — удалённые блоки освобождаются.

Эта архитектура делает `deque` идеальным для операций добавления/удаления с концов при сохранении разумного потребления памяти!

### 9.6. Расширенные возможности дека

```python
from collections import deque

# Ограниченный размер (кольцевой буфер)
dq = deque(maxlen=3)
dq.extend([1, 2, 3, 4])  #  deque([2, 3, 4], maxlen=3)

# Ротация элементов
dq = deque([1, 2, 3, 4, 5])
dq.rotate(2)             #  deque([4, 5, 1, 2, 3])
dq.rotate(-1)            #  deque([5, 1, 2, 3, 4])

# Обращение
dq.reverse()             #  deque([4, 3, 2, 1, 5])

# Поиск и~подсчет
count = dq.count(item)   # количество вхождений - O(n)
index = dq.index(item)   # индекс первого вхождения - O(n)
```

### 9.7. Применения дека

1. **Реализация стека и очереди одновременно**
2. **Sliding Window Maximum** — нахождение максимума в скользящем окне
3. **Палиндром-проверка**
4. **Отмена и повтор операций (Undo/Redo)**
5. **Веб-браузер** — история посещений (назад/вперёд)
6. **Буферизация ввода/вывода**

### 9.8. Пример: Проверка на палиндром

```python
from collections import deque

def is_palindrome(text):
    """Проверка палиндрома с~использованием collections.deque"""
    cleaned = ''.join(text.lower().split())
    char_deque = deque(cleaned)

    while len(char_deque) > 1:
        if char_deque.popleft() != char_deque.pop():
            return False

    return True

# Примеры использования
print(is_palindrome("racecar"))      # True
print(is_palindrome("hello"))        # False
```

*Source: w09.pdf, разд. 9.4, с. 47–53*

## 10. Очередь с приоритетом (Priority Queue)

> [!definition] Определение
> **Очередь с приоритетом** — это АТД, в котором каждый элемент имеет связанный с ним приоритет. Элементы обслуживаются в порядке их приоритета, а не в порядке поступления. При равных приоритетах порядок может быть произвольным или определяться дополнительными критериями.

В отличие от обычной очереди (FIFO), где первый пришедший обслуживается первым, в очереди с приоритетом первым обслуживается элемент с наивысшим приоритетом, независимо от времени поступления.

### 10.1. Основные операции

- **insert(item, priority)** — добавить элемент с указанным приоритетом.
- **extract()** — удалить и вернуть элемент с наивысшим приоритетом.
- **peek()** — получить элемент с наивысшим приоритетом без удаления.
- **is_empty()** — проверить, пуста ли очередь.
- **size()** — получить количество элементов.
- **change_priority(item, new_priority)** — изменить приоритет элемента.
- **delete(item)** — удалить конкретный элемент.

**Примечание:**

В некоторых реализациях используется min-heap (наименьший приоритет первым), в других — max-heap (наивысший приоритет первым). В Python по умолчанию используется min-heap.

### 10.2. Визуализация работы очереди с приоритетом

```text
Пустая очередь
 _____________________________
|                             |
|_____________________________|

insert("задача A", 3)
 _____________________________
| A(3)                        |
|_____________________________|

insert("задача B", 1)
 _____________________________
| B(1)    A(3)                |
|_____________________________|
   ! (наивысший приоритет)

insert("задача C", 5)
 _____________________________
| B(1)    A(3)    C(5)        |
|_____________________________|
   ! (наивысший приоритет)

insert("задача D", 2)
 _____________________________
| B(1)    D(2)    A(3)   C(5) |
|_____________________________|
   ! (наивысший приоритет)

extract_max() "задача B"
 _____________________________
| D(2)    A(3)     C(5)       |
|_____________________________|
   ! (наивысший приоритет)

extract_max() "задача D"
 _____________________________
| A(3)     C(5)               |
|_____________________________|
   ! (наивысший приоритет)
```

### 10.3. Лучший вариант реализации очереди с приоритетом

#### 10.3.1. Рекомендация: heapq.

Для большинства практических задач **лучшим выбором** является использование встроенного модуля `heapq`.

```python
import heapq

# Создание очереди с приоритетом
pq = []
priority = 1
item = "important"

priority2 = 0
item2 = "very important"

# Основные операции (min-heap по умолчанию)
heapq.heappush(pq, (priority, item))    # insert - O(log n)
heapq.heappush(pq, (priority2, item2))  # insert - O(log n)
priority, item = heapq.heappop(pq)      # extract_min - O(log n)
print(priority, item)                   # 0 very important
priority, item = pq[0]                  # peek_min - O(1)
print(priority, item)                   # 1 important

# Превращение списка в кучу
data = [4, 1, 3, 2, 16, 10, 14, 9, 7]
heapq.heapify(data)                     # O(n) - быстрее чем n × push

# Полезные функции
smallest = heapq.nsmallest(3, data)     # [1, 2, 3]
largest = heapq.nlargest(3, data)       # [16, 14, 10]

# Для max-heap используйте отрицательные приоритеты
heapq.heappush(pq, (-priority, item))   # max-heap
neg_priority, item = heapq.heappop(pq)
actual_priority = -neg_priority
```

```asd-code
{"id": "heapq-priority-queue", "title": "Операции двоичной кучи heapq: heappush, heappop, heapify и max-heap", "code": "import heapq\n\n# Создание очереди с приоритетом\npq = []\npriority = 1\nitem = \"important\"\n\npriority2 = 0\nitem2 = \"very important\"\n\n# Основные операции (min-heap по умолчанию)\nheapq.heappush(pq, (priority, item))    # insert - O(log n)\nheapq.heappush(pq, (priority2, item2))  # insert - O(log n)\np, task = heapq.heappop(pq)             # extract_min - O(log n)\nprint(p, task)\np, task = pq[0]                         # peek_min - O(1)\nprint(p, task)\n\n# Превращение списка в кучу\ndata = [4, 1, 3, 2, 16, 10, 14, 9, 7]\nheapq.heapify(data)                     # O(n) - быстрее чем n * push\n\n# Полезные функции\nsmallest = heapq.nsmallest(3, data)     # [1, 2, 3]\nlargest = heapq.nlargest(3, data)       # [16, 14, 10]\nprint(\"nsmallest:\", smallest)\nprint(\"nlargest:\", largest)\n\n# Для max-heap используйте отрицательные приоритеты\nmax_pq = []\nheapq.heappush(max_pq, (-1, \"low\"))\nheapq.heappush(max_pq, (-5, \"high\"))\nneg_priority, top_task = heapq.heappop(max_pq)\nactual_priority = -neg_priority\nprint(\"max-heap:\", actual_priority, top_task)", "expected_output": "0 very important\n1 important\nnsmallest: [1, 2, 3]\nnlargest: [16, 14, 10]\nmax-heap: 5 high\n"}
```

#### 10.3.2. Сравнение подходов к реализации

| Реализация | insert | extract | peek | find | delete |
| --- | --- | --- | --- | --- | --- |
| Binary Heap (`heapq`) | $O(\log n)$ | $O(\log n)$ | $O(1)$ | $O(n)$ | $O(n)$ |
| Неупорядоченный список | $O(1)$ | $O(n)$ | $O(n)$ | $O(n)$ | $O(1)$ |
| Упорядоченный список | $O(n)$ | $O(1)$ | $O(1)$ | $O(\log n)$ | $O(n)$ |
| Balanced BST | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ |
| Fibonacci Heap | $O(1)^{*}$ | $O(\log n)^{*}$ | $O(1)$ | $O(n)$ | $O(\log n)^{*}$ |

*Таблица 2. Сравнение реализаций приоритетной очереди*

*амортизированная сложность

#### 10.3.3. Когда использовать каждый подход?

`heapq` **— основной выбор:**

- оптимальный баланс производительности,
- встроенный модуль Python,
- простота использования,
- подходит для большинства задач.

```python
import heapq

# Создаём очередь заявок техподдержки (приоритет, описание)
tickets = []
heapq.heappush(tickets, (3, "Обновить ПО"))
heapq.heappush(tickets, (1, "Сервер недоступен"))  # Критично
heapq.heappush(tickets, (2, "Не работает принтер"))

# Обрабатываем по приоритету
while tickets:
    priority, task = heapq.heappop(tickets)
    print(f"Приоритет {priority}: {task}")

# Вывод
# Приоритет 1. Сервер недоступен
# Приоритет 2. Не работает принтер
# Приоритет 3. Обновить ПО
```

`queue.PriorityQueue` **— для многопоточности:**

- потокобезопасная реализация;
- блокирующие операции;
- паттерн Producer — Consumer.

```python
import queue
import threading

pq = queue.PriorityQueue()

def worker():
    while True:
        priority, task = pq.get()
        if task is None:
            break
        print(f"Обрабатываю: {task} (приоритет: {priority})")
        pq.task_done()

# Добавляем задачи
pq.put((1, "Низкий приоритет"))
pq.put((5, "Высокий приоритет"))
pq.put((3, "Средний приоритет"))

# Запускаем обработчик
threading.Thread(target=worker).start()
```

**Упорядоченный список — для малых объёмов данных:**

- простая реализация;
- количество элементов $<100$;
- редкие операции извлечения.

```python
import bisect

class SortedPriorityQueue:
    def __init__(self):
        self.items = []  # Всегда отсортирован по~приоритету

    def insert(self, item, priority):
        bisect.insort(self.items, (priority, item))

    def extract_max(self):
        if not self.items:
            raise IndexError("Queue is empty")
        return self.items.pop()[1]  # Возвращаем элемент с наивысшим приоритетом
```

**Неупорядоченный список — для редких извлечений:**

- максимально простая реализация;
- очень быстрые вставки;
- подходит когда добавлений много, а извлечений мало.

```python
class UnsortedPriorityQueue:
    def __init__(self):
        self.items = []  # Произвольный порядок

    def insert(self, item, priority):
        self.items.append((priority, item))  # O(1)

    def extract_max(self):
        if not self.items:
            raise IndexError("Queue is empty")

        # Находим элемент с максимальным приоритетом
        max_item = max(self.items, key=lambda x: x[0])  # O(n)
        self.items.remove(max_item)  # O(n)
        return max_item[1]
```

#### 10.3.4. Производительность в реальных условиях

**Бенчмарк (**$100000$ **операций)**

| Реализация | insert (сек) | extract_max (сек) | Память (Мб) |
| --- | --- | --- | --- |
| heapq | $0.08$ | $0.09$ | $\approx12$ |
| `queue.PriorityQueue` | $0.25$* | $0.26$* | $\approx14$ |
| Упорядоченный список | $2.40$ | $0.003$ | $\approx10$ |
| Неупорядоченный список | $0.02$ | $3.20$ | $\approx10$ |

*Накладные расходы на синхронизацию

#### 10.3.5. Итоговые рекомендации

1. **По умолчанию** $\to$ `heapq`.
2. **Многопоточность** $\to$ `queue.PriorityQueue`.
3. **Малые объёмы данных** $\to$ упорядоченный или неупорядоченный список (в зависимости от соотношения частоты добавлений/извлечений).
4. **Никогда не используй** $\to$ упорядоченный список для частых добавлений или неупорядоченный список для частых извлечений.

**Золотое правило:** используй `heapq` для $95\%$ задач, связанных с очередями приоритетов.

### 10.4. Устройство HEAPQ

`heapq` в Python реализует **двоичную кучу** (binary heap) на основе обычного списка. Куча представляет собой полное двоичное дерево, где каждый родительский узел меньше или равен своим дочерним узлам (min-heap).

#### 10.4.1. Свойства двоичной кучи

**Структурное свойство:** полное двоичное дерево (все уровни заполнены, кроме, возможно, последнего).

**Свойство упорядоченности:** для любого узла `i`: `heap[i]` $\le$ `heap[2i+1]` и `heap[i]` $\le$ `heap[2i+2]`.

#### 10.4.2. Представление в массиве

```text
Индексы в массиве
        0
      /   \
     1     2
   /  \   /  \
  3    4 5    6
 /\  /
7  8 9

Для элемента с индексом i
- Левый дочерний элемент: 2*i + 1.
- Правый дочерний элемент: 2*i + 2.
- Родительский элемент: (i-1) //2.
```

#### 10.4.3. Сложность операций

| Операция | Временная сложность | Описание |
| --- | --- | --- |
| `heappush()` | $O(logn)$ | Добавление с перемещением вверх |
| `heappop()` | $O(logn)$ | Извлечение с перемещением вниз |
| `heap[0]` | $O(1)$ | Доступ к минимальному элементу |
| `heapify()` | $O(n)$ | Построение кучи из списка |

### 10.5. Применения очереди с приоритетом

1. **Алгоритм Дейкстры** — поиск кратчайшего пути в графе.
2. **Алгоритм Хаффмана** — сжатие данных.
3. **Алгоритм A*** — поиск пути в играх и роботике.
4. **Планирование задач** — операционные системы.
5. **Пирамидальная сортировка** — `heapsort`.

*Source: w09.pdf, разд. 10, с. 54–60*

## 11. Сводная таблица временной сложности

Операция Массив Связный Стек Очередь Дек Приоритетная

список очередь

Вставка в начало $O(n)O(1)$ - - $O(1)$ -

Вставка в конец $O(1)$* $O(1)O(1)O(1)O(1)$ -

Удаление из начала $O(n)O(1)$ - $O(1)O(1)$ -

Удаление из конца $O(1)O(n)O(1)$ - $O(1)$ -

Вставка элемента - - - - - $O(\log n)$

Удаление приоритетного - - - - - $O(\log n)$

Доступ по индексу $O(1)O(n)$ - - - -

Поиск элемента $O(n)O(n)O(n)O(n)O(n)O(n)$

Peek/Front - - $O(1)O(1)O(1)O(1)$

Получение max/min $O(n)O(n)$ - - - $O(1)$

***** — амортизированно для динамических массивов

### 12. Выбор структуры данных в Python

1. **Для большинства задач:**
   - **list** — универсальная структура с хорошей производительностью;
   - **collections.deque** — когда нужны операции с обеих сторон;
   - **heapq** — для приоритетных очередей.
2. **Для специфических случаев:**
   - **array.array** — экономия памяти для примитивных типов;
   - **NumPy arrays** — научные вычисления;
   - **queue.Queue/LifoQueue/PriorityQueue** — многопоточность.
3. **Избегай:**
   - `list.pop(0)` — $O(n)$ операция, используй `deque.popleft()`;
   - связных списков для случайного доступа;
   - неупорядоченных структур для поиска;
   - самописных структур — если нет специфических требований.

### Список литературы

1. **Кормен Т., Лейзерсон Ч., Ривест Р., Штайн К.** *Алгоритмы: построение и анализ*. — 3-е изд. — М.: Вильямс, 2013.
   - Фундаментальные структуры данных: массивы, связные списки, стеки, очереди
   - Математический анализ временной сложности операций
   - Теория двоичных куч и их применение в приоритетных очередях
   - Амортизированный анализ динамических структур данных
2. **Sedgewick R., Wayne K.** *Algorithms*. — 4th Edition. — Addison-Wesley Professional, 2011.
   - Практическая реализация базовых структур данных
3. **Weiss M. A.** *Data Structures and Algorithm Analysis in C++*. — 4th Edition. — Pearson, 2013.
   - Подробное сравнение различных реализаций структур данных
   - Анализ производительности в зависимости от размера данных
   - Практические рекомендации по выбору структур данных
4. **Goodrich M. T., Tamassia R.** *Data Structures and Algorithms in Python*. — 1st Edition. — Wiley, 2013.
   - Реализация структур данных на языке Python
   - Особенности работы с list, deque, heapq в Python
   - Объектно-ориентированный подход к проектированию структур данных
   - Практические примеры и задачи
5. **Python Software Foundation.** *Python Documentation: Data Structures*. — docs.python.org, 2023.
   - Официальная документация по встроенным структурам данных Python
   - Описание модулей collections, array, heapq
   - Рекомендации по использованию и оптимизации
   - Примеры практического применения
6. **Bhargava A. Y.** *Grokking Algorithms: An illustrated guide for programmers and other curious people*. — 1st Edition. — Manning Publications, 2016.
   - Визуальное объяснение работы основных структур данных
   - Практические примеры использования стеков и очередей
7. **Martelli A., Ravenscroft A., Holden S.** *Python in a Nutshell*. — 3rd Edition. — O’Reilly Media, 2017.
   - Подробное описание встроенных типов данных Python
   - Производительность различных операций со структурами данных
   - Сравнение list, tuple, deque и других структур

*Source: w09.pdf, разд. 11, с. 61–63*
