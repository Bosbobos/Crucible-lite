> [!definition] Invariant subspace & restriction matrix
> A subspace $V$ is **invariant** under $A$ if $AV \subseteq V$. For a matrix $X$ whose columns form a basis of $V$, invariance is equivalent to:
> $$
> AX = XB
> $$
> for some square matrix $B$, which represents the restriction of $A$ to $V$.

> [!theorem] Eigenvalues from the restriction
> $$
> By = \lambda y \;\; (y \ne 0) \implies Xy \ne 0 \text{ and } A(Xy) = \lambda(Xy)
> $$

> [!theorem] Block triangular form & characteristic polynomial
> Extending a basis of $V$ to a basis of the whole space puts the matrix in block form:
> $$
> \begin{pmatrix} B & E \\ 0 & D \end{pmatrix}
> $$
> - Its characteristic polynomial factors as the product of the characteristic polynomials of $B$ and $D$.

> [!tip] Invariant complement
> - If the added basis vectors span an **invariant complement**, then $E = 0$ and the two restrictions ($B$ and $D$) can be treated separately.
