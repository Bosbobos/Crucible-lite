# Eigenvalues, powers and symmetric matrices

## Eigenvalues and eigenspaces

For an eigenvalue $\lambda$, $Ax=\lambda x$ has a nonzero solution. Find the roots of $\det(A-\lambda I)=0$, then find the nullspace of $A-\lambda I$ for each root. The trace is the sum of the eigenvalues counted with multiplicity and the determinant is their product.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Eigenvalues and eigenvectors; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/1999c9f4accdbef05571a1014438f8dd_MIT18_06SCF11_Ses2.8sum.pdf).

## Diagonalization and powers

If $A$ has $n$ independent eigenvectors, put them in the columns of $S$. Then $AS=S\Lambda$ and $A=S\Lambda S^{-1}$, with the eigenvalues in the same order on the diagonal. The middle factors cancel in a power, giving $A^k=S\Lambda^kS^{-1}$. For each eigenvector the relation $A^kx=\lambda^kx$ also follows directly from $Ax=\lambda x$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Diagonalization and powers of A; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/d05795355f5cbe35356a4a1b39658336_MIT18_06SCF11_Ses2.9sum.pdf).

## Symmetric matrices and quadratic forms

For a real symmetric matrix, the sign of the quadratic form $x^TAx$ can be tested by its eigenvalues. Positive definiteness means $x^TAx>0$ for every $x\ne0$. For $\begin{pmatrix}a&b\\ b&c\end{pmatrix}$ it is equivalent to $a>0$ and $ac-b^2>0$. Positive semidefiniteness allows zero eigenvalues with all eigenvalues nonnegative.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Positive definite matrices and minima; PDF pp. 1.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/d163e012754258d3b374548504d8a18a_MIT18_06SCF11_Ses3.3sum.pdf).

## The spectral theorem

The eigenvalues of a real symmetric matrix are real. The eigenvectors can be chosen to be an orthonormal basis, giving $A=Q\Lambda Q^T$ with $Q^TQ=I$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Symmetric matrices and positive definiteness; PDF pp. 1.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/804ab1e53134741d2044d241b50a285e_MIT18_06SCF11_Ses3.1sum.pdf).
