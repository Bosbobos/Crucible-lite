# Локальная геометрия и оптимизация

[Задача для начала · P-157 · Hessian classification](study-problem:P-157)

<!-- include: multivariable-fields/takeaways -->

<!-- include: multivariable-chain/takeaways -->

<!-- include: multivariable-extrema/takeaways -->

[Открыть полную теорию](study-material:MV-C01/theory)

## Самопроверка

> [!quiz] Стационарность квадратичной формы со смешанным членом
> Find the critical points of $g(x,y)=x^2+2xy-4y^2+4x-6y+4$.
>
> > [!solution]- Ответ
> > Setting $g_x=2x+2y+4$ and $g_y=2x-8y-6$ to zero gives the sole point $(-1,-1)$.

*Источник задания и разбора.* OpenStax, Example 4.38(b), CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/4-7-maxima-minima-problems#fs-id1167793263462)

> [!quiz] Гессиан и локальный минимум
> Find and classify the critical points of $f(x,y)=4x^2+9y^2+8x-36y+24$.
>
> > [!solution]- Ответ
> > The first derivatives vanish together at $(-1,2)$. The second derivative test gives a minimum since $f_{xx}=8>0$ and $f_{xx}f_{yy}-f_{xy}^2=8\cdot18>0$.

*Источник задания и разбора.* OpenStax, Example 4.39(a), CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/4-7-maxima-minima-problems#fs-id1167793524729)

> [!quiz] Абсолютные экстремумы на диске
> Find the absolute extrema of $g(x,y)=x^2+y^2+4x-6y$ on $x^2+y^2\le16$.
>
> > [!solution]- Ответ
> > The interior critical point $(-2,3)$ gives $-13$. On the boundary, $g=16+4x-6y$ has extreme values $16\pm8\sqrt{13}$. The absolute minimum is $-13$ and the maximum is $16+8\sqrt{13}$.

*Источник задания и разбора.* OpenStax, Example 4.40(b), CC BY-NC-SA 4.0. [Источник](https://openstax.org/books/calculus-volume-3/pages/4-7-maxima-minima-problems#fs-id1167793637901)
