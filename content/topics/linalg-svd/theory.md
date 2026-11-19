# Singular value decomposition

## Singular values and orthonormal factors

The factorization $A=U\Sigma V^T$ uses orthonormal bases for input and output. The positive entries $\sigma_i$ of the diagonal factor satisfy $Av_i=\sigma_i u_i$. The remaining basis vectors can be chosen in the nullspaces.

Since $A^TA=V(\Sigma^T\Sigma)V^T$, the columns of $V$ are eigenvectors of $A^TA$ and the singular values are square roots of its eigenvalues. To find $U$ use $AA^T$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Singular value decomposition; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/d273f75ee2552a5c3c35ccab37e5edce_MIT18_06SCF11_Ses3.5sum.pdf).
