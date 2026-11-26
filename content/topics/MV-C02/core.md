# Замена координат и многомерное интегрирование

[Задача для начала · P-167 · Linear change of variables](study-problem:P-167)

<!-- include: multivariable-integration/takeaways -->

<!-- include: multivariable-gaussian-forms/takeaways -->

[Открыть полную теорию](study-material:MV-C02/theory)

## Самопроверка

> [!quiz] Полукольцо
> Describe the polar region $1\le r\le3$, $0\le\theta\le\pi$.
>
> > [!solution]- Ответ
> > The two radial boundaries are semicircles of radii 1 and 3. The angle ranges over the upper half-plane, so the region is the upper half of the annulus.

*Источник задания и разбора.* OpenStax, Example 5.24, CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/5-3-double-integrals-in-polar-coordinates#fs-id1167793583313)

> [!quiz] Интеграл на единичном диске
> Evaluate $\iint_R(1-x^2-y^2)\,dA$ for the unit disk $R$.
>
> > [!solution]- Ответ
> > In polar coordinates the integral is $\int_0^{2\pi}\int_0^1(1-r^2)r\,dr\,d\theta$. The inner integral is $1/4$, so the result is $\pi/2$.

*Источник задания и разбора.* OpenStax, Example 5.26, CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/5-3-double-integrals-in-polar-coordinates#fs-id1167794159521)

> [!quiz] Интеграл по половине кардиоиды
> Evaluate $\iint_D r^2\sin\theta\,dA$ over the upper half of the cardioid $r=1+\cos\theta$.
>
> > [!solution]- Ответ
> > Take $0\le\theta\le\pi$, $0\le r\le1+\cos\theta$. The radial integral gives $(1+\cos\theta)^4\sin\theta/4$. Integrating in $\theta$ with $u=1+\cos\theta$ gives $8/5$.

*Источник задания и разбора.* OpenStax, Example 5.28, CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/5-3-double-integrals-in-polar-coordinates#fs-id1167794070176)
