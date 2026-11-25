# Выбор замены в уравнении первого порядка

[Задача для начала · P-089 · RC circuit and characteristic time](study-problem:P-089)

<!-- include: ode-linear-first-order/theory#integrating-factors-and-initial-values -->

<!-- include: ode-bernoulli-equations/theory -->

[Открыть полную теорию](study-material:OD-C01/theory)

## Самопроверка

> [!quiz] Начальная задача с разделением
> $y'=y^2$, $y(0)=1$. Найдите решение и интервал существования.
>
> > [!solution]- Ответ
> > Разделяющееся: $-\frac1y=x+C$, $C=-1$: $y=\dfrac1{1-x}$ на $(-\infty,1)$.

*Источник задания и разбора.* [Уравнения первого порядка](study-material:vault-first-order/core), вопрос 1.

> [!quiz] Линейное уравнение при положительном x
> $xy'-y=x^2$, $x>0$.
>
> > [!solution]- Ответ
> > Линейное: $y'-\frac yx=x$, $\mu=\frac1x$, $\left(\frac yx\right)'=1$: $y=x^2+Cx$.

*Источник задания и разбора.* [Уравнения первого порядка](study-material:vault-first-order/core), вопрос 2.

> [!quiz] Правая часть зависит от отношения
> $y'=\dfrac yx+\tan\dfrac yx$, $x>0$.
>
> > [!solution]- Ответ
> > Однородное: $v+xv'=v+\tan v$, $\frac{\cos v}{\sin v}dv=\frac{dx}x$: $\sin\dfrac yx=Cx$.

*Источник задания и разбора.* [Уравнения первого порядка](study-material:vault-first-order/core), вопрос 3.
