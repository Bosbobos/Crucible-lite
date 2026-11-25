# Invariant subspaces and block spectra

## Restriction to an invariant subspace

A subspace $V$ is invariant under $A$ if $AV\subseteq V$. For a matrix $X$ whose columns form a basis of $V$, this is equivalent to $AX=XB$ for some square $B$. The matrix $B$ represents the restriction of $A$ to $V$. If $By=\lambda y$ with $y\ne0$, then $Xy\ne0$ and $A(Xy)=\lambda(Xy)$.

Extend a basis of $V$ to a basis of the whole space. The matrix in this basis has the form
$$
\begin{pmatrix}B&E\\0&D\end{pmatrix}.
$$
Its characteristic polynomial factors as the product of the characteristic polynomials of $B$ and $D$. If the added basis vectors span an invariant complement, $E$ also vanishes and the two restrictions can be treated separately.

*Source: James Demmel, Berkeley Math 221, Lecture 9, Invariant subspaces and block triangular form; PDF pp. 5, 6.* [Original source](https://people.eecs.berkeley.edu/~demmel/ma221_Fall23/Lectures/Lecture_09.pdf).
