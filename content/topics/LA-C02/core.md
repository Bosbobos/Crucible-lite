# Определитель и структура матрицы

[Задача для начала · P-054 · A tridiagonal determinant](study-problem:P-054)

<!-- include: linalg-determinants/theory#row-operations-and-determinants -->

<!-- include: linalg-determinants/theory#cofactors-and-tridiagonal-matrices -->

<!-- include: linalg-determinants/theory#matrix-determinant-lemma -->

[Открыть полную теорию](study-material:LA-C02/theory)

## Самопроверка

> [!quiz] Знаки ненулевых перестановок
> Compute the determinant of $\begin{pmatrix}0&0&1&1\\0&1&1&0\\1&1&0&0\\1&0&0&1\end{pmatrix}$.
>
> > [!solution]- Ответ
> > The only nonzero permutations are $(4,3,2,1)$ and $(3,2,1,4)$. Their signs are opposite, so the determinant is $1-1=0$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Determinant formulas and cofactors. Example, PDF с. 2. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/cc79f04d92ee282758780bac2ec5e403_MIT18_06SCF11_Ses2.6sum.pdf)

> [!quiz] Трёхдиагональный определитель
> Find the determinant recurrence for the $n\times n$ matrix with ones on its three central diagonals and zeros elsewhere.
>
> > [!solution]- Ответ
> > Cofactor expansion along the first row gives $D_n=D_{n-1}-D_{n-2}$ for $n\ge3$, with $D_1=1$ and $D_2=0$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Determinant formulas and cofactors. Tridiagonal matrix, PDF с. 3. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/cc79f04d92ee282758780bac2ec5e403_MIT18_06SCF11_Ses2.6sum.pdf)

> [!quiz] Определитель обратной матрицы
> If $A$ is invertible, find $\det(A^{-1})$ in terms of $\det A$.
>
> > [!solution]- Ответ
> > Since $AA^{-1}=I$ and the determinant is multiplicative, $\det A\,\det(A^{-1})=1$. Hence $\det(A^{-1})=1/\det A$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Properties of determinants. Property 9, PDF с. 3. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/5dd3f8ec0a398fd74264fef3fd591f81_MIT18_06SCF11_Ses2.5sum.pdf)
