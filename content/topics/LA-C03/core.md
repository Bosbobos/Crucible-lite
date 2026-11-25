# Спектр, формы и операторы

[Задача для начала · P-202 · Матричное уравнение с единицей в правой части](study-problem:P-202)

<!-- include: linalg-spectrum/theory#eigenvalues-and-eigenspaces -->

<!-- include: linalg-invariant-subspaces/theory -->

<!-- include: linalg-matrix-operators/theory -->

[Открыть полную теорию](study-material:LA-C03/theory)

## Самопроверка

> [!quiz] Инвариантность ядра
> Let $T$ be a linear operator on $V$. Show that $\ker T$ is invariant under $T$.
>
> > [!solution]- Ответ
> > For $v\in\ker T$, we have $Tv=0$ and $0\in\ker T$. Thus $T(\ker T)\subseteq\ker T$.

*Источник задания и разбора.* §5A, example 5.4, печатная с. 133. Sheldon Axler, Linear Algebra Done Right, 4th ed., CC BY-NC 4.0. [Источник](https://linear.axler.net/LADR4e.pdf)

> [!quiz] Инвариантность образа
> Let $T$ be a linear operator on $V$. Show that $\operatorname{range}T$ is invariant under $T$.
>
> > [!solution]- Ответ
> > For $v\in\operatorname{range}T$, $v\in V$, hence $Tv\in\operatorname{range}T$.

*Источник задания и разбора.* §5A, example 5.4, печатная с. 133. Sheldon Axler, Linear Algebra Done Right, 4th ed., CC BY-NC 4.0. [Источник](https://linear.axler.net/LADR4e.pdf)

> [!quiz] Одномерное подпространство
> For $v\ne0$, what equation for $Tv$ is equivalent to invariance of $\operatorname{span}\{v\}$?
>
> > [!solution]- Ответ
> > Invariance implies $Tv=\lambda v$ because $Tv$ belongs to the span. Conversely, $Tv=\lambda v$ makes the whole span invariant by linearity.

*Источник задания и разбора.* §5A, text immediately preceding Definition 5.5, печатная с. 134. Sheldon Axler, Linear Algebra Done Right, 4th ed., CC BY-NC 4.0. [Источник](https://linear.axler.net/LADR4e.pdf)
