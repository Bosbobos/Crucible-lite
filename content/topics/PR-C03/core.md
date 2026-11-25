# Матожидание, индикаторы и ковариация

[Задача для начала · P-040 · Distinct faces in ten rolls](study-problem:P-040)

<!-- include: bh-expectation/theory#4-2-linearity-of-expectation -->

<!-- include: bh-expectation/theory#4-4-indicator-random-variables-and-the-fundamental-bridge -->

[Открыть полную теорию](study-material:PR-C03/theory)

## Самопроверка

```vault-exercise
{"primer": "E-Var", "kind": "ask", "id": "lin-micro", "tag": "⚡ Микрозадача · 1 мин", "q": "$X$ — число орлов в 10 бросках монеты, $Y$ — число шестёрок в 12 бросках кубика. Найдите $E(3X-2Y+1)$.", "ans": 12, "explain": "$E X=10\\cdot\\frac12=5$, $E Y=12\\cdot\\frac16=2$ (каждый бросок вносит в среднее свою вероятность — это уже приём 2). $3\\cdot5-2\\cdot2+1=12$."}
```

*Источник задания и разбора.* vault-expectation/core, lin-micro

```vault-exercise
{"primer": "E-Var", "kind": "ask", "id": "ind-micro", "tag": "⚡ Микрозадача · 2 мин", "q": "Из колоды в 52 карты берут 5 карт. Сколько в среднем среди них тузов?", "ans": "5/13", "show": "$\\frac5{13}\\approx0.385$", "explain": "Индикатор «$k$-я взятая карта — туз», $k=1,\\dots,5$. Каждая отдельная взятая карта — туз с вероятностью $\\frac4{52}=\\frac1{13}$ (зависимость между картами для матожидания не важна). $E X=5\\cdot\\frac1{13}$. Другой способ: индикаторы по четырём тузам, «туз попал в руку» с вероятностью $\\frac5{52}$: $4\\cdot\\frac5{52}=\\frac5{13}$."}
```

*Источник задания и разбора.* vault-expectation/core, ind-micro

```vault-exercise
{"primer": "E-Var", "kind": "ask", "id": "sym-micro", "tag": "⚡ Микрозадача · 2 мин", "q": "Числа $1,\\dots,10$ случайно переставили. **Спуск** — место $i\\in\\{1,\\dots,9\\}$, где $a_i>a_{i+1}$. Сколько в среднем спусков?", "ans": 4.5, "explain": "Индикаторы по 9 стыкам $(i,i+1)$. Для каждого стыка два значения $a_i,a_{i+1}$ равновероятно стоят в любом из двух порядков, поэтому $P(a_i>a_{i+1})=\\frac12$. $E X=9\\cdot\\frac12=4.5$."}
```

*Источник задания и разбора.* vault-expectation/core, sym-micro
