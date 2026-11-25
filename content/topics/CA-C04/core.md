# Интеграл: вычисление, сходимость и параметр

[Задача для начала · P-049 · Gamma and Gaussian integrals](study-problem:P-049)

<!-- include: calculus-integration/theory#substitution-and-integration-by-parts -->

<!-- include: calculus-improper/theory -->

<!-- include: calculus-parameter-integrals/theory#differentiating-under-the-integral-sign -->

[Открыть полную теорию](study-material:CA-C04/theory)

## Самопроверка

> [!quiz] Параметр в экспоненте
> For $t>0$, make a substitution to evaluate $\int_0^\infty e^{-tx}\,dx$.
>
> > [!solution]- Ответ
> > Set $u=tx$. The result is $t^{-1}\int_0^\infty e^{-u}\,du=1/t$.

*Источник задания и разбора.* §2, eq. (2.3), PDF с. 2. Keith Conrad, Differentiating under the Integral Sign. [Источник](https://kconrad.math.uconn.edu/blurbs/analysis/diffunderint.pdf)

> [!quiz] Дифференцирование при бесконечном пределе
> Differentiate $\int_0^\infty e^{-tx}\,dx=1/t$ with respect to $t>0$ and use the result to obtain $\int_0^\infty xe^{-tx}\,dx$.
>
> > [!solution]- Ответ
> > Near a fixed $t>0$, use a lower bound $t\ge c>0$. The partial derivative has absolute value bounded by $xe^{-cx}$, which is integrable. Thus $-\int_0^\infty xe^{-tx}\,dx=-1/t^2$.

*Источник задания и разбора.* §2, eq. (2.4), and §12, Table 2, PDF с. 2 and 16. Keith Conrad, Differentiating under the Integral Sign. [Источник](https://kconrad.math.uconn.edu/blurbs/analysis/diffunderint.pdf)

> [!quiz] Площадь с бесконечной границей
> Is the area between $f(x)=1/x$ and the $x$-axis over $[1,\infty)$ finite?
>
> > [!solution]- Ответ
> > The integral up to $t$ is $\log t-\log 1=\log t$. Its limit is infinite, so the area is infinite.

*Источник задания и разбора.* OpenStax, Example 3.47, CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-2/pages/3-7-improper-integrals#fs-id1165043428127)
