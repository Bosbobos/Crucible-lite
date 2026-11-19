# Subspaces, independence and bases

## Span, independence and bases

Vectors span a space if all vectors of that space can be written as their linear combinations. They are independent if the only linear combination yielding zero uses all zero coefficients. A basis spans the space and is independent. The dimension is the number of vectors in a basis.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Independence, basis and dimension; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/0bbc30e3f1d7933ea07a2d2e9ab050d9_MIT18_06SCF11_Ses1.9sum.pdf).

## Four fundamental subspaces

An $m\times n$ matrix $A$ has column space $C(A)$ in $\mathbb R^m$ and nullspace $N(A)$ in $\mathbb R^n$. The row space is $C(A^T)$ in $\mathbb R^n$, and the left nullspace is $N(A^T)$ in $\mathbb R^m$.

The pivot columns of the original $A$ give a basis of $C(A)$. The nonzero rows of its echelon form give a basis of the row space. Both dimensions are $r$, the rank. The nullspace has dimension $n-r$, and the left nullspace has dimension $m-r$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, The four fundamental subspaces; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/62a9db9eeab190694d40afe4734068ca_MIT18_06SCF11_Ses1.10sum.pdf).
