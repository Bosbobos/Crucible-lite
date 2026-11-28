> [!definition] Eigenvalues, eigenspaces & invariants
> For an eigenvalue $\lambda$, $Ax = \lambda x$ has a nonzero solution $x$.
> $$
> \begin{gathered}
> Ax = \lambda x \quad (x \ne 0) \\[4pt]
> \det(A - \lambda I) = 0
> \end{gathered}
> $$
> - Find eigenvalues as roots of $\det(A - \lambda I) = 0$, and each eigenspace as the nullspace of $A - \lambda I$.
> - The **trace** equals the sum of the eigenvalues (with multiplicity), and the **determinant** equals their product.

> [!formula] Diagonalization & powers
> When $A$ has $n$ independent eigenvectors placed in the columns of $S$ (with eigenvalues in the same order on the diagonal of $\Lambda$):
> $$
> \begin{gathered}
> AS = S\Lambda, \qquad A = S\Lambda S^{-1} \\[4pt]
> A^k = S\Lambda^k S^{-1}, \qquad A^k x = \lambda^k x
> \end{gathered}
> $$

> [!theorem] Spectral theorem
> A real symmetric matrix has **real eigenvalues** and an **orthonormal basis of eigenvectors**:
> $$
> A = Q\Lambda Q^T, \qquad Q^TQ = I
> $$

> [!theorem] Symmetric matrices & quadratic forms
> For real symmetric $A$, the sign of $x^TAx$ is tested by its eigenvalues:
> - **Positive definite:** $x^TAx > 0$ for every $x \ne 0$.
> - **Positive semidefinite:** all eigenvalues are nonnegative (zero eigenvalues allowed).
> - **For $\begin{pmatrix} a & b \\ b & c \end{pmatrix}$**, positive definiteness is equivalent to:
> $$
> a > 0 \quad \text{and} \quad ac - b^2 > 0
> $$

> [!trap] Diagonalization conditions
> - Eigenvectors must be **nonzero** ($x \ne 0$).
> - Diagonalization $A = S\Lambda S^{-1}$ requires **$n$ independent eigenvectors**, with the diagonal entries of $\Lambda$ matching the column order of $S$.
