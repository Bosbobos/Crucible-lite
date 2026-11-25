# Проекция, МНК и SVD

[Задача для начала · P-077 · Projection and residual](study-problem:P-077)

<!-- include: linalg-projections/theory#orthogonal-projection-and-residual -->

<!-- include: linalg-svd/theory -->

[Открыть полную теорию](study-material:LA-C04/theory)

## Самопроверка

> [!quiz] Знак столбца U в SVD
> Find a singular value decomposition of $A=\begin{pmatrix}4&4\\-3&3\end{pmatrix}$.
>
> > [!solution]- Ответ
> > The eigenvectors of $A^{\mathsf T}A$ are the normalized $(1,1)$ and $(1,-1)$ with eigenvalues $32,18$. These give $V$. Set $\Sigma=\operatorname{diag}(4\sqrt2,3\sqrt2)$ and use $u_i=Av_i/\sigma_i$ to obtain $U=\operatorname{diag}(1,-1)$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Singular value decomposition. SVD example, PDF с. 2–3. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/d273f75ee2552a5c3c35ccab37e5edce_MIT18_06SCF11_Ses3.5sum.pdf)

> [!quiz] Нулевое сингулярное значение
> Find the singular values of $A=\begin{pmatrix}4&3\\8&6\end{pmatrix}$.
>
> > [!solution]- Ответ
> > Here $A^{\mathsf T}A=\begin{pmatrix}80&60\\60&45\end{pmatrix}$. Its rank is one, so one eigenvalue is zero and the other is its trace $125$. The singular values are $\sqrt{125}$ and $0$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Singular value decomposition. Example with a nullspace, PDF с. 3–4. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/d273f75ee2552a5c3c35ccab37e5edce_MIT18_06SCF11_Ses3.5sum.pdf)

> [!quiz] Проекция на образ обратимой матрицы
> What is the orthogonal projection onto the column space of a square invertible matrix $A$?
>
> > [!solution]- Ответ
> > The column space is the whole space. Every vector projects to itself, so $P=I$.

*Источник задания и разбора.* Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Projections onto subspaces. Projection in higher dimensions, PDF с. 2. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/00e9c8f0eafedeab21a3d079a17ed3d8_MIT18_06SCF11_Ses2.2sum.pdf)
