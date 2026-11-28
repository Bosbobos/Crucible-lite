> [!theorem] Row operations & determinant rules
> | Property / operation | Effect on $\det A$ |
> |---|---|
> | Row exchange | Reverses sign |
> | Add multiple of another row | Unchanged |
> | Two rows coincide | $\det A = 0$ |
> | Single row (others fixed) | Linear in that row |
> | Triangular matrix | Product of diagonal entries |
>
> $$
> \begin{gathered}
> \det(AB) = \det A \det B \\[4pt]
> \det A = 0 \iff A \text{ is singular}
> \end{gathered}
> $$

> [!formula] Cofactor expansion
> Remove row $i$ and column $j$ from $A$, take the determinant of the remaining matrix, and multiply by $(-1)^{i+j}$ to obtain the cofactor $C_{ij}$. Expanding along the first row gives:
> $$
> \det A = \sum_{j=1}^n a_{1j} C_{1j}
> $$

> [!formula] Tridiagonal recurrence
> For the tridiagonal matrix of ones, only the first two entries contribute to the first-row expansion:
> $$
> |A_n| = |A_{n-1}| - |A_{n-2}|
> $$

> [!formula] Sherman–Morrison formula
> For invertible $M$ and rank-one update $\widetilde M = M + uv^T$:
> $$
> \widetilde M^{-1} = \left(I - \frac{M^{-1}uv^T}{1 + v^TM^{-1}u}\right)M^{-1}
> $$

> [!formula] Matrix determinant lemma
> For invertible $A$ and real column vectors $u, v$:
> $$
> \det(A + uv^{\mathsf T}) = \det(A)\bigl(1 + v^{\mathsf T}A^{-1}u\bigr)
> $$

> [!trap] Conditions to check
> - Linearity of the determinant holds in **each row separately**.
> - Both rank-one update formulas require the base matrix ($M$ or $A$) to be **invertible**.
> - The Sherman–Morrison formula additionally requires $1 + v^TM^{-1}u \ne 0$.
