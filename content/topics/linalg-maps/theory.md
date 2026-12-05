# Linear transformations and matrix products

## Matrix products and inverses

Column $j$ of $AB$ is $A$ times column $j$ of $B$. Equivalently the product is assembled from outer products of columns of $A$ with their corresponding rows of $B$. An inverse of a square matrix satisfies $A^{-1}A=AA^{-1}=I$. Elimination on $[A\mid I]$ finds it by changing the left half to $I$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Multiplication and inverse matrices; PDF pp. 1, 2, 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/1963da71c4d96e5d14e7939780f79bcc_MIT18_06SCF11_Ses1.3sum.pdf).

## Matrix of a linear transformation

A linear transformation preserves sums and scalar multiples. Therefore its values on a basis determine its value at every vector. Choose a basis $v_1,\ldots,v_n$ for the input and a basis $w_1,\ldots,w_m$ for the output. The $j$th column of the representing matrix consists of the coordinates of $T(v_j)$ in the output basis.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Linear transformations and their matrices; PDF pp. 2, 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/cc829145eee5220b2024424bcb14c263_MIT18_06SCF11_Ses3.6sum.pdf).

## Rotations and reflections in the plane

Let $R_\theta\colon\mathbb{R}^2\to\mathbb{R}^2$ be the linear transformation given by rotating vectors through an angle of $\theta$. Its columns are $R_\theta(\vec e_1)=(\cos\theta,\ \sin\theta)$ and $R_\theta(\vec e_2)=(-\sin\theta,\ \cos\theta)$, so the matrix of $R_\theta$ is
$$
\begin{bmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{bmatrix}.
$$
Rotating first through $\varphi$ and then through $\theta$ rotates through $\theta+\varphi$, and $A_{\theta+\varphi}=A_\theta A_\varphi$. Notice the order of the matrices: the transformation applied first stands on the right.

The matrix of the reflection $Q_m$ over the line $y=mx$ is
$$
\frac{1}{1+m^2}\begin{bmatrix}1-m^2 & 2m\\ 2m & m^2-1\end{bmatrix};
$$
with $m=0$ this is the reflection across the $x$ axis, $\begin{bmatrix}1&0\\0&-1\end{bmatrix}$. The matrix of "first rotate through $\pi/6$, then reflect across the $x$ axis" is the product of the reflection matrix and the rotation matrix, in this order.

*Source: Lyryx Learning, based on K. Kuttler, A First Course in Linear Algebra, Version 2017 – Revision A, §5.4, Theorems 5.22, 5.25, Examples 5.24, 5.27, pp. 287–290; PDF pp. 299–302.*
