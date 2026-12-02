## Введение

Лонгрид ЦУ · с. 5.

**Контекст**

Структуры данных представляют собой способы организации, хранения и управления данными в памяти компьютера, которые определяют эффективность алгоритмов и общую производительность программ. Понимание структур данных критически важно для разработки масштабируемых и производительных приложений.

В данной лекции рассматриваются линейные структуры данных — массивы и связные списки, а также абстрактные типы данных (АТД) — стеки, очереди и деки, которые могут быть реализованы на основе этих структур данных.

**Применение**

Линейные структуры данных находят широкое применение в современном программировании и системном дизайне. Массивы обеспечивают быстрый доступ к элементам по индексу и активно используются в научных вычислениях, обработке изображений и реализации других структур данных. Односвязные списки с оптимизированными операциями добавления в конец идеально подходят для реализации очередей, управления памятью и создания более сложных динамических структур. Стеки применяются в компиляторах для разбора выражений, в браузерах для истории навигации и в алгоритмах обхода графов в глубину. Очереди используются в операционных системах для планирования процессов, в сетевых протоколах для буферизации данных и в алгоритмах обхода в ширину. Деки объединяют преимущества стеков и очередей, находя применение в алгоритмах скользящего окна, реализации отмены операций и оптимизации алгоритмов поиска. Очереди с приоритетом являются основой для алгоритмов кратчайшего пути, планирования задач и компрессии данных. Знание этих структур и их оптимальных реализаций позволяет разработчикам создавать эффективные решения и успешно проходить технические интервью.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, введение, с. 5.*

## 1. Основные понятия

Лонгрид ЦУ · с. 5–6.

**Определение**

Структура данных — это конкретный способ организации, хранения и представления данных в памяти компьютера, определяющий способы доступа и модификации этих данных. Структура данных явно специфицирует физическое размещение элементов и механизмы управления памятью.

- Массив (последовательное расположение в памяти)
- Связный список (узлы с указателями)
- Хеш-таблица (массив + функция хеширования)
- Двоичное дерево поиска (узлы с двумя указателями)

**Определение**

Абстрактный тип данных (АТД) — это математическая модель, определяющая тип данных через набор допустимых операций и их поведение без указания конкретной реализации. АТД описывает, что можно делать с данными, но не как это реализовано.

- Стек (`push`, `pop`) $\to$ может быть реализован массивом или списком.
- Очередь (`enqueue`, `dequeue`) $\to$ может быть реализована массивом или списком.
- Дек (добавление/удаление с обеих сторон) $\to$ может быть реализован массивом или списком.
- Множество (`add`, `remove`, `contains`) $\to$ может быть реализовано хеш-таблицей, деревом или списком.

Ключевое различие: один и тот же АТД может иметь разные реализации на основе различных структур данных, каждая со своими характеристиками производительности и использования памяти.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 1, с. 5–6.*

## 2. Классификация структур данных и АТД

Структуры данных и АТД можно классифицировать по различным критериям, что помогает понять их особенности и области применения.

### 2.1. ПО ОРГАНИЗАЦИИ ДАННЫХ

### 2.1.1. Линейные

Элементы располагаются в последовательности, где каждый элемент имеет единственного предшественника и преемника (кроме первого и последнего).

**Пример**

• Массивы (Arrays)

- Связные списки (Linked Lists)
- Стеки (Stacks)
- Очереди (Queues)
- Деки (Deques)

### 2.1.2. Нелинейные

Элементы не образуют последовательность; один элемент может быть связан с несколькими другими.

**Пример**

• Деревья (Trees)

- Графы (Graphs)
- Множества (Sets)
- Хеш-таблицы (Hash Tables)

### 2.2. ПО СПОСОБУ ДОСТУПА К ДАННЫМ

### 2.2.1. Произвольный доступ

Можно обратиться к любому элементу за константное время.

- Массивы
- Хеш-таблицы

### 2.2.2. Последовательный доступ

Для достижения элемента необходимо пройти через предыдущие.

- Связные списки
- Стеки
- Очереди

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 2, с. 6–7.*

## 3. Массив (Array)

Лонгрид ЦУ · с. 7–17.

**Определение**

Массив — это фундаментальная структура данных, которая хранит элементы в непрерывной области памяти. Элементы массива располагаются последовательно, и каждый элемент может быть доступен по индексу за константное время

$$
O(1) .
$$

В низкоуровневых языках (C, C++)массивы обычно хранят элементы одного типа. В высокоуровневых языках (Python, JavaScript) массивы (списки) могут содержать элементы разных типов, но это достигается через хранение указателей на объекты.

Вычисление адреса элемента (для массивов фиксированного типа):

адрес = базовый_адрес + (индекс $\times$ размер_элемента).

### 3.1. ТИПЫ МАССИВОВ

Классификация массивов на статические и динамические наиболее актуальна для языков с явным управлением памятью (C, C++). В языках с автоматическим управлением памятью (Python, Java, JavaScript) различие проявляется иначе: как возможность или невозможность изменения размера после создания.

### 3.1.1. Массив фиксированного размера

Характеристики

- Размер определяется при создании и не изменяется.
- Непрерывная область памяти фиксированного размера.

Примеры реализации

- C/C++: статический массив на стеке: `int arr[5]`.
- Java: массивы фиксированного размера: `int[] arr = new int[5]`.
- Python: модуль `array`: `array.array('i', [1, 2, 3])` (редко используется).

### 3.1.2. Динамический массив (массив изменяемого размера)

Характеристики

- Размер может изменяться во время выполнения программы.
- Использует концепцию ёмкости (capacity) и размера (size).
- При заполнении происходит перевыделение памяти (обычно удвоение ёмкости).

Примеры реализации

- C++: `std::vector<int>`.
- Python: `list` (основной тип последовательности).
- Java: `ArrayList<Integer>`.
- JavaScript: `Array`.

```text
Динамический массив arr = [10, 20, 30]
_ Размер (size): 3.
_ Ёмкость (capacity): 8.
```

![Рисунок или таблица из лонгрида, с. 8](/source-figures/asd-09-source-p08-01.png)

0 1 2 3 4 5 6 7

### 3.2. ОСНОВНЫЕ ОПЕРАЦИИ

- get(index) — получить элемент по индексу.
- set(index, value) — установить значение элемента по индексу.
- append(item) — добавить элемент в конец (для динамических).
- prepend(item) — добавить элемент в начало.
- insert(index, item) — вставить элемент по индексу.
- remove(index) — удалить элемент по индексу.
- pop() — удалить и вернуть последний элемент.
- find(item) — найти индекс первого вхождения элемента.
- size() — получить количество элементов.
- clear() — удалить все элементы.

### 3.3. ВРЕМЕННАЯ СЛОЖНОСТЬ ОПЕРАЦИЙ

![Рисунок или таблица из лонгрида, с. 9](/source-figures/asd-09-source-p09-01.png)

\*Амортизированная сложность: при добавлении элемента в конец списка обычно требуется $O(1)$ времени, но, когда список заполнен, Python выделяет новую память (удваивая размер) и копирует все элементы за $O(n)$ времени. Однако такие дорогие операции происходят редко: при удвоении размера следующие $n/2$ операций будут быстрыми, поэтому, если усреднить стоимость всех операций, получается $O(1)$ на операцию. Это называется амортизированной сложностью — когда редкие дорогие операции «размазываются» по множеству дешёвых операций.

Примечание по временной сложности: операции get(index), set(index, value), find(item) имеют идентичную временную сложность для статических массивов. Однако операции изменения размера (append, prepend, insert, remove, pop, clear) недоступны для статических массивов из-за фиксированного размера, определяемого на этапе компиляции.

### 3.4. ПРИМЕР РОСТА ЁМКОСТИ

```text
Добавление элементов в динамический массив
Исходное состояние (capacity = 4)
```

![Рисунок или таблица из лонгрида, с. 10](/source-figures/asd-09-source-p10-01.png)

```text
Добавление элемента 50 — превышение ёмкости — resize():
1. Выделение новой памяти (capacity = 8)
2. Копирование существующих элементов
3. Добавление нового элемента
4. Освобождение старой памяти
```

![Рисунок или таблица из лонгрида, с. 10](/source-figures/asd-09-source-p10-02.png)

### 3.5. ПРЕИМУЩЕСТВА И НЕДОСТАТКИ МАССИВОВ

### 3.5.1. Преимущества

- Быстрый доступ: $O(1)$ по индексу благодаря арифметике указателей.
- Кеш-эффективность: последовательное расположение в памяти.
- Простота: интуитивная модель данных.
- Компактность: минимальные накладные расходы памяти.

### 3.5.2. Недостатки

- Дорогие вставки/удаления: $O(n)$ в произвольной позиции.
- Фрагментация: при частых операциях `resize()`.
- Потеря памяти: ёмкость может не уменьшаться при удалении.

### 3.6. ВАРИАНТЫ ИСПОЛЬЗОВАНИЯ

Массивы фиксированного размера Динамические массивы

Embedded-системs с ограниченной памятью коллекций с изменяющимся размером

высокопроизводительныt вычислениz буферы потоков данных

случаи с известным заранее размером данных реализация стеков и очередей

матричные операции в научных вычислениях общие назначения в высокоуровневых языках

### 3.7. МАССИВЫ В PYTHON:ЕСТЬ ЛИ ОНИ И КАКИЕ БЫВАЮТ?

В Python есть несколько видов «массивов», но важно понимать различия между ними.

### 3.7.1. `list` --- НЕнастоящий массив

Python list — это динамический массив указателей, а не массив данных.

```text
my_list = [3.14, 42, {'a': 1}, 'hello', [1, 2, 3]]
```

Внутренне это выглядит так.

![Схема или листинг из лонгрида, с. 11](/source-figures/asd-09-source-p11-01.png)

Проблемы `list` как массива:

- дополнительные затраты памяти на каждый элемент (указатель + объект);
- медленные математические операции из-за косвенного доступа;
- может содержать разнотипные данные, что снижает эффективность.

### 3.7.2. `tuple` --- неизменяемый массив указателей

```text
Tuple (кортеж) похож на список, но является неизменяемым. Он также хранит указатели на объекты.
```

```text
my_tuple = (3.14, 42, {'a': 1}, 'hello', [1, 2, 3])
```

Внутренняя структура аналогична `list`.

![Схема или листинг из лонгрида, с. 11](/source-figures/asd-09-source-p11-02.png)

Преимущества tuple перед `list`:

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

**Типы для array.array**

![Фрагмент из лонгрида, с. 12](/source-figures/asd-09-source-p12-01.png)

’b’ signed char $1 -128$ до $127$

’B’ unsigned char $1 0$ до $255$

’h’ signed short $2 -32768$ до $32767$

’H’ unsigned short $2 0$ до $65535$ ’i’ signed int $4 -2 ^{31}$ до $2 ^{31}-1$

’I’ unsigned int $4 0$ до $2 ^{32}-1$

’l’ signed long $4/8$ зависит от платформы

’f’ float $4$ одинарная точность

’d’ double $8$ двойная точность

**Сравнение производительности**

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

1. Преобразование типов: Python `int` (объект) $\to$ C `int` .
2. Проверка типов: каждый элемент проверяется на соответствие типу `'i'`.
3. Копирование данных: данные копируются в непрерывный блок памяти.
4. Валидация: проверка на переполнение и корректность значений.

Вывод: `array.array` медленнее при создании из-за преобразования типов, но быстрее при вычислениях и экономичнее по памяти.

### 3.7.4. NumPy arrays --- статические массивы для научных вычислений

NumPy предоставляет наиболее эффективные статические массивы фиксированного размера для численных вычислений. В отличие от Python `list`, размер NumPy массива нельзя изменить без создания новой копии.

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

**Преимущества NumPy**

Несмотря на статическую природу, NumPy предоставляет огромную производительность для векторизованных операций на существующих массивах.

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

Почему NumPy быстрее для операций над существующими данными?

- Данные хранятся непрерывно в памяти (лучше кеширование).
- Операции реализованы на C/Fortran (без интерпретации Python).
- Фиксированный тип элементов (нет дополнительных затрат на проверку типов).

Но изменение размера массива медленнее, чем у `list`! Любое изменение размера требует создания новой копии массива — операция с временной сложностью $O(n)$.

**Многомерные массивы**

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
# Или: matrix_mult = np.dot(matrix_a, matrix_b)    # Старый способ
print(f"Матричное:\n{matrix_mult}")
```

### 3.7.5. Сравнительная таблица

Характеристика `list` `tuple` `array.array` `numpy.array`

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-01.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-02.png)

выбор)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-03.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-04.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-05.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-06.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-07.png)

![Фрагмент из лонгрида, с. 15](/source-figures/asd-09-source-p15-08.png)

тельности

### 3.7.6. Практические рекомендации

**Используй `list` в следующих случаях.**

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

**Используй `tuple`, когда данные не должны изменяться, а также в следующих случаях.**

```python
# Нужно вернуть несколько значений из функции
def get_name_age():
    return ("Alice", 25)  # Возврат tuple

name, age = get_name_age()  # Распаковка

# Нужен ключ для~словаря
person = ("Bob", 30, "Engineer")
people_dict = {person: "employee_001"}  # tuple как ключ
```

**Используй `array.array` в следующих случаях.**

```python
# Много числовых данных одного типа + экономия памяти
import array
sensor_data = array.array('f')  # Данные с датчиков
for value in sensor_readings:
    sensor_data.append(float(value))
```

**Используй NumPy в следующих случаях.**

```python
# Научные вычисления, машинное обучение
import numpy as np

# Векторизованные операции
data = np.random.randn(1000000)
normalized = (data - np.mean(data)) /np.std(data)

# Многомерные данные
image = np.zeros((480, 640, 3), dtype=np.uint8)  # RGB изображение
```

Вывод: в Python есть разные виды массивов для разных задач. `list` — это не массив в классическом понимании, а `array.array` и NumPy предоставляют настоящие массивы с лучшей производительностью и меньшим потреблением памяти.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 3, с. 7–17.*

## 4. Односвязный список (Singly Linked List)

Лонгрид ЦУ · с. 17–21.

**Определение**

Односвязный список — это линейная структура данных, состоящая из узлов, каждый из которых содержит данные и ссылку на следующий узел. В отличие от массива, элементы списка не расположены в памяти последовательно, а связаны через указатели.

### 4.1. ОСНОВНЫЕ ОПЕРАЦИИ

- append(item) — добавить элемент в конец списка.
- prepend(item) — добавить элемент в начало списка.
- insert(index, item) — вставить элемент по индексу.
- delete(item) — удалить элемент по значению.
- find(item) — найти элемент в списке.
- is_empty() — проверить, пуст ли список.
- size() — получить количество элементов.

### 4.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ ОДНОСВЯЗНОГО СПИСКА

![Схема или листинг из лонгрида, с. 17](/source-figures/asd-09-source-p17-01.png)

![Схема или листинг из лонгрида, с. 17](/source-figures/asd-09-source-p17-02.png)

![Схема или листинг из лонгрида, с. 17](/source-figures/asd-09-source-p17-03.png)

![Схема или листинг из лонгрида, с. 18](/source-figures/asd-09-source-p18-01.png)

![Схема или листинг из лонгрида, с. 18](/source-figures/asd-09-source-p18-02.png)

![Схема или листинг из лонгрида, с. 18](/source-figures/asd-09-source-p18-03.png)

### 4.3. РЕАЛИЗАЦИЯ НА PYTHON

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
```

![Листинг из лонгрида, с. 20](/source-figures/asd-09-source-p20-01.png)

### 4.4. СРАВНЕНИЕ С ДРУГИМИ СТРУКТУРАМИ ДАННЫХ

![Рисунок или таблица из лонгрида, с. 21](/source-figures/asd-09-source-p21-01.png)

\*Амортизированно

### 4.5. КОГДА ИСПОЛЬЗОВАТЬ ОДНОСВЯЗНЫЙ СПИСОК

Преимущества:

- эффективная вставка/удаление в начале — $O(1)$;
- эффективная вставка в конце — $O(1)$ с `tail`;
- динамический размер;
- простота реализации.

Недостатки:

- нет прямого доступа к элементам по индексу,
- дополнительная память на указатели,
- плохая локальность данных,
- нельзя эффективно удалять с конца.

Рекомендации:

- для изучения структур данных;
- когда нужны частые вставки/удаления в начале.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 4, с. 17–21.*

## 5. Двусвязный список (Doubly Linked List)

Лонгрид ЦУ · с. 22–25.

**Определение**

Двусвязный список — это линейная структура данных, где каждый узел содержит данные и две ссылки: на следующий и на предыдущий узел. Это позволяет обходить список в обе стороны.

### 5.1. ОСНОВНЫЕ ОПЕРАЦИИ

- append(item) — добавить элемент в конец списка.
- prepend(item) — добавить элемент в начало списка.
- insert(index, item) — вставить элемент по индексу.
- delete(item) — удалить элемент по значению.
- find(item) — найти элемент в списке.
- reverse() — обратить список.
- is_empty() — проверить, пуст ли список.
- size() — получить количество элементов.

### 5.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ ДВУСВЯЗНОГО СПИСКА

```text
Пустой список:
head -> None
tail -> None
```

```text
append(1):
head -> [None|1|None] <- tail
```

```text
append(2):
head -> [None|1|•] <--> [•|2|None] <- tail
```

```text
prepend(0):
head -> [None|0|•] <--> [•|1|•] <--> [•|2|None] <- tail
```

```text
delete(1):
head -> [None|0|•] <--> [•|2|None] <- tail
```

```text
Где:
• — указатель на соседний узел;
<--> — двунаправленная связь;
-> — односторонняя связь.
```

### 5.3. РЕАЛИЗАЦИЯ НА PYTHON

```text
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
```

![Листинг из лонгрида, с. 25](/source-figures/asd-09-source-p25-01.png)

### 5.4. СРАВНЕНИЕ С ОДНОСВЯЗНЫМ СПИСКОМ

![Рисунок или таблица из лонгрида, с. 25](/source-figures/asd-09-source-p25-02.png)

### 5.5. КОГДА ИСПОЛЬЗОВАТЬ ДВУСВЯЗНЫЙ СПИСОК

Преимущества:

- эффективные операции с обеих сторон;
- можно обходить в обе стороны;
- легко удалять узел, имея на него ссылку;
- подходит для реализации дека.

Недостатки:

- больше памяти на указатели,
- сложнее в реализации,
- нужно следить за двумя указателями.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 5, с. 22–25.*

## 6. Циклический список (Circular Linked List)

Циклический список — это вариант связного списка, где последний узел указывает на первый, образуя кольцо. Может быть как односвязным, так и двусвязным.

### 6.1. ОСНОВНЫЕ ОПЕРАЦИИ

- append(item) — добавить элемент в список.
- prepend(item) — добавить элемент в начало.
- delete(item) — удалить элемент.
- find(item) — найти элемент.
- traverse() — обойти список.
- is_empty() — проверить, пуст ли список.
- size() — получить количество элементов.

### 6.2. ВИЗУАЛИЗАЦИЯ ЦИКЛИЧЕСКОГО СПИСКА

```text
Циклический односвязный список
```

![Схема или листинг из лонгрида, с. 26](/source-figures/asd-09-source-p26-01.png)

![Схема или листинг из лонгрида, с. 26](/source-figures/asd-09-source-p26-02.png)

### 6.3. РЕАЛИЗАЦИЯ НА PYTHON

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

```

```text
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
```

```text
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

![Таблица 1. Сравнение типов связанных списков](/source-figures/asd-09-source-p30-01.png)

Таблица 1. Сравнение типов связанных списков

\*при наличии `tail`-указателя

Вывод: циклический список с `tail` оптимален по производительности и памяти.

### 6.4. ПРИМЕНЕНИЯ ЦИКЛИЧЕСКИХ СПИСКОВ

1. Карусель/слайдер в пользовательских интерфейсах
2. Round-robin-планирование в операционных системах
3. Кольцевой буфер для потоковой обработки данных
4. Игры — очерёдность ходов игроков
5. Музыкальные плейлисты с повтором

### 6.5. ПРИМЕР:ИГРА «ПЕРЕДАЙ ПРЕДМЕТ»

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
        # Обновляем current_player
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

### 6.6. ИТОГОВЫЕ РЕКОМЕНДАЦИИ

В Python связные списки — это учебный материал, а не практический инструмент. Встроенных связных списков НЕТ. Либо можно воспользоваться внешней библиотекой `llist`.

1. Односвязный список — для изучения.
2. Двусвязный список — когда нужен доступ с обеих сторон.
3. Циклический список — для циклических алгоритмов.

Золотое правило: используй встроенные структуры Python (`list`, `deque`) для продуктивной работы, а связные списки — для понимания принципов и специфических алгоритмов.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 6, с. 26–31.*

## 7. Стек (Stack)

Лонгрид ЦУ · с. 32–37.

**Определение**

Стек — это АТД, работающий по принципу LIFO (Last In, First Out — последний пришёл, первый ушёл). Можно представить стек как стопку книг: новую книгу можно положить только сверху, и взять можно также только верхнюю книгу.

### 7.1. ОСНОВНЫЕ ОПЕРАЦИИ

- push(item) — добавить элемент на вершину стека.
- pop() — удалить и вернуть элемент с вершины стека.
- peek()/top() — получить элемент с вершины без удаления.
- is_empty() — проверить, пуст ли стек.
- size() — получить количество элементов.

Примечание: peek и top — это просто разные названия одной операции. Выбери один термин и используй его последовательно в рамках проекта. В Python-сообществе чаще используется `peek()`.

### 7.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ СТЕКА

![Схема или листинг из лонгрида, с. 32](/source-figures/asd-09-source-p32-01.png)

### 7.3. РЕАЛИЗАЦИЯ НА PYTHON НА ОСНОВЕ ФИКСИРОВАННОГО МАССИВА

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

### 7.4. ЛУЧШИЙ ВАРИАНТ РЕАЛИЗАЦИИ СТЕКА

Для большинства практических задач лучшим выбором является использование встроенного `list`.

```text
# Создание стека
stack = []

# Основные операции
stack.append(item)      # push - O(1) амортизированно
item = stack.pop()      # pop - O(1)
top = stack[-1]         # peek - O(1)
size = len(stack)       # size - O(1)
stack.clear()           # clear - O(1)
```

### 7.5. СРАВНЕНИЕ ПОДХОДОВ К РЕАЛИЗАЦИИ

![Рисунок или таблица из лонгрида, с. 34](/source-figures/asd-09-source-p34-01.png)

Пояснения к колонкам

Память:

- отличная — минимальные накладные расходы, компактное хранение;
- хорошая — умеренные накладные расходы (блочная структура, метаданные);
- удовлетворительная — значительные накладные расходы на указатели.

Простота:

- очень простая — встроенные методы, минимум кода;
- простая — понятная логика, готовые решения;
- средняя — требует управления индексами и размером.

\*Амортизированно при увеличении размера \*\*Потокобезопасная, но с накладными расходами на синхронизацию

### 7.5.1. Когда использовать каждый подход?

```text
list — основной выбор:
```

- максимальная производительность,
- простота использования,
- не требуется потокобезопасность.

**Пример**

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

```text
collections.deque — альтернатива:
```

- когда нужны операции с обеих сторон,
- гарантированное $O(1)$ без амортизации,
- большие объёмы данных.

**Пример**

```python
from collections import deque

stack = deque()
stack.append(item)    # push
item = stack.pop()    # pop
```

```text
queue.LifoQueue — для многопоточности:
```

- многопоточные приложения,
- нужна потокобезопасность,
- блокирующие операции.

**Пример**

```python
import queue

stack = queue.LifoQueue()
stack.put(item)       # push (блокирующий)
item = stack.get()    # pop (блокирующий)
```

Фиксированный массив — для `embedded`-систем:

- ограниченная память,
- предсказуемое потребление ресурсов,
- критичная производительность.

> [!note]- 7.5.2. Производительность в реальных условиях
>
> Бенчмарк ($1 000 000$ операций)
>
> ![Рисунок или таблица из лонгрида, с. 36](/source-figures/asd-09-source-p36-01.png)
>
> \*Фиксированная память для `capacity = 1 000 000` \*\*Накладные расходы на синхронизацию

### 7.5.3. Итоговые рекомендации

1. По умолчанию $\to$ `list`.
2. Многопоточность $\to$ `queue.LifoQueue`.
3. Embedded-системы $\to$ фиксированный массив.
4. Специфические требования $\to$ `collections.deque`.
5. Для обучения $\to$ связный список.

Золотое правило: используй `list` до тех пор, пока не появятся специфические требования к потокобезопасности или памяти.

### 7.6. ПРИМЕНЕНИЕ СТЕКА

1. Вычисление арифметических выражений
    - Преобразование инфиксной записи в постфиксную
    - Вычисление значения постфиксных выражений
2. Проверка сбалансированности скобок
3. Рекурсивные вызовы функций
4. Обход деревьев и графов в глубину (DFS)
5. Операции отмены (Undo)в редакторах

### 7.7. ПРИМЕР:ПРОВЕРКА СБАЛАНСИРОВАННОСТИ СКОБОК

**Пример**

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

### Интерактивные примеры

```asd-widget
{
  "type": "algorithm-trace",
  "title": "Стек: последний пришёл, первый вышел",
  "summary": "Операции из § 7.2, с. 32. Вершина справа.",
  "steps": [
    {"label":"Пустой стек","cells":["∅"]},
    {"label":"push(1)","cells":[1],"active":[0]},
    {"label":"push(2)","cells":[1,2],"active":[1]},
    {"label":"push(3)","cells":[1,2,3],"active":[2]},
    {"label":"pop() → 3","cells":[1,2],"active":[1]},
    {"label":"pop() → 2","cells":[1],"active":[0]},
    {"label":"pop() → 1","cells":["∅"]}
  ]
}
```

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 7, с. 32–37.*

## 8. Очередь (Queue)

Лонгрид ЦУ · с. 37–43.

**Определение**

Очередь — это линейная структура данных, работающая по принципу FIFO (First In, First Out — первый пришёл, первый ушёл). Аналогия: обычная очередь в магазине — кто первый встал, того первого и обслуживают.

### 8.1. ОСНОВНЫЕ ОПЕРАЦИИ

- enqueue(item) — добавить элемент в конец очереди.
- dequeue() — удалить и вернуть элемент из начала очереди.
- front() — получить первый элемент без удаления.
- rear() — получить последний элемент без удаления.
- isEmpty() — проверить, пуста ли очередь.
- size() — получить количество элементов.

### 8.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ ОЧЕРЕДИ

```text
Пустая очередь: [].
```

![Схема или листинг из лонгрида, с. 38](/source-figures/asd-09-source-p38-01.png)

![Схема или листинг из лонгрида, с. 38](/source-figures/asd-09-source-p38-02.png)

![Схема или листинг из лонгрида, с. 38](/source-figures/asd-09-source-p38-03.png)

![Схема или листинг из лонгрида, с. 38](/source-figures/asd-09-source-p38-04.png)

![Схема или листинг из лонгрида, с. 38](/source-figures/asd-09-source-p38-05.png)

### 8.3. НАИВНАЯ РЕАЛИЗАЦИЯ ОЧЕРЕДИ НА PYTHON НА ОСНОВЕ СПИСКА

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

### 8.4. ЛУЧШИЙ ВАРИАНТ РЕАЛИЗАЦИИ ОЧЕРЕДИ

### 8.4.1. Рекомендация: `collections.deque`.

Для большинства практических задач лучшим выбором является использование встроенного

```text
collections.deque.
```

**Пример**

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

### 8.4.2. Сравнение подходов к реализации

![Рисунок или таблица из лонгрида, с. 40](/source-figures/asd-09-source-p40-01.png)

\*Потокобезопасная, но с накладными расходами

### 8.4.3. Когда использовать каждый подход?

```text
collections.deque — основной выбор:
```

- высокая производительность,
- не требуется потокобезопасность,
- размер очереди заранее неизвестен.

**Пример**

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

Кольцевой буфер (массив) — для высокой производительности:

- фиксированный максимальный размер,
- критичная производительность.

**Пример**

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

```text
queue.Queue — для многопоточности:
```

- многопоточные приложения;
- использование паттерна Producer — Consumer;
- требуется блокирующее поведение;
- нужны ограничения на размер.

**Пример**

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

Связный список — для обучения:

- понимание структур данных,
- кастомная логика узлов,
- специфические требования к памяти,
- академические цели.

> [!note]- 8.4.4. Производительность в реальных условиях
>
> Бенчмарк ($1 000 000$ операций)
>
> ![Рисунок или таблица из лонгрида, с. 42](/source-figures/asd-09-source-p42-01.png)
>
> \*$O(n)$ операция из-за сдвига элементов \*\*включая накладные расходы на указатели \*\*\*дополнительные расходы на thread-safety

### 8.4.5. Итоговые рекомендации

1. По умолчанию → `collections.deque`.
2. Многопоточность → `queue.Queue`.
3. Максимальная производительность →кольцевой буфер.
4. Никогда не используйте → `list` с `pop(0)`.

### 8.5. ПРИМЕНЕНИЯ ОЧЕРЕДИ

1. Планирование задач в операционных системах
2. Обработка запросов в веб-серверах
3. Обход графов в ширину (BFS)
4. Управление печатью документов
5. Моделирование реальных очередей (в банках, магазинах)

### Интерактивные примеры

```asd-widget
{
  "type": "algorithm-trace",
  "title": "Очередь: первый пришёл, первый вышел",
  "summary": "Операции из § 8.2, с. 38. Голова слева, хвост справа.",
  "steps": [
    {"label":"Пустая очередь","cells":["∅"]},
    {"label":"enqueue(A)","cells":["A"],"active":[0]},
    {"label":"enqueue(B)","cells":["A","B"],"active":[1]},
    {"label":"enqueue(C)","cells":["A","B","C"],"active":[2]},
    {"label":"dequeue() → A","cells":["B","C"],"active":[0]},
    {"label":"dequeue() → B","cells":["C"],"active":[0]}
  ]
}
```

```asd-code
{"id": "queue-code", "title": "Последовательность операций с очередью", "code": "from collections import deque\n\nqueue = deque()\nqueue.append(\"A\")\nqueue.append(\"B\")\nqueue.append(\"C\")\nprint(queue.popleft())\nprint(queue.popleft())\nprint(list(queue))\n", "expected_output": "A\nB\n['C']\n", "note": "Операции из § 8.2, с. 38, через deque, рекомендованный в § 8.4.5, с. 43."}
```

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 8, с. 37–43.*

## 9. Дек (Deque)

Лонгрид ЦУ · с. 43–53.

**Определение**

Дек (Double-ended queue, двусторонняя очередь) — это линейная структура данных, которая позволяет добавлять и удалять элементы с обеих сторон: как с начала, так и с конца. Дек объединяет функциональность стека и очереди.

### 9.1. ОСНОВНЫЕ ОПЕРАЦИИ

- add_front(item) — добавить элемент в начало.
- add_rear(item) — добавить элемент в конец.
- remove_front() — удалить и вернуть элемент из начала.
- remove_rear() — удалить и вернуть элемент из конца.
- peek_front() — получить первый элемент без удаления.
- peek_rear() — получить последний элемент без удаления.
- is_empty() — проверить, пуст ли дек.
- size() — получить количество элементов в деке.

### 9.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ ДЕКА

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-01.png)

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-02.png)

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-03.png)

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-04.png)

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-05.png)

![Схема или листинг из лонгрида, с. 44](/source-figures/asd-09-source-p44-06.png)

![Схема или листинг из лонгрида, с. 45](/source-figures/asd-09-source-p45-01.png)

![Схема или листинг из лонгрида, с. 45](/source-figures/asd-09-source-p45-02.png)

### 9.3. РЕАЛИЗАЦИЯ ДЕКА НА PYTHON НА ОСНОВЕ ДВУСВЯЗНОГО СПИСКА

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

### 9.4. ЛУЧШИЙ ВАРИАНТ РЕАЛИЗАЦИИ ДЕКА

### 9.4.1. Рекомендация: `collections.deque`.

Для большинства практических задач лучшим выбором является использование встроенного

```text
collections.deque.
```

**Пример**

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

### 9.4.2. Сравнение подходов к реализации

![Рисунок или таблица из лонгрида, с. 47](/source-figures/asd-09-source-p47-01.png)

\*Речь только о добавлении и удалении в начале или конце массива \*\*Амортизированная сложность для реализации с двумя стеками

Пояснения к колонкам

Память:

- отличная — минимальные накладные расходы, эффективное использование;
- хорошая — умеренные накладные расходы;
- удовлетворительная — значительные накладные расходы на указатели.

Простота:

- очень простая — готовое решение, минимум кода;
- простая — понятная логика реализации;
- средняя — требует понимания указателей или сложных алгоритмов;
- сложная — требует управления индексами и модульной арифметикой.

### 9.4.3. Когда использовать каждый подход?

```text
collections.deque — основной выбор:
```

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

Двусвязный список — для обучения и кастомизации:

- понимание структур данных,
- специфическая логика узлов,
- академические цели.

**Пример**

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

Кольцевой буфер — для embedded=систем:

- ограниченная память,
- фиксированный размер,
- критичная производительность.

**Пример**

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

> [!note]- 9.4.4. Производительность в реальных условиях
>
> Бенчмарк ($1 000 000$ операций)
>
> ![Рисунок или таблица из лонгрида, с. 50](/source-figures/asd-09-source-p50-01.png)
>
> \*Амортизированное время с периодическими $O(n)$ операциями \*\*$O(n)$ операции вставки/удаления в начало

### 9.4.5. Итоговые рекомендации

1. По умолчанию $\to$ `collections.deque`.
2. Embedded-системы $\to$ кольцевой буфер.
3. Для обучения $\to$ двусвязный список.
4. Специфические требования $\to$ кастомная реализация.
5. Никогда не используй $\to$ динамический массив с операциями в начале.

Золотое правило: `collections.deque` оптимален для $99\%$ случаев использования дека в Python.

### 9.5. УСТРОЙСТВО COLLECTIONS.DEQUE

```text
collections.deque реализован как двусвязный список блоков (блочная структура), а не как простой
```

массив или связный список.

Вместо выделения памяти для каждого элемента отдельно (как в обычном связном списке), deque выделяет блоки.

![Схема или листинг из лонгрида, с. 50](/source-figures/asd-09-source-p50-02.png)

![Схема или листинг из лонгрида, с. 50](/source-figures/asd-09-source-p50-03.png)

**Основные компоненты структуры**

Размер блока: `BLOCKLEN = 62 элемента` (в CPython).

Структура блока

![Схема или листинг из лонгрида, с. 51](/source-figures/asd-09-source-p51-01.png)

Основная структура deque

![Схема или листинг из лонгрида, с. 51](/source-figures/asd-09-source-p51-02.png)

**Визуальное представление дека**

![Схема или листинг из лонгрида, с. 51](/source-figures/asd-09-source-p51-03.png)

![Схема или листинг из лонгрида, с. 51](/source-figures/asd-09-source-p51-04.png)

**Преимущества блочной структуры**

![Рисунок или таблица из лонгрида, с. 52](/source-figures/asd-09-source-p52-02.png)

\*с амортизацией

**Ключевые особенности**

1. Блоки фиксированного размера (обычно $62$ элемента).
2. Двусвязный список блоков для быстрого перехода.
3. Индексы границ для отслеживания начала и конца данных.
4. Ленивое выделение памяти — новые блоки создаются по мере необходимости.
5. Эффективное использование памяти — удалённые блоки освобождаются.

Эта архитектура делает `deque` идеальным для операций добавления/удаления с концов при сохранении разумного потребления памяти!

### 9.6. РАСШИРЕННЫЕ ВОЗМОЖНОСТИ ДЕКА

![Листинг из лонгрида, с. 52](/source-figures/asd-09-source-p52-01.png)

### 9.7. ПРИМЕНЕНИЯ ДЕКА

1. Реализация стека и очереди одновременно
2. Sliding Window Maximum — нахождение максимума в скользящем окне
3. Палиндром-проверка
4. Отмена и повтор операций (Undo/Redo)
5. Веб-браузер — история посещений (назад/вперёд)
6. Буферизация ввода/вывода

### 9.8. ПРИМЕР:ПРОВЕРКА НА ПАЛИНДРОМ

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

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 9, с. 43–53.*

## 10. Очередь с приоритетом (Priority Queue)

Лонгрид ЦУ · с. 54–60.

**Определение**

Очередь с приоритетом — это АТД, в котором каждый элемент имеет связанный с ним приоритет. Элементы обслуживаются в порядке их приоритета, а не в порядке поступления. При равных приоритетах порядок может быть произвольным или определяться дополнительными критериями.

В отличие от обычной очереди (FIFO), где первый пришедший обслуживается первым, в очереди с приоритетом первым обслуживается элемент с наивысшим приоритетом, независимо от времени поступления.

### 10.1. ОСНОВНЫЕ ОПЕРАЦИИ

- insert(item, priority) — добавить элемент с указанным приоритетом.
- extract() — удалить и вернуть элемент с наивысшим приоритетом.
- peek() — получить элемент с наивысшим приоритетом без удаления.
- is_empty() — проверить, пуста ли очередь.
- size() — получить количество элементов.
- change_priority(item, new_priority) — изменить приоритет элемента.
- delete(item) — удалить конкретный элемент.

Примечание:

В некоторых реализациях используется min-heap (наименьший приоритет первым), в других — max-heap (наивысший приоритет первым). В Python по умолчанию используется min-heap.

### 10.2. ВИЗУАЛИЗАЦИЯ РАБОТЫ ОЧЕРЕДИ С ПРИОРИТЕТОМ

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-01.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-02.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-03.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-04.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-05.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-06.png)

![Схема или листинг из лонгрида, с. 55](/source-figures/asd-09-source-p55-07.png)

### 10.3. ЛУЧШИЙ ВАРИАНТ РЕАЛИЗАЦИИ ОЧЕРЕДИ С ПРИОРИТЕТОМ

### 10.3.1. Рекомендация: `heapq`.

Для большинства практических задач лучшим выбором является использование встроенного модуля `heapq`.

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

### 10.3.2. Сравнение подходов к реализации

![Таблица 2. Сравнение реализаций приоритетной очереди](/source-figures/asd-09-source-p56-01.png)

Таблица 2. Сравнение реализаций приоритетной очереди

\*амортизированная сложность

### 10.3.3. Когда использовать каждый подход?

```text
heapq — основной выбор:
```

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

**Пример**

```text
queue.PriorityQueue — для многопоточности:
```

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

**Пример**

Упорядоченный список — для малых объёмов данных:

- простая реализация;
- количество элементов $< 100$;
- редкие операции извлечения.

**Пример**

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

Неупорядоченный список — для редких извлечений:

- максимально простая реализация;
- очень быстрые вставки;
- подходит когда добавлений много, а извлечений мало.

**Пример**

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

> [!note]- 10.3.4. Производительность в реальных условиях
>
> Бенчмарк ($100 000$ операций)
>
> ![Рисунок или таблица из лонгрида, с. 59](/source-figures/asd-09-source-p59-01.png)
>
> \*Накладные расходы на синхронизацию

### 10.3.5. Итоговые рекомендации

1. По умолчанию $\to$ `heapq`.
2. Многопоточность $\to$ `queue.PriorityQueue`.
3. Малые объёмы данных $\to$ упорядоченный или неупорядоченный список (в зависимости от соотношения частоты добавлений/извлечений).
4. Никогда не используй $\to$ упорядоченный список для частых добавлений или неупорядоченный список для частых извлечений.

Золотое правило: используй `heapq` для $95\%$ задач, связанных с очередями приоритетов.

### 10.4. УСТРОЙСТВО HEAPQ

```text
heapq в Python реализует двоичную кучу (binary heap) на основе обычного списка. Куча представляет
```

собой полное двоичное дерево, где каждый родительский узел меньше или равен своим дочерним узлам (min-heap).

### 10.4.1. Свойства двоичной кучи

Структурное свойство: полное двоичное дерево (все уровни заполнены, кроме, возможно, последнего).

Свойство упорядоченности: для любого узла `i`: `heap[i]` $\le$ `heap[2i+1]` и `heap[i]` $\le$ `heap[2i+2]`$.$

### 10.4.2. Представление в массиве

![Схема или листинг из лонгрида, с. 60](/source-figures/asd-09-source-p60-02.png)

```text
Для элемента с индексом i
- Левый дочерний элемент: 2*i + 1.
- Правый дочерний элемент: 2*i + 2.
- Родительский элемент: (i-1) ∕∕2.
```

### 10.4.3. Сложность операций

![Рисунок или таблица из лонгрида, с. 60](/source-figures/asd-09-source-p60-01.png)

### 10.5. ПРИМЕНЕНИЯ ОЧЕРЕДИ С ПРИОРИТЕТОМ

1. Алгоритм Дейкстры — поиск кратчайшего пути в графе.
2. Алгоритм Хаффмана — сжатие данных.
3. Алгоритм A\* — поиск пути в играх и роботике.
4. Планирование задач — операционные системы.
5. Пирамидальная сортировка — `heapsort`.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 10, с. 54–60.*

## 11. Сводная таблица временной сложности

Лонгрид ЦУ · с. 61.

![Рисунок или таблица из лонгрида, с. 61](/source-figures/asd-09-source-p61-01.png)

\* — амортизированно для динамических массивов

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 11, с. 61.*

## 12. Выбор структуры данных в Python

Лонгрид ЦУ · с. 62.

1. Для большинства задач:
    - list — универсальная структура с хорошей производительностью;
    - collections.deque — когда нужны операции с обеих сторон;
    - heapq — для приоритетных очередей.
2. Для специфических случаев:
    - array.array — экономия памяти для примитивных типов;
    - NumPy arrays — научные вычисления;
    - queue.Queue/LifoQueue/PriorityQueue — многопоточность.
3. Избегай:
    - `list.pop(0)` — $O(n)$ операция, используй `deque.popleft()`;
    - связных списков для случайного доступа;
    - неупорядоченных структур для поиска;
    - самописных структур — если нет специфических требований.

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 12, с. 62.*

## 13. Если кратко

Каждая структура данных представляет собой инструмент, оптимизированный для определенных сценариев использования.

1. Массивы обеспечивают быстрый доступ и эффективное использование памяти.
2. Связные списки предоставляют гибкость в динамическом управлении данными.
3. Стеки идеально подходят для задач с обращением порядка и управления вложенностью.
4. Очереди незаменимы для справедливой обработки в порядке поступления .
5. Деки объединяют преимущества стеков и очередей.
6. Приоритетные очереди позволяют эффективно обрабатывать данные по важности.

Ключевые принципы выбора структуры данных:

- Анализ операций — какие операции выполняются чаще всего
- Требования к производительности — приемлемая временная сложность
- Ограничения памяти — доступный объем и эффективность использования
- Простота реализации — баланс между производительностью и сложностью

> [!note]- Источники лонгрида · с. 63
>
> 1. Кормен Т., Лейзерсон Ч., Ривест Р., Штайн К. Алгоритмы: построение и анализ. — 3-е изд. — М.: Вильямс, 2013.
>     - Фундаментальные структуры данных: массивы, связные списки, стеки, очереди
>     - Математический анализ временной сложности операций
>     - Теория двоичных куч и их применение в приоритетных очередях
>     - Амортизированный анализ динамических структур данных
> 2. Sedgewick R., Wayne K. Algorithms. — 4th Edition. — Addison-Wesley Professional, 2011.
>     - Практическая реализация базовых структур данных
> 3. Weiss M. A. Data Structures and Algorithm Analysis in C++. — 4th Edition. — Pearson, 2013.
>     - Подробное сравнение различных реализаций структур данных
>     - Анализ производительности в зависимости от размера данных
>     - Практические рекомендации по выбору структур данных
> 4. Goodrich M. T., Tamassia R. Data Structures and Algorithms in Python. — 1st Edition. — Wiley, 2013.
>     - Реализация структур данных на языке Python
>     - Особенности работы с list, deque, heapq в Python
>     - Объектно-ориентированный подход к проектированию структур данных
>     - Практические примеры и задачи
> 5. Python Software Foundation. Python Documentation: Data Structures. — docs.python.org, 2023.
>     - Официальная документация по встроенным структурам данных Python
>     - Описание модулей collections, array, heapq
>     - Рекомендации по использованию и оптимизации
>     - Примеры практического применения
> 6. Bhargava A. Y. Grokking Algorithms: An illustrated guide for programmers and other curious people. — 1st Edition. — Manning Publications, 2016.
>     - Визуальное объяснение работы основных структур данных
>     - Практические примеры использования стеков и очередей
> 7. Martelli A., Ravenscroft A., Holden S. Python in a Nutshell. — 3rd Edition. — O’Reilly Media, 2017.
>     - Подробное описание встроенных типов данных Python
>     - Производительность различных операций со структурами данных
>     - Сравнение list, tuple, deque и других структур

*Source: Лонгрид ЦУ «Алгоритмы и структуры данных 1», Недели 11–12, раздел 13, с. 62 Библиография, с. 63.*
