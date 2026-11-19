# Determinants and rank-one changes

## Row operations and determinants

A row exchange reverses the sign of the determinant. Adding a multiple of another row leaves it fixed. It is linear in each row separately and is zero when two rows coincide. For a triangular matrix, multiply the diagonal entries. Also $\det(AB)=\det A\det B$, and $\det A$ is zero exactly when $A$ is singular.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Properties of determinants; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/5dd3f8ec0a398fd74264fef3fd591f81_MIT18_06SCF11_Ses2.5sum.pdf).

## Cofactors and tridiagonal matrices

Remove row $i$ and column $j$ from $A$, take the determinant of the remaining matrix, and multiply by $(-1)^{i+j}$ to obtain the cofactor $C_{ij}$. Expanding along the first row gives $\det A=\sum_{j=1}^n a_{1j}C_{1j}$.

For the tridiagonal matrix of ones in the lecture, only the first two entries contribute to this expansion. The minors reduce the determinant to the recurrence $|A_n|=|A_{n-1}|-|A_{n-2}|$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Determinant formulas and cofactors; PDF pp. 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/cc79f04d92ee282758780bac2ec5e403_MIT18_06SCF11_Ses2.6sum.pdf).

## Rank-one updates

A matrix of rank one can be written $uv^T$. For invertible $M$ put $\widetilde M=M+uv^T$. The Sherman–Morrison formula gives the inverse when $1+v^TM^{-1}u\ne0$,

$$
\widetilde M^{-1}
=\left(I-\frac{M^{-1}uv^T}{1+v^TM^{-1}u}\right)M^{-1}.
$$

*Source: MIT OCW 15.094J, Working with the Basis Inverse, §§3.1–3.2; PDF pp. 4.* [Original source](https://ocw.mit.edu/courses/15-094j-systems-optimization-models-and-computation-sma-5223-spring-2004/1b3a1b6d03110705039c24a39a037f83_basis_art_revise.pdf).

## Matrix determinant lemma

For invertible $A$ and real column vectors $u,v$,
$$
\det(A+uv^{\mathsf T})=\det(A)\bigl(1+v^{\mathsf T}A^{-1}u\bigr).
$$

*Source: A. W. Marcus, D. A. Spielman and N. Srivastava, Interlacing Families II, Lemma 3.10, p. 335; PDF p. 9.* [Original source](https://www.cs.yale.edu/homes/spielman/PAPERS/Marcus_Spielman_Srivastava_IFII.pdf).
