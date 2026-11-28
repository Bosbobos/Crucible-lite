> [!theorem] Orthogonal vectors & fundamental subspaces
> Vectors $x$ and $y$ are perpendicular when $x^Ty = 0$.
> $$
> \begin{gathered}
> N(A) \perp C(A^T) \qquad (\text{since } Ax = 0) \\[4pt]
> N(A^T) \perp C(A)
> \end{gathered}
> $$

> [!formula] Normal equations & projection matrix
> Writing the projection of $b$ onto $C(A)$ as $p = A\hat x$ with residual $e = b - p$ satisfying $A^Te = 0$:
> $$
> \begin{gathered}
> A^TA\hat x = A^Tb \\[4pt]
> P = A(A^TA)^{-1}A^T, \qquad p = Pb
> \end{gathered}
> $$

> [!theorem] Projection & complementary projection
> $$
> \begin{gathered}
> P^T = P, \qquad P^2 = P \\[4pt]
> e = b - p = (I - P)b
> \end{gathered}
> $$
> - $I - P$ projects onto $N(A^T)$ and $(I - P)b$ is the residual.

> [!steps] Least squares & line fitting
> - Least squares minimizes $\|Ax - b\|^2$, with fitted data vector $p = A\hat x$.
> - For a line $C + Dt$, the columns of $A$ are a column of ones and the column of observed times.

> [!trap] Independent columns required
> - The normal-equation formula $P = A(A^TA)^{-1}A^T$ requires $A$ to have **independent columns**.
