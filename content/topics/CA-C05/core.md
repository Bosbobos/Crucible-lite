# Ряды, суммы и рекуррентные оценки

[Задача для начала · P-188 · Телескопический ряд и частичные суммы](study-problem:P-188)

<!-- include: calculus-sequences/takeaways -->

<!-- include: calculus-power-series/takeaways -->

<!-- include: calculus-integral-estimates/takeaways -->

[Открыть полную теорию](study-material:CA-C05/theory)

## Самопроверка

> [!quiz] Треугольная область индексов
> With $H_k=\sum_{j=1}^k1/j$, change the order in $\sum_{k=1}^n H_k$ and simplify in terms of $H_n$.
>
> > [!solution]- Ответ
> > The pairs satisfy $1\le j\le k\le n$. Thus the sum is $\sum_{j=1}^n(n-j+1)/j=(n+1)H_n-n$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 12, §2, Harmonic Sums, reversal of summation, PDF с. 6–7. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/0500ce233605828a0c556c282353e0af_MIT6_042JF10_rec12_sol.pdf)

> [!quiz] Осциллирующие частичные суммы
> Use the partial sums to determine whether $\sum_{n=1}^\infty(-1)^n$ converges.
>
> > [!solution]- Ответ
> > The partial sums are $-1$ for odd indices and $0$ for even indices. Since the partial sums have no limit, the series diverges.

*Источник задания и разбора.* OpenStax, Example 5.7(b), CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series#fs-id1169738068351)

> [!quiz] Геометрический ряд со сменой знака
> Determine convergence and the sum of $\sum_{n=1}^\infty(-3)^{n+1}/4^{n-1}$.
>
> > [!solution]- Ответ
> > The first term is $9$ and the ratio is $-3/4$. The series converges to $9/(1+3/4)=36/7$.

*Источник задания и разбора.* OpenStax, Example 5.9(a), CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-2/pages/5-2-infinite-series#fs-id1169738194429)
