# Orthogonality, projections and least squares

## Orthogonal subspaces

The dot product $x^Ty$ is zero when $x$ and $y$ are perpendicular. The nullspace is perpendicular to the row space because $Ax=0$ means that $x$ has zero dot product with every row. Similarly $N(A^T)$ is perpendicular to $C(A)$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Orthogonal vectors and subspaces; PDF pp. 1.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/fdce42d9c8d8dc4eac7a9db3c1978e18_MIT18_06SCF11_Ses2.1sum.pdf).

## Orthogonal projection and residual

Write the projection of $b$ onto $C(A)$ as $p=A\hat x$. The residual $e=b-p$ must be perpendicular to each column, so $A^Te=0$. With independent columns the normal equations give

$$
A^TA\hat x=A^Tb,\qquad P=A(A^TA)^{-1}A^T.
$$

Then $p=Pb$, $P^T=P$, and $P^2=P$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Projections onto subspaces; PDF pp. 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/00e9c8f0eafedeab21a3d079a17ed3d8_MIT18_06SCF11_Ses2.2sum.pdf).

## Least squares line fitting

The matrix $I-P$ projects onto $N(A^T)$ and $(I-P)b$ is the residual. Least squares minimizes $\|Ax-b\|^2$. For a line of the form $C+Dt$, the columns of $A$ are a column of ones and the column of observed times. The fitted data form the vector $p=A\hat x$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Projection matrices and least squares; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/198bde3a6536b62989b6cc09495575c1_MIT18_06SCF11_Ses2.3sum.pdf).
