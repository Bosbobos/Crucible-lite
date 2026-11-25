# Распределение как модель случайной величины

[Задача для начала · P-073 · Distribution of the first Heads](study-problem:P-073)

<!-- include: bh-random-variables/theory#3-6-cumulative-distribution-functions -->

<!-- include: bh-continuous-distributions/theory#5-1-probability-density-functions -->

[Открыть полную теорию](study-material:PR-C02/theory)

## Самопроверка

> [!quiz] Распределение суммы двух кубиков
> We roll two fair six-sided dice. Let $T=X+Y$ be the total, where $X$ and $Y$ are the individual rolls. Find the PMF of $T$.
>
> > [!solution]- Solution
> > The sample space has 36 equally likely ordered pairs. Counting pairs with each sum gives
> > $$
> > \begin{aligned}
> > P(T=2)=P(T=12)&=1/36,\\
> > P(T=3)=P(T=11)&=2/36,\\
> > P(T=4)=P(T=10)&=3/36,\\
> > P(T=5)=P(T=9)&=4/36,\\
> > P(T=6)=P(T=8)&=5/36,\\
> > P(T=7)&=6/36.
> > \end{aligned}
> > $$
> > For other values of $t$, $P(T=t)=0$.

*Источник задания и разбора.* [bh-random-variables](study-material:bh-random-variables/theory#3-2-sum-of-die-rolls)

> [!quiz] Вероятность для нормальной величины
> Let $X\sim N(-1,4)$. What is $P(|X|<3)$, exactly in terms of $\Phi$ and approximately?
>
> > [!solution]- Solution
> > Standardize with $Z=(X+1)/2$. Then
> > $$
> > P(|X|<3)=P(-1<Z<2)=\Phi(2)-\Phi(-1)\approx0.8186.
> > $$
> > The 68–95–99.7% rule gives the quick approximation $0.68+(0.95-0.68)/2=0.815$.

*Источник задания и разбора.* [bh-continuous-distributions](study-material:bh-continuous-distributions/theory#5-4-location-scale-and-standardization)

> [!quiz] Сумма и разность нормальных величин
> Let $X,Y$ be independent standard Normal random variables. Find the joint distribution of $(X+Y,X-Y)$.
>
> > [!solution]- Solution
> > The vector $(X+Y,X-Y)$ is Bivariate Normal. Also,
> > $$
> > \operatorname{Cov}(X+Y,X-Y)=\operatorname{Var}(X)-\operatorname{Cov}(X,Y)+\operatorname{Cov}(Y,X)-\operatorname{Var}(Y)=0.
> > $$
> > Thus the sum and difference are independent. Both have distribution $N(0,2)$.

*Источник задания и разбора.* [bh-joint-distributions](study-material:bh-joint-distributions/theory#7-5-multivariate-normal)
