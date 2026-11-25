# Системы и фазовая картина

[Задача для начала · P-094 · Companion matrix and independent real solutions](study-problem:P-094)

<!-- include: ode-systems/theory#the-companion-matrix -->

<!-- include: ode-systems/theory#phase-portraits-from-trace-and-determinant -->

[Открыть полную теорию](study-material:OD-C03/theory)

## Самопроверка

> [!quiz] Устойчивое и неустойчивое направления
> For $x^\prime=y$, $y^\prime=x$, find the two straight-line directions and determine which one decays.
>
> > [!solution]- Ответ
> > The eigenvectors $(1,1)$ and $(1,-1)$ correspond to eigenvalues $1$ and $-1$. Therefore the first line grows and the second decays toward the saddle at the origin.

*Источник задания и разбора.* MIT 18.03SC Differential Equations, Fall 2011, Sketching the Basic Linear Systems, Examples 1, 2 and 4. Example 1, PDF с. 1–2. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/f64bc0fdfcaadca3185bc1cfa495e199_MIT18_03SCF11_s34_2text.pdf)

> [!quiz] Устойчивый узел
> Find the trajectories of $x^\prime=-x$, $y^\prime=-2y$ for $x\ne0$.
>
> > [!solution]- Ответ
> > The solutions are $x=c_1e^{-t}$, $y=c_2e^{-2t}$. Eliminating $t$ yields $y=cx^2$. Motion is toward the origin, an asymptotically stable node.

*Источник задания и разбора.* MIT 18.03SC Differential Equations, Fall 2011, Sketching the Basic Linear Systems, Examples 1, 2 and 4. Example 2, PDF с. 2–3. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/f64bc0fdfcaadca3185bc1cfa495e199_MIT18_03SCF11_s34_2text.pdf)

> [!quiz] Замкнутые траектории
> Describe the trajectories and direction of motion for $x^\prime=y$, $y^\prime=-x$.
>
> > [!solution]- Ответ
> > From $dy/dx=-x/y$ obtain $x^2+y^2=C$. Away from the equilibrium these are circles. At a point $(x,0)$ on the positive $x$-axis the motion is downward, so the direction is clockwise.

*Источник задания и разбора.* MIT 18.03SC Differential Equations, Fall 2011, Sketching the Basic Linear Systems, Examples 1, 2 and 4. Example 4, PDF с. 3–4. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/f64bc0fdfcaadca3185bc1cfa495e199_MIT18_03SCF11_s34_2text.pdf)
