# Linear operators on spaces of matrices

## Column stacking and matrix operators

The vector $\operatorname{vec}(X)$ stacks the columns of $X$. Left multiplication by $A$ applies $A$ independently to every column. For $n\times m$ matrices, the matrix of $X\mapsto AX$ in this ordering is $I_m\otimes A$.

In general, $\operatorname{vec}(AXB)=(B^{\mathsf T}\otimes A)\operatorname{vec}(X)$. Thus, for $A$ of size $n\times n$ and $B$ of size $m\times m$,
$$
\operatorname{vec}(AX+XB)
=\left(I_m\otimes A+B^{\mathsf T}\otimes I_n\right)\operatorname{vec}(X).
$$
The eigenvalues of this Kronecker sum, with multiplicity, are $\lambda_i(A)+\lambda_j(B)$. Transposing $B$ leaves its eigenvalues unchanged.

*Source: Nicholas J. Higham, What Is the Kronecker Product?, Vec Operator and Kronecker Sum.* [Original source](https://nhigham.com/2020/08/25/what-is-the-kronecker-product/).

## When a Sylvester equation is invertible

The equation $AX-XB=C$ has a unique solution for every $C$ exactly when $A$ and $B$ share no eigenvalue. Reducing $A$ and $B$ to triangular form reduces the matrix equation to triangular solves. In column coordinates the coefficient matrix is $I_m\otimes A-B^{\mathsf T}\otimes I_n$. Its eigenvalues are the pairwise differences $\lambda_i(A)-\lambda_j(B)$, so invertibility is equivalent to all differences being nonzero.

*Source: Nicholas J. Higham, What Is the Sylvester Equation?, Equation (1), Schur reduction and vectorized coefficient matrix.* [Original source](https://nhigham.com/2020/09/01/what-is-the-sylvester-equation/).
