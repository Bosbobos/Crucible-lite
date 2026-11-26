# Графовые инварианты и быстрый подсчёт

[Задача для начала · P-203 · Раскраска при ограниченной ширине порядка вершин](study-problem:P-203)

<!-- include: discrete-graphs/takeaways -->

<!-- include: discrete-correctness/takeaways -->

<!-- include: discrete-complexity/takeaways -->

<!-- include: discrete-sorting/takeaways -->

<!-- include: discrete-probabilistic-method/takeaways -->

[Открыть полную теорию](study-material:DS-C03/theory)

## Самопроверка

> [!quiz] Положительные степени и связность
> Give a counterexample to the claim that every graph with positive degree at each vertex is connected.
>
> > [!solution]- Ответ
> > Take two disjoint edges on four vertices. Each vertex has degree one, with no path between the two components.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 8, §1, problem 1, PDF с. 1. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/09a7ad2282e4c198e03c74e342be8b2f_MIT6_042JF10_rec08_sol.pdf)

> [!quiz] Ошибка в индукции по вершинам
> A proof claims every graph of positive vertex degrees is connected by starting with a connected graph and adding one vertex that has a neighbor in it. Which induction step is unjustified?
>
> > [!solution]- Ответ
> > The construction only covers the graphs that can be obtained by that addition. It does not show that every graph of the next size with all degrees positive arises this way.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 8, §1, problem 2, PDF с. 1–2. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/09a7ad2282e4c198e03c74e342be8b2f_MIT6_042JF10_rec08_sol.pdf)

> [!quiz] Инвариант переходов
> Start with $(r,g)=(15,12)$. Moves exchange three red beads for two green ones, or swap the colors. Can $(5,5)$ be reached?
>
> > [!solution]- Ответ
> > The difference $r-g$ starts at $3$. Exchange subtracts $5$, and swapping negates the difference. Thus its residue modulo $5$ stays in $\{2,3\}$, while $(5,5)$ has difference zero.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 3, §3.1, Theorem 1, PDF с. 4, 6–7. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/53de72598d04039f51069ac2e1ac812e_MIT6_042JF10_rec03_sol.pdf)
