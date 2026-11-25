# Пространства, системы и координаты

[Задача для начала · P-060 · Solving $Ax=0$](study-problem:P-060)

<!-- include: linalg-systems/theory#pivots-and-special-solutions -->

<!-- include: linalg-spaces/theory -->

<!-- include: linalg-maps/theory#matrix-of-a-linear-transformation -->

[Открыть полную теорию](study-material:LA-C01/theory)

## Самопроверка

> [!quiz] Пересечение двух прямых
> Find the solution of $2x-y=0$, $-x+2y=3$.
>
> > [!solution]- Ответ
> > The two lines meet at $(1,2)$. Substitution gives $2-2=0$ and $-1+4=3$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, The geometry of linear equations. Row Picture, PDF с. 1. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/6913aa2f37dada8fdda334168b30339b_MIT18_06SCF11_Ses1.1sum.pdf)

> [!quiz] Условие совместности
> For $\displaystyle A=\begin{pmatrix}1&2&2&2\\2&4&6&8\\3&6&8&10\end{pmatrix}$, give the condition on $b$ for $Ax=b$ to be solvable.
>
> > [!solution]- Ответ
> > The last row of $A$ is the sum of the first two. The corresponding row elimination leaves $0=b_3-b_2-b_1$. The first two rows have pivots, so the condition is precisely $b_3=b_1+b_2$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Solving Ax = b: row reduced form R. Solvability conditions on b, PDF с. 1. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/f5a74578196a8afc2fd2ba8581acb17f_MIT18_06SCF11_Ses1.8sum.pdf)

> [!quiz] Частное решение
> For $\displaystyle A=\begin{pmatrix}1&2&2&2\\2&4&6&8\\3&6&8&10\end{pmatrix}$ and $b=(1,5,6)^{\mathsf T}$, find a particular solution with free variables equal to zero.
>
> > [!solution]- Ответ
> > Setting $x_2=x_4=0$ leaves $x_1+2x_3=1$ and $2x_3=3$. A particular solution is $(-2,0,3/2,0)^{\mathsf T}$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Solving Ax = b: row reduced form R. A particular solution, PDF с. 1–2. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/f5a74578196a8afc2fd2ba8581acb17f_MIT18_06SCF11_Ses1.8sum.pdf)
