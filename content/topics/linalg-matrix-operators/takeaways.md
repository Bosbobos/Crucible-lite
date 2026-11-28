> [!definition] Column stacking & Kronecker product identity
> The vector $\operatorname{vec}(X)$ stacks the columns of $X$. Left multiplication $X \mapsto AX$ applies $A$ independently to each column; for $n \times m$ matrices $X$:
> $$
> \begin{gathered}
> \operatorname{vec}(AX) = (I_m \otimes A)\operatorname{vec}(X) \\[4pt]
> \operatorname{vec}(AXB) = (B^{\mathsf T} \otimes A)\operatorname{vec}(X)
> \end{gathered}
> $$

> [!formula] Kronecker sum & vectorized Sylvester operator
> For an $n \times n$ matrix $A$ and an $m \times m$ matrix $B$:
> $$
> \begin{gathered}
> \operatorname{vec}(AX + XB) = \bigl(I_m \otimes A + B^{\mathsf T} \otimes I_n\bigr)\operatorname{vec}(X) \\[4pt]
> \operatorname{vec}(AX - XB) = \bigl(I_m \otimes A - B^{\mathsf T} \otimes I_n\bigr)\operatorname{vec}(X)
> \end{gathered}
> $$

> [!theorem] Eigenvalues & Sylvester invertibility
> Since transposing $B$ leaves its eigenvalues unchanged:
>
> | Operator | Vectorized matrix | Eigenvalues (with multiplicity) |
> |---|---|---|
> | $X \mapsto AX + XB$ | $I_m \otimes A + B^{\mathsf T} \otimes I_n$ | $\lambda_i(A) + \lambda_j(B)$ |
> | $X \mapsto AX - XB$ | $I_m \otimes A - B^{\mathsf T} \otimes I_n$ | $\lambda_i(A) - \lambda_j(B)$ |
>
> - The Sylvester equation $AX - XB = C$ has a **unique solution for every $C$** exactly when $A$ and $B$ share no eigenvalue (all differences $\lambda_i(A) - \lambda_j(B)$ are nonzero).

> [!tip] Triangular reduction
> - Reducing $A$ and $B$ to triangular form reduces $AX - XB = C$ to triangular solves.

> [!trap] Order of factors & shared eigenvalues
> - In $\operatorname{vec}(AXB) = (B^{\mathsf T} \otimes A)\operatorname{vec}(X)$, the right factor $B$ appears **first and transposed**.
> - Invertibility of $AX - XB = C$ requires $A$ and $B$ to have **no eigenvalue in common**.
