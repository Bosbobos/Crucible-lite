# Безопасная архитектура

## 1. Принципы безопасной архитектуры

Безопасность системы закладывается не после запуска, а в её архитектуре. Начнём с трёх базовых принципов, на которых держится всё остальное, и посмотрим, как каждый из них меняет схему уже знакомого интернет-магазина.

> [!note]- О тексте
> Текст составлен по слайдам лекции и семинара 4. Определения, списки, таблицы, схемы и примеры взяты со слайдов, схемы перерисованы без изменения содержания. Пояснения, которых на слайдах нет, вынесены в свёрнутые блоки «Пояснение не из слайдов».

Базовых принципов безопасности три:

- **минимальность доступа** — изоляция сетевых сегментов;
- **отказоустойчивость**;
- **мониторинг и наблюдаемость**.

### Минимальность доступа

Возьмём магазин, где все части сидят в одной сети. Пользователь проходит через вход в сервис, но ничто не мешает ему обратиться к любому компоненту напрямую. Злоумышленник может отправить запрос `AddToBacket` прямо во Front, а запрос `MakeInvoice` — прямо в Back, минуя все проверки.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · без изоляции сегментов", "title": "Все части магазина доступны снаружи", "width": 960, "height": 310, "nodes": [{"id": "user", "label": "Пользователь", "x": 10, "y": 96, "w": 110, "h": 44, "kind": "actor"}, {"id": "entry", "label": "Вход в\nсервис", "x": 140, "y": 76, "w": 130, "h": 84, "kind": "gate"}, {"id": "front", "label": "Front", "x": 310, "y": 96, "w": 110, "h": 44}, {"id": "back", "label": "Back", "x": 460, "y": 96, "w": 110, "h": 44}, {"id": "data", "label": "Data", "x": 610, "y": 88, "w": 100, "h": 60, "kind": "db"}, {"id": "fo", "label": "Front\noffice", "x": 780, "y": 16, "w": 110, "h": 50}, {"id": "bo", "label": "Back\noffice", "x": 780, "y": 166, "w": 110, "h": 50}, {"id": "r1", "label": "PUT http://mywebstore/Front/AddToBacket?product=12&amount=700", "x": 10, "y": 232, "w": 470, "h": 22, "kind": "code"}, {"id": "r2", "label": "PUT http://mywebstore/Front/MakeInvoice?backet=1&amount=500", "x": 250, "y": 276, "w": 470, "h": 22, "kind": "code"}], "edges": [{"from": "user", "to": "entry"}, {"from": "entry", "to": "front"}, {"from": "front", "to": "back"}, {"from": "back", "to": "data"}, {"from": "data", "to": "fo"}, {"from": "fo", "to": "bo"}, {"from": "bo", "to": "data"}, {"from": "r1", "to": "front", "style": "threat"}, {"from": "r2", "to": "back", "style": "threat"}], "legend": false}
```

Изоляция сетевых сегментов закрывает эту возможность. Сеть делят на сегменты: Gateway network segment, Front network segment и Back network segment, у каждого свой диапазон адресов. Снаружи доступен только API gateway, а переходы между сегментами разрешены лишь в нужную сторону. Те же два запроса теперь упираются в границы сегментов.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · изоляция сетевых сегментов", "title": "Сегменты Gateway, Front и Back", "width": 960, "height": 350, "nodes": [{"id": "user", "label": "Пользователь", "x": 10, "y": 116, "w": 110, "h": 44, "kind": "actor"}, {"id": "entry", "label": "Вход в\nсервис", "x": 135, "y": 96, "w": 120, "h": 84, "kind": "gate"}, {"id": "gw", "label": "API\ngateway", "x": 290, "y": 96, "w": 140, "h": 84, "kind": "gate"}, {"id": "front", "label": "Front", "x": 510, "y": 116, "w": 120, "h": 44}, {"id": "back", "label": "Back", "x": 740, "y": 116, "w": 120, "h": 44}, {"id": "a1", "label": "1.1.1.1/32 <->\n10.10.1.0/28", "x": 290, "y": 34, "w": 140, "h": 36, "kind": "text"}, {"id": "a2", "label": "10.10.1.0/28", "x": 510, "y": 40, "w": 120, "h": 24, "kind": "text"}, {"id": "a3", "label": "10.10.2.0/28", "x": 740, "y": 40, "w": 120, "h": 24, "kind": "text"}, {"id": "b1", "label": "", "x": 458, "y": 170, "w": 1, "h": 1, "kind": "text"}, {"id": "b2", "label": "", "x": 688, "y": 170, "w": 1, "h": 1, "kind": "text"}, {"id": "r1", "label": "PUT http://mywebstore/Front/AddToBacket?product=12&amount=700", "x": 90, "y": 262, "w": 470, "h": 22, "kind": "code"}, {"id": "r2", "label": "PUT http://mywebstore/Front/MakeInvoice?backet=1&amount=500", "x": 420, "y": 304, "w": 470, "h": 22, "kind": "code"}], "edges": [{"from": "user", "to": "entry"}, {"from": "entry", "to": "gw"}, {"from": "gw", "to": "front"}, {"from": "front", "to": "back"}, {"from": "r1", "to": "b1", "style": "threat"}, {"from": "r2", "to": "b2", "style": "threat"}], "zones": [{"label": "Gateway network segment", "x": 270, "y": 8, "w": 180, "h": 226, "tone": "plain"}, {"label": "Front network segment", "x": 470, "y": 8, "w": 200, "h": 226, "tone": "plain"}, {"label": "Back network segment", "x": 700, "y": 8, "w": 200, "h": 226, "tone": "plain"}], "legend": false}
```

> [!note]- Пояснение не из слайдов · запись адресов /32 и /28
> Число после косой черты — длина префикса сети в битах. **/32** — один конкретный адрес, например внешний адрес шлюза 1.1.1.1. **/28** — подсеть из 16 адресов: 10.10.1.0/28 охватывает адреса от 10.10.1.0 до 10.10.1.15. Запись «1.1.1.1/32 <-> 10.10.1.0/28» означает, что шлюз связывает внешний адрес с внутренней подсетью Front.

### Отказоустойчивость

Второй принцип защищает доступность. Если Front один, его отказ или перегрузка останавливает магазин. Поэтому за шлюзом ставят узел HA и несколько одинаковых копий Front — от Front01 до Front10.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · отказоустойчивость", "title": "Несколько копий Front за узлом HA", "width": 860, "height": 230, "nodes": [{"id": "user", "label": "Пользователь", "x": 10, "y": 93, "w": 110, "h": 44, "kind": "actor"}, {"id": "entry", "label": "Вход в\nсервис", "x": 140, "y": 73, "w": 120, "h": 84, "kind": "gate"}, {"id": "gw", "label": "API\ngateway", "x": 290, "y": 73, "w": 140, "h": 84, "kind": "gate"}, {"id": "ha", "label": "HA", "x": 470, "y": 78, "w": 120, "h": 74, "kind": "gate"}, {"id": "f1", "label": "Front01", "x": 680, "y": 16, "w": 130, "h": 44}, {"id": "f2", "label": "Front..", "x": 680, "y": 93, "w": 130, "h": 44}, {"id": "f3", "label": "Front10", "x": 680, "y": 170, "w": 130, "h": 44}], "edges": [{"from": "user", "to": "entry"}, {"from": "entry", "to": "gw"}, {"from": "gw", "to": "ha"}, {"from": "ha", "to": "f1"}, {"from": "ha", "to": "f2"}, {"from": "ha", "to": "f3"}]}
```

### Мониторинг и наблюдаемость

Третий принцип — видеть, что происходит. Каждый этап обработки — вход в сервис, API gateway, Front и Back — пишет в общий журнал (Logging). Тогда попытка отправить запрос в обход шлюза оставит след, и её можно будет заметить и разобрать.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · мониторинг и наблюдаемость", "title": "Все этапы обработки пишут в общий журнал", "width": 960, "height": 330, "nodes": [{"id": "user", "label": "Пользователь", "x": 10, "y": 120, "w": 110, "h": 44, "kind": "actor"}, {"id": "entry", "label": "Вход в\nсервис", "x": 140, "y": 100, "w": 120, "h": 84, "kind": "gate"}, {"id": "gw", "label": "API\ngateway", "x": 300, "y": 100, "w": 140, "h": 84, "kind": "gate"}, {"id": "front", "label": "Front", "x": 520, "y": 120, "w": 120, "h": 44}, {"id": "back", "label": "Back", "x": 760, "y": 120, "w": 120, "h": 44}, {"id": "log", "label": "Logging", "x": 10, "y": 270, "w": 940, "h": 44, "kind": "queue"}, {"id": "r1", "label": "PUT http://mywebstore/Front/AddToBacket?product=12&amount=700", "x": 250, "y": 10, "w": 470, "h": 22, "kind": "code"}, {"id": "r2", "label": "PUT http://mywebstore/Front/MakeInvoice?backet=1&amount=500", "x": 480, "y": 44, "w": 470, "h": 22, "kind": "code"}], "edges": [{"from": "user", "to": "entry"}, {"from": "entry", "to": "gw"}, {"from": "gw", "to": "front"}, {"from": "front", "to": "back"}, {"from": "entry", "to": "log", "via": [[200, 240]]}, {"from": "gw", "to": "log", "via": [[370, 240]]}, {"from": "front", "to": "log", "via": [[580, 240]]}, {"from": "back", "to": "log", "via": [[820, 240]]}, {"from": "r1", "to": "front", "style": "threat"}, {"from": "r2", "to": "back", "style": "threat"}], "legend": false}
```

### Security by design

Три базовых принципа — частный случай более общего подхода, **security by design**. Его положения такие:

- безопасность внедряется во время проектирования системы, во все стадии работы над проектом;
- предполагается, что система работает во вредоносном окружении;
- минимальные привилегии;
- многоуровневые меры безопасности и эшелонированная защита;
- уменьшение площади атаки за счёт использования только необходимых доступов;
- постоянное подтверждение: тестирование, мониторинг, совершенствование;
- security through obscurity.

> [!note]- Пояснение не из слайдов · эшелонированная защита и security through obscurity
> **Эшелонированная защита** (defense in depth) — несколько независимых рубежей, так что прорыв одного не даёт доступа ко всему. **Security through obscurity** — безопасность за счёт сокрытия устройства системы: нестандартных портов, неочевидных адресов, скрытых версий ПО. Обычно её считают дополнительной мерой, на которую нельзя полагаться в одиночку.

*Source: Лекция 4 «Безопасная архитектура», слайды 5–12.*

## 2. Сетевая модель OSI

Почти все меры защиты из этой темы работают в сети, а сетевые устройства и протоколы удобно раскладывать по уровням модели OSI/ISO. У каждого уровня свои функции, свой тип данных (PDU), свои протоколы и своё оборудование.

| Уровень (layer) | Тип данных (PDU) | Функции | Примеры | Оборудование |
|---|---|---|---|---|
| 7. Прикладной (application) | Данные | Доступ к сетевым службам | HTTP, FTP, POP3, SMTP, WebSocket | Хосты (клиенты сети), межсетевой экран |
| 6. Представления (presentation) | Данные | Представление и шифрование данных | EBCDIC, ASCII | Хосты (клиенты сети), межсетевой экран |
| 5. Сеансовый (session) | Данные | Управление сеансом связи | RPC, PAP, L2TP, gRPC | Хосты (клиенты сети), межсетевой экран |
| 4. Транспортный (transport) | Сегменты (segment) / датаграммы (datagram) | Прямая связь между конечными пунктами и надёжность | TCP, UDP, SCTP, порты | Хосты (клиенты сети), межсетевой экран |
| 3. Сетевой (network) | Пакеты (packet) | Определение маршрута и логическая адресация | IPv4, IPv6, IPsec, AppleTalk, ICMP | Маршрутизатор, сетевой шлюз, межсетевой экран |
| 2. Канальный (data link) | Биты (bit) / кадры (frame) | Физическая адресация | PPP, IEEE 802.22, Ethernet, DSL, ARP, сетевая карта | Сетевой мост, коммутатор, точка доступа |
| 1. Физический (physical) | Биты (bit) | Работа со средой передачи, сигналами и двоичными данными | USB, RJ (UTP, коаксиальный, оптоволоконный), радиоканал | Концентратор, повторитель (сетевое оборудование) |

Верхние четыре уровня (с 4-го по 7-й) называют **host layers** — их обрабатывают сами хосты. Нижние три — **media layers**, уровни среды передачи.

Модель нужна не для заучивания: работу сервисов в сети нужно знать от L2 до L7. Это сложно, но других вариантов нет. Дальше мы пройдём по уровням снизу вверх: виртуальные сети на L2 и L3, маршрутизация и трансляция адресов на L3, соединения TCP на L4 и межсетевые экраны, которые работают сразу на нескольких уровнях.

*Source: Лекция 4 «Безопасная архитектура», слайды 14, 43.*

## 3. Виртуальные сети: VLAN, VPN, VxLAN

Сегменты из первой главы не обязательно строить на отдельных кабелях и коммутаторах. Их делают виртуальными — три технологии на «V» отличаются тем, на каком уровне и в каких масштабах они это делают.

### VLAN

**VLAN** (Virtual LAN) — виртуальная локальная сеть. Компьютеры можно объединить в одну сеть независимо от того, к какому физическому коммутатору они подключены.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · VLAN", "title": "Три VLAN поверх трёх коммутаторов", "width": 760, "height": 440, "nodes": [{"id": "sw3", "label": "SW3", "x": 40, "y": 70, "w": 90, "h": 36}, {"id": "a3", "label": "A3", "x": 270, "y": 70, "w": 90, "h": 36}, {"id": "b3", "label": "B3", "x": 445, "y": 70, "w": 90, "h": 36}, {"id": "c3", "label": "C3", "x": 605, "y": 70, "w": 90, "h": 36}, {"id": "sw2", "label": "SW2", "x": 40, "y": 190, "w": 90, "h": 36}, {"id": "a2", "label": "A2", "x": 270, "y": 190, "w": 90, "h": 36}, {"id": "b2", "label": "B2", "x": 445, "y": 190, "w": 90, "h": 36}, {"id": "c2", "label": "C2", "x": 605, "y": 190, "w": 90, "h": 36}, {"id": "sw1", "label": "SW1", "x": 40, "y": 310, "w": 90, "h": 36}, {"id": "a11", "label": "A1.1", "x": 238, "y": 310, "w": 76, "h": 36}, {"id": "a12", "label": "A1.2", "x": 318, "y": 310, "w": 76, "h": 36}, {"id": "b1", "label": "B1", "x": 445, "y": 310, "w": 90, "h": 36}, {"id": "c1", "label": "C1", "x": 605, "y": 310, "w": 90, "h": 36}, {"id": "sw0", "label": "SW0", "x": 40, "y": 392, "w": 90, "h": 34}], "edges": [{"from": "sw3", "to": "a3", "arrow": false}, {"from": "sw3", "to": "b3", "arrow": false, "via": [[150, 56], [490, 56]]}, {"from": "sw3", "to": "c3", "arrow": false, "via": [[150, 46], [650, 46]]}, {"from": "sw2", "to": "a2", "arrow": false}, {"from": "sw2", "to": "b2", "arrow": false, "via": [[150, 176], [490, 176]]}, {"from": "sw2", "to": "c2", "arrow": false, "via": [[150, 166], [650, 166]]}, {"from": "sw1", "to": "a11", "arrow": false}, {"from": "sw1", "to": "a12", "arrow": false, "via": [[150, 300], [356, 300]]}, {"from": "sw1", "to": "b1", "arrow": false, "via": [[150, 296], [490, 296]]}, {"from": "sw1", "to": "c1", "arrow": false, "via": [[150, 286], [650, 286]]}, {"from": "sw0", "to": "sw3", "arrow": false, "via": [[30, 415], [30, 88]]}, {"from": "sw0", "to": "sw2", "arrow": false, "via": [[22, 409], [22, 208]]}, {"from": "sw0", "to": "sw1", "arrow": false, "via": [[14, 403], [14, 328]]}], "zones": [{"label": "VLAN10", "x": 228, "y": 8, "w": 176, "h": 354, "tone": "vlan10"}, {"label": "VLAN20", "x": 430, "y": 8, "w": 120, "h": 354, "tone": "vlan20"}, {"label": "VLAN30", "x": 590, "y": 8, "w": 120, "h": 354, "tone": "vlan30"}]}
```

На схеме три этажа, на каждом свой коммутатор (SW1, SW2, SW3), а все они подключены к общему SW0. Компьютеры при этом поделены не по этажам, а по VLAN: A1.1, A1.2, A2 и A3 входят в VLAN10, B1–B3 — в VLAN20, C1–C3 — в VLAN30. Компьютеры из разных VLAN не видят друг друга напрямую, даже если стоят на одном этаже.

Чтобы коммутаторы знали, к какому VLAN относится кадр, в Ethernet-кадр добавляют метку. Стандарт **IEEE 802.1Q** вставляет один заголовок 802.1Q между MAC-адресом отправителя и полем EtherType, стандарт **IEEE 802.1ad** — два таких заголовка подряд.

| Кадр | Поля по порядку |
|---|---|
| Обычный Ethernet | Preamble, SFD, Destination MAC, Source MAC, EtherType/Size, Payload, CRC/FCS, Inter Frame Gap |
| IEEE 802.1Q | Preamble, SFD, Destination MAC, Source MAC, **802.1Q Header**, EtherType/Size, Payload, CRC/FCS, Inter Frame Gap |
| IEEE 802.1ad | Preamble, SFD, Destination MAC, Source MAC, **802.1Q Header**, **802.1Q Header**, EtherType/Size, Payload, CRC/FCS, Inter Frame Gap |

> [!note]- Пояснение не из слайдов · что в метке 802.1Q
> Заголовок 802.1Q занимает 4 байта; главное в нём — 12-битный номер VLAN (VLAN ID), то есть до 4094 сетей. Двойная метка 802.1ad (её называют Q-in-Q) позволяет провайдеру передавать VLAN клиентов внутри своего собственного VLAN.

### VPN

**VPN** (Virtual Private Network) — виртуальная частная сеть поверх чужой, обычно публичной, сети. Типичные сценарии — Internet VPN, когда региональные офисы и удалённые пользователи подключаются к головному офису через интернет, и туннель между двумя площадками.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · VPN", "title": "Internet VPN и IPsec-туннель", "width": 960, "height": 370, "nodes": [{"id": "ro1", "label": "Regional Office", "x": 10, "y": 30, "w": 150, "h": 44, "kind": "external"}, {"id": "ro2", "label": "Regional Office", "x": 10, "y": 130, "w": 150, "h": 44, "kind": "external"}, {"id": "users", "label": "Remote / roaming users", "x": 10, "y": 240, "w": 190, "h": 44, "kind": "actor"}, {"id": "inet1", "label": "Internet", "x": 240, "y": 130, "w": 120, "h": 44, "kind": "external"}, {"id": "head", "label": "Head-office", "x": 400, "y": 130, "w": 140, "h": 44}, {"id": "inet2", "label": "Internet", "x": 715, "y": 14, "w": 130, "h": 44, "kind": "external"}, {"id": "edge", "label": "Edge", "x": 600, "y": 140, "w": 150, "h": 52, "sub": "195.211.5.123"}, {"id": "cr", "label": "Маршрутизатор клиента", "x": 800, "y": 140, "w": 150, "h": 52, "sub": "91.10.10.10"}, {"id": "dc", "label": "Облачный ЦОД", "x": 600, "y": 290, "w": 150, "h": 52, "sub": "192.168.1.0/24"}, {"id": "office", "label": "Офис клиента", "x": 800, "y": 290, "w": 150, "h": 52, "sub": "192.168.2.0/24"}], "edges": [{"from": "ro1", "to": "inet1", "arrow": false}, {"from": "ro2", "to": "inet1", "arrow": false}, {"from": "users", "to": "inet1", "arrow": false}, {"from": "inet1", "to": "head", "arrow": false}, {"from": "edge", "to": "inet2", "arrow": false}, {"from": "cr", "to": "inet2", "arrow": false}, {"from": "edge", "to": "cr", "label": "IPsec туннель", "style": "async", "both": true, "dy": 30}, {"from": "edge", "to": "dc", "arrow": false}, {"from": "cr", "to": "office", "arrow": false}], "zones": [{"label": "Internet VPN", "x": 0, "y": 0, "w": 560, "h": 300, "tone": "plain"}], "legend": false}
```

Во втором сценарии облачный ЦОД (сеть 192.168.1.0/24) и офис клиента (сеть 192.168.2.0/24) соединены через интернет. Маршрутизаторы на границах — Edge с внешним адресом 195.211.5.123 и маршрутизатор клиента с адресом 91.10.10.10 — строят между собой **IPsec-туннель**, и для внутренних сетей это выглядит как прямое соединение.

VPN бывают очень разными. Их классификация выглядит так:

- **Provider Provisioned VPN (PPVPNs)** — VPN, которые предоставляет провайдер:
  - **Site-to-Site:**
    - **Layer 1 VPNs (L1VPN)** — GMPLS;
    - **Layer 2 VPNs (L2VPN):**
      - Point-to-point (P2P) (VPWS) — L2TPv3 Based; L2 Transport-Based (AToM) — TDP/LDP/RSVP Signalled LSPs, IPsec, L2TPv3, GRE, IP-in-IP;
      - Multipoint-to-Multipoint (M2M) — Virtual Private LAN Service (VPLS), IP-only LAN Service (IPLS), 802.1Q Tunnelling (Q-in-Q); L2 Transport-Based (AToM), L2TPv3 Based;
    - **Layer 3 VPNs (L3VPN):**
      - PE-based — BGP/MPLS, Virtual Router (VR) Based;
      - CE-based — IPsec, GRE, IP-in-IP;
  - **Remote Access** — Compulsory Tunnel Mode / NAS-Initiated: L2F, PPTP, L2TPv2/v3;
- **Customer Provisioned VPNs** — VPN, которые строит сам клиент:
  - **Remote Access** — Voluntary Tunnel Mode / Client-Initiated: PPTP, L2TPv2/v3, IPsec, SSL/TLS;
  - **Site-to-Site** — IPsec, GRE, IP-in-IP.

> [!note]- Пояснение не из слайдов · как читать классификацию
> Главное деление — кто строит VPN: провайдер (PPVPN) или сам клиент (CPVPN). Дальше — что соединяется: две площадки (site-to-site) или отдельный пользователь с сетью (remote access). Для site-to-site важен уровень OSI, на котором работает VPN: L2VPN соединяет площадки так, будто они в одном Ethernet-сегменте, L3VPN — на уровне IP-маршрутизации. **PE** и **CE** — оборудование провайдера (provider edge) и клиента (customer edge): от того, на чьей стороне строится туннель, зависит, кто им управляет.

### VxLAN

**VxLAN** (Virtual Extensible Local Area Network) решает ту же задачу, что VLAN, но поверх IP-сети: исходный Ethernet-кадр целиком упаковывается в UDP-пакет. Так виртуальные L2-сети можно растягивать между площадками и делать их гораздо больше, чем позволяет VLAN.

Инкапсулированный кадр VxLAN устроен так:

| Заголовок | Размер | Поля |
|---|---|---|
| Outer Ethernet (MAC) Header | 14 байт | Outer Dest. MAC (48 бит), Outer Source MAC (48 бит), VLAN Type (16 бит, optional), Outer VLAN ID Tag (16 бит, optional), Ether Type (16 бит) |
| Outer IP Header | 20 байт | IP Header Misc. Data (72 бита), IP Protocol (8 бит), Header Check Sum (16 бит), Outer Source IP (32 бита), Outer Dest. IP (32 бита) |
| UDP Header | 8 байт | UDP Source Port (16 бит), UDP Dest. (VXLAN) Port (16 бит), UDP Length (16 бит), UDP Check Sum (16 бит) |
| VXLAN Header | 8 байт | VXLAN Flags (8 бит), Reserved (24 бита), VXLAN Network Identifier (VNI) (24 бита), Reserved (8 бит) |
| Original Inner Ethernet Frame | Header 14 байт + 4 байта + 1500 байт | Inner Dest. MAC, Inner Source MAC, Optional Ether Type, Optional Inner 802.1Q, Original Ethernet Payload |
| Frame Check Sequence (FCS) | — | Не входит в расчёт MTU |

> [!note]- Пояснение не из слайдов · зачем VNI
> Номер сети VNI занимает 24 бита — это около 16 миллионов виртуальных сетей против 4094 у VLAN. Именно поэтому VxLAN используют в больших облаках, где у каждого клиента может быть много своих сетей.

*Source: Лекция 4 «Безопасная архитектура», слайды 16–20.*

## 4. Маршрутизация, NAT и proxy

Виртуальные сети делят трафик. Теперь посмотрим, как он попадает из одной сети в другую и как по пути меняются адреса.

### Маршрутизация

**Маршрутизация** (routing) — выбор пути пакета между сетями. В примере две сети, 192.168.1.0 и 192.168.2.0, соединены двумя маршрутизаторами R1 и R2. У каждого маршрутизатора два интерфейса: Gi0/1 смотрит в локальную сеть, Gi0/2 — в сеть 192.168.12.0 между маршрутизаторами. У каждого интерфейса есть и IP-адрес, и MAC-адрес.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · маршрутизация", "title": "Два маршрутизатора между двумя сетями", "width": 860, "height": 330, "nodes": [{"id": "r1", "label": "R1", "x": 120, "y": 40, "w": 130, "h": 50}, {"id": "r2", "label": "R2", "x": 610, "y": 40, "w": 130, "h": 50}, {"id": "h1", "label": "H1", "x": 80, "y": 250, "w": 220, "h": 52, "sub": "192.168.1.1 · fa16.3e87.9c2a"}, {"id": "h2", "label": "H2", "x": 570, "y": 250, "w": 220, "h": 52, "sub": "192.168.2.2 · fa16.3e4a.f598"}], "edges": [{"from": "r1", "to": "r2", "arrow": false, "label": "Gi0/2 192.168.12.1 · fa16.3e02.83a1\nGi0/2 192.168.12.2 · fa16.3e01.0c98"}, {"from": "r1", "to": "h1", "arrow": false, "label": "Gi0/1 192.168.1.254\nfa16.3e3f.fd3c", "at": 0.45}, {"from": "r2", "to": "h2", "arrow": false, "label": "Gi0/1 192.168.2.254\nfa16.3e3c.7da4", "at": 0.45}]}
```

> [!note]- Пояснение не из слайдов · как пакет идёт от H1 к H2
> H1 видит, что адресат 192.168.2.2 не в его сети, и отправляет пакет своему шлюзу — интерфейсу R1 с адресом 192.168.1.254. R1 по таблице маршрутизации знает, что сеть 192.168.2.0 доступна через 192.168.12.2, и передаёт пакет R2, а тот доставляет его H2. IP-адреса отправителя и получателя в пакете не меняются, а MAC-адреса меняются на каждом участке: они нужны только внутри одного канального сегмента.

### NAT

**NAT** (Network Address Translation) — трансляция сетевых адресов. Хост в частной сети имеет адрес 10.0.0.1, который в интернете недоступен. Маршрутизатор с NAT подменяет адрес отправителя на свой внешний адрес 150.150.0.1, а ответ сервера переадресует обратно хосту.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · NAT", "title": "Хост в частной сети обращается к серверу в интернете", "width": 960, "height": 170, "nodes": [{"id": "host", "label": "Host", "x": 10, "y": 56, "w": 140, "h": 56, "sub": "10.0.0.1"}, {"id": "priv", "label": "Private\nNetwork", "x": 190, "y": 56, "w": 140, "h": 56, "kind": "external"}, {"id": "nat", "label": "Router + NAT", "x": 370, "y": 52, "w": 180, "h": 64, "sub": "150.150.0.1"}, {"id": "inet", "label": "Internet", "x": 590, "y": 56, "w": 130, "h": 56, "kind": "external"}, {"id": "srv", "label": "Server", "x": 760, "y": 56, "w": 180, "h": 56, "sub": "200.100.10.1"}], "edges": [{"from": "host", "to": "priv", "arrow": false}, {"from": "priv", "to": "nat", "arrow": false}, {"from": "nat", "to": "inet", "arrow": false}, {"from": "inet", "to": "srv", "arrow": false}]}
```

| Участок | Source IP | Destination IP |
|---|---|---|
| Запрос: хост → маршрутизатор | 10.0.0.1 | 200.100.10.1 |
| Запрос: маршрутизатор → сервер | **150.150.0.1** | 200.100.10.1 |
| Ответ: сервер → маршрутизатор | 200.100.10.1 | **150.150.0.1** |
| Ответ: маршрутизатор → хост | 200.100.10.1 | 10.0.0.1 |

Адреса меняются по правилам NAT. Сервер видит только внешний адрес маршрутизатора, поэтому внутренняя сеть снаружи не видна — и это тоже мера защиты.

### Proxy

**Proxy** — посредник, который сам устанавливает соединение с сервером от имени клиента. Браузер не обращается к сайту напрямую: он открывает соединение с прокси и отправляет запрос ему, а прокси открывает своё соединение с сервером, получает содержимое и возвращает его браузеру.

```asd-widget
{"type": "seq-diagram", "eyebrow": "Схема · прокси", "title": "Запрос `GET http://www.yahoo.com` через прокси", "participants": ["Browser", "Proxy", "Yahoo.com"], "gap": 280, "messages": [{"from": 0, "to": 1, "label": "TCP handshake", "both": true}, {"from": 0, "to": 1, "label": "GET http://www.yahoo.com"}, {"from": 1, "to": 2, "label": "TCP handshake", "both": true}, {"from": 1, "to": 2, "label": "GET http://www.yahoo.com"}, {"from": 2, "to": 1, "label": "Contents of http://www.yahoo.com/index.html"}, {"from": 1, "to": 2, "label": "Closing the TCP connection", "both": true}, {"from": 1, "to": 0, "label": "Contents of http://www.yahoo.com/index.html"}, {"from": 0, "to": 1, "label": "I am done"}, {"from": 0, "to": 1, "label": "Closing the TCP connection", "both": true}]}
```

Получается два независимых TCP-соединения: браузер — прокси и прокси — сервер. Поэтому прокси может проверять, фильтровать и журналировать запросы, а сервер видит не клиента, а прокси.

*Source: Лекция 4 «Безопасная архитектура», слайды 22–24.*

## 5. Безопасность сетевых соединений

Чтобы фильтровать трафик, нужно понимать, из чего состоит соединение и как оно проходит свои состояния.

### Сокет

Соединение между процессами в сети описывает **сокет**. Между локальным процессом и сетью стоит ОС, и для неё сокет задаётся шестью параметрами:

1. Protocol;
2. SRC Address;
3. SRC Port;
4. DST Address;
5. DST Port;
6. File descriptor.

Первые пять параметров — это то, что видит в каждом пакете межсетевой экран: по ним он и решает, пропускать соединение или нет.

### TCP-пакет

Заголовок TCP состоит из 32-битных слов:

| Биты 0–15 | Биты 16–31 |
|---|---|
| Source Port | Destination Port |
| Sequence Number (все 32 бита) | |
| Acknowledgment Number (все 32 бита) | |
| Data Offset, Reserved, флаги CWR, ECE, URG, ACK, PSH, RST, SYN, FIN | Window Size |
| Checksum | Urgent Pointer |
| Options | Padding |

### Установка и закрытие соединения

Соединение TCP проходит через определённые состояния. Установка — тройное рукопожатие SYN, SYN+ACK, ACK; дальше обмен данными, где каждую порцию подтверждает ACK; затем закрытие через FIN и ACK. Справа и слева от линий — состояния, в которых находятся стороны.

```asd-widget
{"type": "seq-diagram", "eyebrow": "Схема · TCP", "title": "Установка соединения, обмен данными и закрытие", "participants": ["A", "B"], "gap": 320, "messages": [{"from": 0, "to": 1, "label": "SYN", "left": "CLOSED → SYN_SENT", "right": "LISTEN"}, {"from": 1, "to": 0, "label": "SYN+ACK", "right": "SYN_RECD"}, {"from": 0, "to": 1, "label": "ACK", "left": "ESTABLISHED"}, {"from": 0, "to": 1, "label": "\"abc\""}, {"from": 1, "to": 0, "label": "ACK", "right": "ESTABLISHED"}, {"from": 0, "to": 1, "label": "\"defg\""}, {"from": 1, "to": 0, "label": "ACK"}, {"from": 0, "to": 1, "label": "\"foobar\""}, {"from": 1, "to": 0, "label": "\"hello\""}, {"from": 0, "to": 1, "label": "\"goodbye\""}, {"from": 0, "to": 1, "label": "FIN", "left": "FINWAIT_1"}, {"from": 1, "to": 0, "label": "ACK", "left": "FINWAIT_2", "right": "CLOSEWAIT"}, {"from": 1, "to": 0, "label": "FIN", "right": "LAST_ACK"}, {"from": 0, "to": 1, "label": "ACK", "left": "TIMEWAIT", "right": "CLOSED"}]}
```

Закрыть соединение можно по-разному. В первом сценарии B сразу отвечает на FIN своим FIN+ACK. Во втором B сначала подтверждает FIN, дописывает оставшиеся данные и только потом отправляет свой FIN.

```asd-widget
{"type": "seq-diagram", "eyebrow": "Схема · закрытие TCP, сценарий 1", "title": "Закрытие в три сообщения", "participants": ["A", "B"], "gap": 300, "messages": [{"from": 0, "to": 1, "label": "FIN"}, {"from": 1, "to": 0, "label": "FIN+ACK"}, {"from": 0, "to": 1, "label": "ACK"}]}
```

```asd-widget
{"type": "seq-diagram", "eyebrow": "Схема · закрытие TCP, сценарий 2", "title": "Закрытие, пока B ещё передаёт данные", "participants": ["A", "B"], "gap": 300, "messages": [{"from": 0, "to": 1, "label": "FIN"}, {"from": 1, "to": 0, "label": "ACK"}, {"from": 1, "to": 0, "label": "More DATA"}, {"from": 1, "to": 0, "label": "More DATA"}, {"from": 1, "to": 0, "label": "FIN"}, {"from": 0, "to": 1, "label": "ACK"}]}
```

Все возможные переходы между состояниями TCP собраны в одной диаграмме. Подписи на стрелках показывают, что вызывает переход (получение сегмента Recv или вызов приложения Appl) и что сторона отправляет в ответ (Send).

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · состояния TCP", "title": "Диаграмма переходов TCP", "width": 1040, "height": 610, "nodes": [{"id": "closed", "label": "CLOSED", "x": 400, "y": 14, "w": 150, "h": 36}, {"id": "listen", "label": "LISTEN", "x": 400, "y": 104, "w": 150, "h": 36}, {"id": "syn_rcvd", "label": "SYN_RCVD", "x": 40, "y": 214, "w": 150, "h": 36}, {"id": "syn_sent", "label": "SYN_SENT", "x": 740, "y": 214, "w": 150, "h": 36}, {"id": "est", "label": "ESTABLISHED", "x": 400, "y": 314, "w": 150, "h": 36}, {"id": "cw", "label": "CLOSE_WAIT", "x": 740, "y": 334, "w": 150, "h": 36}, {"id": "la", "label": "LAST_ACK", "x": 740, "y": 444, "w": 150, "h": 36}, {"id": "fw1", "label": "FIN_WAIT_1", "x": 60, "y": 444, "w": 150, "h": 36}, {"id": "closing", "label": "CLOSING", "x": 400, "y": 444, "w": 150, "h": 36}, {"id": "fw2", "label": "FIN_WAIT_2", "x": 60, "y": 554, "w": 150, "h": 36}, {"id": "tw", "label": "TIME_WAIT", "x": 400, "y": 554, "w": 150, "h": 36}], "edges": [{"from": "closed", "to": "listen", "label": "Appl: passive open\nSend: <nothing>", "dx": -70}, {"from": "closed", "to": "syn_sent", "label": "Appl: active open\nSend: SYN", "at": 0.45}, {"from": "listen", "to": "syn_rcvd", "label": "Recv: SYN\nSend: SYN,ACK", "at": 0.4, "dy": -14}, {"from": "syn_rcvd", "to": "listen", "label": "Recv: RST", "at": 0.62, "dy": 14}, {"from": "listen", "to": "syn_sent", "label": "Appl: send data\nSend: SYN", "at": 0.5}, {"from": "syn_sent", "to": "syn_rcvd", "label": "Recv: SYN\nSend: SYN,ACK", "at": 0.5}, {"from": "syn_rcvd", "to": "est", "label": "Recv: ACK\nSend: <nothing>", "at": 0.45}, {"from": "syn_sent", "to": "est", "label": "Recv: SYN,ACK\nSend: ACK", "at": 0.45}, {"from": "syn_sent", "to": "closed", "label": "Appl: close\nor timeout", "via": [[1000, 232], [1000, 32]], "at": 0.07}, {"from": "syn_rcvd", "to": "fw1", "label": "Appl: close\nSend: FIN", "via": [[115, 350]], "at": 0.55, "dx": -6}, {"from": "est", "to": "fw1", "label": "Appl: close\nSend: FIN", "at": 0.4}, {"from": "est", "to": "cw", "label": "Recv: FIN\nSend: ACK", "at": 0.5, "dy": 18}, {"from": "cw", "to": "la", "label": "Appl: close\nSend: FIN", "dx": 0}, {"from": "la", "to": "closed", "label": "Recv: ACK\nSend: <nothing>", "via": [[1015, 462], [1015, 32]], "at": 0.09}, {"from": "fw1", "to": "closing", "label": "Recv: FIN\nSend: ACK", "at": 0.45, "dy": -16}, {"from": "fw1", "to": "fw2", "label": "Recv: ACK\nSend: <nothing>"}, {"from": "fw1", "to": "tw", "label": "Recv: FIN,ACK\nSend: ACK", "at": 0.55}, {"from": "closing", "to": "tw", "label": "Recv: ACK\nSend: <nothing>", "dx": 0}, {"from": "fw2", "to": "tw", "label": "Recv: FIN\nSend: ACK"}, {"from": "tw", "to": "closed", "label": "2 MSL timeout", "via": [[1030, 572], [1030, 32]], "at": 0.12}], "zones": [{"label": "Active close", "x": 30, "y": 404, "w": 560, "h": 198, "tone": "plain"}, {"label": "Passive close", "x": 720, "y": 296, "w": 190, "h": 196, "tone": "plain"}], "legend": false}
```

> [!note]- Пояснение не из слайдов · зачем это знать для безопасности
> Межсетевой экран с отслеживанием состояния (stateful) хранит таблицу соединений и пропускает ответные пакеты только для уже установленных соединений. Многие атаки бьют именно по состояниям: SYN-флуд создаёт тысячи полуоткрытых соединений в SYN_RCVD и исчерпывает память сервера, а большое число соединений в TIME_WAIT может исчерпать свободные порты.

### FireWall

**Межсетевой экран** (FireWall) бывает разных типов, и каждый работает на своих уровнях модели OSI:

| Тип межсетевого экрана | Уровни OSI |
|---|---|
| Управляемые коммутаторы | Канальный |
| Пакетные фильтры | Сетевой, транспортный |
| Шлюзы сеансового уровня | Транспортный, сеансовый |
| Посредники прикладного уровня | Прикладной |
| Инспекторы состояния | От сетевого до прикладного |

Чем выше уровень, тем больше экран понимает о трафике: пакетный фильтр видит только адреса и порты, а посредник прикладного уровня — содержимое HTTP-запроса.

*Source: Лекция 4 «Безопасная архитектура», слайды 26–30.*

## 6. Сетевые зоны и минимальность доступа

Межсетевые экраны ставят на границах. Чтобы границы было где проводить, сеть заранее делят на зоны с разным уровнем доверия.

Типовые сетевые зоны:

- **DMZ** — «очищенный» интернет-трафик;
- **PROD** — промышленная зона;
- **TEST** — зона для тестирования (UAT Zone, Performance Testing Zone);
- **DEV** — зона разработки;
- **Secure** — зона повышенной безопасности;
- **External / Internal** — внешние и внутренние зоны;
- **Transit** — транзитная зона;
- **Management Zone** — зона администрирования.

В облаках те же идеи реализуются своими средствами:

- **VNET** — виртуальная сеть;
- **NSG** (Network security groups) — фильтруют входящий и исходящий трафик для группы хостов и сетей;
- **ASG** (Application security groups) — фильтруют трафик для приложений на интерфейсах.

### RBAC в сети

Доступ удобно выдавать не каждому пользователю по отдельности, а через роли. **RBAC** (Role-Based Access Control) — ролевой контроль доступа. Администратор назначает пользователей на роли, роли задают уровень полномочий, а разрешения выдаются конкретным ролям. Один пользователь может иметь несколько ролей, и одна роль может быть у нескольких пользователей.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · RBAC", "title": "Role-Based Access Control", "width": 880, "height": 360, "nodes": [{"id": "admin", "label": "Администратор", "x": 10, "y": 150, "w": 140, "h": 50, "kind": "actor"}, {"id": "u1", "label": "Пользователь 1", "x": 220, "y": 40, "w": 150, "h": 44, "kind": "actor"}, {"id": "r1", "label": "Роль 1", "x": 480, "y": 40, "w": 120, "h": 44}, {"id": "p1", "label": "Разрешение 1", "x": 720, "y": 40, "w": 140, "h": 44, "kind": "external"}, {"id": "u2", "label": "Пользователь 2", "x": 220, "y": 150, "w": 150, "h": 44, "kind": "actor"}, {"id": "r2", "label": "Роль 2", "x": 480, "y": 150, "w": 120, "h": 44}, {"id": "p2", "label": "Разрешение 2", "x": 720, "y": 150, "w": 140, "h": 44, "kind": "external"}, {"id": "u3", "label": "Пользователь 3", "x": 220, "y": 260, "w": 150, "h": 44, "kind": "actor"}, {"id": "r3", "label": "Роль 3", "x": 480, "y": 260, "w": 120, "h": 44}, {"id": "p3", "label": "Разрешение 3", "x": 720, "y": 260, "w": 140, "h": 44, "kind": "external"}, {"id": "c1", "label": "Пользователей\nназначают на роли", "x": 220, "y": 312, "w": 150, "h": 36, "kind": "text"}, {"id": "c2", "label": "Роли задают\nуровень полномочий", "x": 465, "y": 312, "w": 150, "h": 36, "kind": "text"}, {"id": "c3", "label": "Разрешения выдаются\nконкретным ролям", "x": 715, "y": 312, "w": 150, "h": 36, "kind": "text"}], "edges": [{"from": "admin", "to": "u1", "style": "auth"}, {"from": "p1", "to": "r1"}, {"from": "admin", "to": "u2", "style": "auth"}, {"from": "p2", "to": "r2"}, {"from": "admin", "to": "u3", "style": "auth"}, {"from": "p3", "to": "r3"}, {"from": "u1", "to": "r1"}, {"from": "u1", "to": "r2"}, {"from": "u2", "to": "r1"}, {"from": "u2", "to": "r3"}, {"from": "u3", "to": "r2"}, {"from": "u3", "to": "r3"}], "legend": false}
```

### Минимальность доступа

Всё сказанное сводится к принципу минимальности доступа, с которого начиналась тема:

- сервисы и пользователи могут ходить только туда, куда им ходить действительно нужно;
- сервисы и пользователи **не** могут ходить туда, куда им ходить действительно **нет** необходимости;
- пользователи могут ходить туда, куда хотят, если дадут «честное слово», что им туда нужно.

> [!note]- Пояснение не из слайдов · третий пункт
> Третий пункт описан с иронией: это типичная ошибка, когда доступ выдают по просьбе, не проверяя, нужен ли он на самом деле. Минимальность доступа требует обратного — доступ получают по обоснованной необходимости и отзывают, когда она проходит.

*Source: Лекция 4 «Безопасная архитектура», слайды 32–38.*

## 7. Защита сервисов

Соберём меры защиты в одну схему. Сначала об одном полезном архитектурном приёме.

**BFF** (Backend For Frontend) — отдельный слой бэкенда для каждого типа клиента. Веб-приложение и мобильное приложение ходят не напрямую в микросервисы, а каждое в свой backend-for-frontend, который уже обращается к нужным микросервисам.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · BFF", "title": "Backend For Frontend", "width": 760, "height": 320, "nodes": [{"id": "web", "label": "Web app", "x": 10, "y": 60, "w": 120, "h": 44, "kind": "actor"}, {"id": "mob", "label": "Mobile app", "x": 10, "y": 220, "w": 120, "h": 44, "kind": "actor"}, {"id": "bweb", "label": "Web app\nbackend-for-frontend", "x": 200, "y": 52, "w": 200, "h": 60}, {"id": "bmob", "label": "Mobile app\nbackend-for-frontend", "x": 200, "y": 212, "w": 200, "h": 60}, {"id": "m1", "label": "Microservice 1", "x": 560, "y": 20, "w": 160, "h": 40}, {"id": "m2", "label": "Microservice 2", "x": 560, "y": 100, "w": 160, "h": 40}, {"id": "m3", "label": "Microservice 3", "x": 560, "y": 180, "w": 160, "h": 40}, {"id": "m4", "label": "Microservice 4", "x": 560, "y": 260, "w": 160, "h": 40}], "edges": [{"from": "web", "to": "bweb"}, {"from": "mob", "to": "bmob"}, {"from": "bweb", "to": "m1"}, {"from": "bmob", "to": "m1"}, {"from": "bweb", "to": "m2"}, {"from": "bmob", "to": "m2"}, {"from": "bweb", "to": "m3"}, {"from": "bmob", "to": "m3"}, {"from": "bweb", "to": "m4"}, {"from": "bmob", "to": "m4"}], "zones": [{"label": "BFF Layer", "x": 185, "y": 14, "w": 230, "h": 290, "tone": "plain"}, {"label": "Microservices", "x": 545, "y": 0, "w": 190, "h": 316, "tone": "plain"}]}
```

> [!note]- Пояснение не из слайдов · чем BFF помогает безопасности
> Каждый BFF открывает наружу только те операции, которые нужны его клиенту, и сам собирает ответ из нескольких микросервисов. Микросервисы при этом не торчат наружу, а площадь атаки сокращается до API конкретного BFF.

В общем случае защита сервисов выстраивается цепочкой рубежей, через которые проходит запрос пользователя:

1. **Anti DDoS** — защита от DDoS-атак;
2. **FW-1** и **FW-2** — межсетевые экраны;
3. **IPS-1** и **IPS-2** — системы предотвращения вторжений;
4. **HA** и **API-GW** — отказоустойчивый вход и API-шлюз;
5. **Reverse proxy** — обратный прокси перед копиями Front (Front01 … Front99);
6. **BFF** — между Front и копиями Back (Back01 … Back99);
7. **SQL analyzer** — анализ запросов к базе, затем **HA** и **Data**, с которыми работают Front office и Back office.

Все этапы пишут в общий журнал — **Logging**.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · защита сервисов", "title": "Защита сервисов в общем случае", "width": 960, "height": 470, "nodes": [{"id": "user", "label": "Пользователь", "x": 50, "y": 10, "w": 120, "h": 36, "kind": "actor"}, {"id": "ddos", "label": "Anti\nDDoS", "x": 20, "y": 70, "w": 180, "h": 62, "kind": "gate"}, {"id": "fw1", "label": "FW-1", "x": 20, "y": 160, "w": 180, "h": 54, "kind": "gate"}, {"id": "fw2", "label": "FW-2", "x": 20, "y": 240, "w": 180, "h": 54, "kind": "gate"}, {"id": "ips1", "label": "IPS-1", "x": 20, "y": 320, "w": 180, "h": 54, "kind": "gate"}, {"id": "ips2", "label": "IPS-2", "x": 250, "y": 30, "w": 180, "h": 60, "kind": "gate"}, {"id": "ha1", "label": "HA", "x": 250, "y": 150, "w": 180, "h": 56, "kind": "gate"}, {"id": "apigw", "label": "API-GW", "x": 250, "y": 270, "w": 180, "h": 60, "kind": "gate"}, {"id": "rp", "label": "Reverse\nproxy", "x": 510, "y": 14, "w": 190, "h": 72, "kind": "gate"}, {"id": "f1", "label": "Front01", "x": 470, "y": 116, "w": 120, "h": 44}, {"id": "f99", "label": "Front99", "x": 620, "y": 116, "w": 120, "h": 44}, {"id": "bff", "label": "BFF", "x": 510, "y": 186, "w": 190, "h": 64, "kind": "gate"}, {"id": "b1", "label": "Back01", "x": 470, "y": 286, "w": 120, "h": 44}, {"id": "b99", "label": "Back99", "x": 620, "y": 286, "w": 120, "h": 44}, {"id": "sql", "label": "SQL\nanalyzer", "x": 770, "y": 16, "w": 180, "h": 64, "kind": "gate"}, {"id": "ha2", "label": "HA", "x": 770, "y": 118, "w": 180, "h": 56, "kind": "gate"}, {"id": "data", "label": "Data", "x": 810, "y": 198, "w": 100, "h": 64, "kind": "db"}, {"id": "fo", "label": "Front\noffice", "x": 770, "y": 296, "w": 86, "h": 50}, {"id": "bo", "label": "Back\noffice", "x": 866, "y": 296, "w": 86, "h": 50}, {"id": "log", "label": "Logging", "x": 20, "y": 420, "w": 920, "h": 40, "kind": "queue"}], "edges": [{"from": "user", "to": "ddos"}, {"from": "ddos", "to": "fw1"}, {"from": "fw1", "to": "fw2"}, {"from": "fw2", "to": "ips1"}, {"from": "ips1", "to": "ips2", "via": [[110, 396], [232, 396], [232, 60]]}, {"from": "ips2", "to": "ha1"}, {"from": "ha1", "to": "apigw"}, {"from": "apigw", "to": "rp", "via": [[340, 350], [452, 350], [452, 50]]}, {"from": "rp", "to": "f1"}, {"from": "rp", "to": "f99"}, {"from": "f1", "to": "bff"}, {"from": "f99", "to": "bff"}, {"from": "bff", "to": "b1"}, {"from": "bff", "to": "b99"}, {"from": "b1", "to": "sql", "via": [[530, 350], [752, 350], [752, 48]]}, {"from": "b99", "to": "sql", "via": [[680, 350], [752, 350], [752, 48]]}, {"from": "sql", "to": "ha2"}, {"from": "ha2", "to": "data"}, {"from": "data", "to": "fo"}, {"from": "data", "to": "bo"}]}
```

> [!note]- Пояснение не из слайдов · зачем рубежи дублируются
> Два межсетевых экрана и две IPS обычно ставят разных производителей или с разными наборами правил: уязвимость или ошибка настройки в одном не открывает путь через другой. **Reverse proxy** принимает соединения вместо серверов Front и распределяет их по копиям. **SQL analyzer** проверяет запросы к базе и блокирует подозрительные, например похожие на SQL-инъекцию.

*Source: Лекция 4 «Безопасная архитектура», слайды 40–41.*

## 8. Практика: сегментированная сеть интернет-магазина

Применим всё это к интернет-магазину: построим сегментированную сеть, разнесём её по нескольким ЦОДам и составим IP-план.

### Отказоустойчивость с помощью DNS

Пользователь обращается к магазину по имени: `PUT http://mywebstore.me/Front/ListOfProducts?category=1`. Имя `mywebstore.me` разрешается в несколько адресов в разных странах:

```text
host mywebstore.me
mywebstore.me has address 1.1.1.1 (USA)
mywebstore.me has address 2.2.2.2 (NL)
mywebstore.me has address 3.3.3.3 (CN)
```

Если одна площадка недоступна, клиент может обратиться к другой. Это отказоустойчивость с помощью DNS.

### Сегменты за шлюзом

Внешние адреса 1.1.1.1, 2.2.2.2 и 3.3.3.3 принадлежат API gateway. За ним — два внутренних сегмента: Front network segment (10.1.1.0/28) и Back network segment (10.1.2.0/28). Шлюз имеет адрес в каждом сегменте (10.1.1.1 и 10.1.2.1), а серверы Front и Back занимают остальные адреса своих подсетей — от .2 до .14.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · подробная схема сети", "title": "Внешние адреса и внутренние сегменты", "width": 900, "height": 270, "nodes": [{"id": "ext", "label": "external\n1.1.1.1/32\n2.2.2.2/32\n3.3.3.3/32", "x": 10, "y": 80, "w": 150, "h": 96, "kind": "external"}, {"id": "gw", "label": "API\ngateway", "x": 190, "y": 83, "w": 150, "h": 90, "kind": "gate"}, {"id": "front", "label": "Front", "x": 760, "y": 64, "w": 110, "h": 44}, {"id": "back", "label": "Back", "x": 760, "y": 194, "w": 110, "h": 44}, {"id": "i1", "label": "10.1.1.1/28", "x": 385, "y": 42, "w": 110, "h": 24, "kind": "text"}, {"id": "i2", "label": "10.1.1.2..14/28", "x": 600, "y": 42, "w": 140, "h": 24, "kind": "text"}, {"id": "i3", "label": "10.1.2.1/28", "x": 385, "y": 172, "w": 110, "h": 24, "kind": "text"}, {"id": "i4", "label": "10.1.2.2..14/28", "x": 600, "y": 172, "w": 140, "h": 24, "kind": "text"}], "edges": [{"from": "ext", "to": "gw", "arrow": false}, {"from": "gw", "to": "front", "via": [[365, 86]]}, {"from": "gw", "to": "back", "via": [[365, 216]]}], "zones": [{"label": "Front network segment · 10.1.1.0/28", "x": 370, "y": 10, "w": 520, "h": 110, "tone": "internal"}, {"label": "Back network segment · 10.1.2.0/28", "x": 370, "y": 140, "w": 520, "h": 110, "tone": "internal"}], "legend": false}
```

Каждый внешний адрес — это отдельный ЦОД со своим шлюзом и своими сегментами, а шлюзы ЦОДов связаны между собой через VPN.

```asd-widget
{"type": "arch-diagram", "eyebrow": "Схема · три ЦОДа", "title": "Три площадки, связанные VPN", "width": 880, "height": 460, "nodes": [{"id": "e1", "label": "external\n1.1.1.1/32 DC1", "x": 10, "y": 40, "w": 170, "h": 52, "kind": "external"}, {"id": "g1", "label": "API\ngateway\nDC1", "x": 220, "y": 22, "w": 150, "h": 88, "kind": "gate"}, {"id": "f1", "label": "Front network segment – DC1 – 10.1.1.0/28", "x": 420, "y": 16, "w": 440, "h": 40}, {"id": "b1", "label": "Back network segment – DC1 – 10.1.2.0/28", "x": 420, "y": 74, "w": 440, "h": 40}, {"id": "e2", "label": "external\n2.2.2.2/32 DC2", "x": 10, "y": 190, "w": 170, "h": 52, "kind": "external"}, {"id": "g2", "label": "API\ngateway\nDC2", "x": 220, "y": 172, "w": 150, "h": 88, "kind": "gate"}, {"id": "f2", "label": "Front network segment – DC2 – 10.2.1.0/28", "x": 420, "y": 166, "w": 440, "h": 40}, {"id": "b2", "label": "Back network segment – DC2 – 10.2.2.0/28", "x": 420, "y": 224, "w": 440, "h": 40}, {"id": "e3", "label": "external\n3.3.3.3/32 DC3", "x": 10, "y": 340, "w": 170, "h": 52, "kind": "external"}, {"id": "g3", "label": "API\ngateway\nDC3", "x": 220, "y": 322, "w": 150, "h": 88, "kind": "gate"}, {"id": "f3", "label": "Front network segment – DC3 – 10.3.1.0/28", "x": 420, "y": 316, "w": 440, "h": 40}, {"id": "b3", "label": "Back network segment – DC3 – 10.3.2.0/28", "x": 420, "y": 374, "w": 440, "h": 40}, {"id": "v1", "label": "VPN", "x": 250, "y": 130, "w": 90, "h": 30, "kind": "external"}, {"id": "v2", "label": "VPN", "x": 250, "y": 280, "w": 90, "h": 30, "kind": "external"}], "edges": [{"from": "e1", "to": "g1", "arrow": false}, {"from": "g1", "to": "f1", "arrow": false}, {"from": "g1", "to": "b1", "arrow": false}, {"from": "e2", "to": "g2", "arrow": false}, {"from": "g2", "to": "f2", "arrow": false}, {"from": "g2", "to": "b2", "arrow": false}, {"from": "e3", "to": "g3", "arrow": false}, {"from": "g3", "to": "f3", "arrow": false}, {"from": "g3", "to": "b3", "arrow": false}, {"from": "g1", "to": "v1", "arrow": false}, {"from": "v1", "to": "g2", "arrow": false}, {"from": "g2", "to": "v2", "arrow": false}, {"from": "v2", "to": "g3", "arrow": false}]}
```

### IP-план

Чтобы в адресах не запутаться, их строят по правилу `10.xxx.yyy.zzz`:

| Октет | Значение |
|---|---|
| xxx — номер ЦОДа (DC number) | 1 — DC1, 2 — DC2, 3 — DC3 |
| yyy — номер подсистемы (Sub system number) | 1 — Front, 2 — Back |
| zzz — номер сервера (Server number) | 1 — GW, 2 — srv1, 3 — srv2 |

Адреса шлюзов во всех сетях:

| DC | Network | HostName | IP |
|---|---|---|---|
| DC1 | External | apigw-1-e | 1.1.1.1 |
| DC2 | External | apigw-2-e | 2.2.2.2 |
| DC3 | External | apigw-3-e | 3.3.3.3 |
| DC1 | FrontNet | apigw-1-f | 10.1.1.1 |
| DC2 | FrontNet | apigw-2-f | 10.2.1.1 |
| DC3 | FrontNet | apigw-3-f | 10.3.1.1 |
| DC1 | BackNet | apigw-1-b | 10.1.2.1 |
| DC2 | BackNet | apigw-2-b | 10.2.2.1 |
| DC3 | BackNet | apigw-3-b | 10.3.2.1 |

Адреса серверов:

| DC | Network | HostName | IP |
|---|---|---|---|
| DC1 | FrontNet | frontsrv-1-1 | 10.1.1.2 |
| DC1 | FrontNet | frontsrv-1-2 | 10.1.1.3 |
| DC2 | FrontNet | frontsrv-2-1 | 10.2.1.2 |
| DC2 | FrontNet | frontsrv-2-1 | 10.2.1.3 |
| DC3 | FrontNet | frontsrv-3-1 | 10.3.1.2 |
| DC3 | FrontNet | frontsrv-3-1 | 10.3.1.3 |
| DC1 | BackNet | backsrv-1-1 | 10.1.2.2 |
| DC1 | BackNet | backsrv-1-2 | 10.1.2.3 |
| DC2 | BackNet | backsrv-2-1 | 10.2.2.2 |
| DC2 | BackNet | backsrv-2-1 | 10.2.2.3 |
| DC3 | BackNet | backsrv-3-1 | 10.3.2.2 |
| DC3 | BackNet | backsrv-3-1 | 10.4.2.3 |

> [!note]- Пояснение не из слайдов · опечатки в таблице
> Таблица перенесена как есть. По правилу IP-плана вторые серверы в DC2 и DC3 должны называться `frontsrv-2-2`, `frontsrv-3-2`, `backsrv-2-2` и `backsrv-3-2`, а последний адрес — 10.3.2.3, а не 10.4.2.3. Скорее всего, это опечатки.

*Source: Семинар 4 «Безопасная архитектура», слайды 7–14.*

## 9. Правила межсетевых экранов

Сегменты сами по себе ничего не запрещают — запрещают правила межсетевых экранов. Составим их для каждого типа хоста по принципу минимальности: разрешено только то, что нужно, всё остальное запрещено.

В таблицах `DC` обозначает номер ЦОДа, `NUM` — номер сервера, `ZZZ` — любой сервер сегмента. Направление `IN` — входящий трафик, `OUT` — исходящий, `FW` — трафик, который хост пропускает через себя из одного сегмента в другой.

### Шлюз apigw

| Hostname | Direction | Proto | SRC IP | SRC Port | DST IP | DST Port |
|---|---|---|---|---|---|---|
| apigw-DC | IN | ICMP | internet | | apigw-DC-e | |
| apigw-DC | IN | TCP | internet | * | apigw-DC-e | 443 |
| apigw-DC | IN | ICMP | frontsrv-DC-ZZZ | | apigw-1-f | |
| apigw-DC | IN | ICMP | backsrv-DC-ZZZ | | apigw-1-b | |
| apigw-DC | OUT | TCP | apigw-1-f | * | frontsrv-DC-ZZZ | 443 |
| apigw-DC | OUT | ICMP | apigw-1-f | | frontsrv-DC-ZZZ | |
| apigw-DC | OUT | ICMP | apigw-1-b | | backsrv-DC-ZZZ | |
| apigw-DC | FW | TCP | frontsrv-DC-ZZZ | * | backsrv-DC-ZZZ | 443 |
| apigw-DC | FW | ICMP | frontsrv-DC-ZZZ | | backsrv-DC-ZZZ | |
| apigw-DC | FW | ICMP | backsrv-DC-ZZZ | | frontsrv-DC-ZZZ | |

Из интернета на шлюз пускают только ICMP и HTTPS (TCP 443) на внешний адрес. Сам шлюз ходит во Front по 443, а трафик из Front в Back проходит через него транзитом.

### Серверы front

| Hostname | Direction | Proto | SRC IP | SRC Port | DST IP | DST Port |
|---|---|---|---|---|---|---|
| frontsrv-DC-NUM | IN | ICMP | apigw-1-f | | frontsrv-DC-ZZZ | |
| frontsrv-DC-NUM | IN | ICMP | backsrv-DC-ZZZ | | frontsrv-DC-ZZZ | |
| frontsrv-DC-NUM | IN | TCP | apigw-1-f | * | frontsrv-DC-ZZZ | 443 |
| frontsrv-DC-NUM | OUT | TCP | frontsrv-DC-ZZZ | * | backsrv-DC-ZZZ | 443 |
| frontsrv-DC-NUM | OUT | ICMP | frontsrv-DC-ZZZ | | apigw-1-f | |

Front принимает HTTPS только от шлюза, а сам обращается по HTTPS только к Back.

### Серверы back

| Hostname | Direction | Proto | SRC IP | SRC Port | DST IP | DST Port |
|---|---|---|---|---|---|---|
| backsrv-DC-NUM | IN | ICMP | apigw-1-b | | backsrv-DC-ZZZ | |
| backsrv-DC-NUM | IN | ICMP | frontsrv-DC-ZZZ | | backsrv-DC-ZZZ | |
| backsrv-DC-NUM | IN | TCP | frontsrv-DC-ZZZ | * | backsrv-DC-ZZZ | 443 |
| backsrv-DC-NUM | OUT | ICMP | backsrv-DC-ZZZ | | apigw-1-b | |
| backsrv-DC-NUM | OUT | ICMP | backsrv-DC-ZZZ | | frontsrv-DC-ZZZ | |

Back принимает HTTPS только от Front и сам никуда по TCP не ходит. Именно так запрос `MakeInvoice` из первой главы перестаёт быть доступен снаружи: в Back по 443 можно попасть только из сегмента Front.

> [!note]- Пояснение не из слайдов · apigw-1-f во всех ЦОДах
> В правилах адрес шлюза записан как `apigw-1-f` и `apigw-1-b` даже для обобщённого хоста `apigw-DC`. По логике таблицы здесь подразумевается шлюз своего ЦОДа — `apigw-DC-f` и `apigw-DC-b`.

### Итоги

Безопасная архитектура опирается на минимальность доступа, отказоустойчивость и наблюдаемость и проектируется с самого начала, по принципам security by design. Сеть делят на сегменты и зоны — физически или виртуально, через VLAN, VPN и VxLAN, — а на границах ставят межсетевые экраны с правилами по принципу минимальности. Чтобы правильно настроить защиту, работу сервисов в сети нужно понимать на всех уровнях, от L2 до L7.

> [!quiz] Задача: Сегментация сети микросервисов
> Сегментируйте сети микросервисов и настройте FireWall для микросервисов.
>
> Минимальный сценарий:
>
> 1. несколько сервисов могут обмениваться пакетами по сети (явное разрешение);
> 2. несколько сервисов не могут обмениваться пакетами по сети (явный запрет).

*Source: Семинар 4 «Безопасная архитектура», слайды 17–26.*
