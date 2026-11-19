# First-order systems and the companion matrix

## The companion matrix

For $\ddot x+b\dot x+kx=0$, introduce $y=\dot x$. Then $\dot x=y$ and $\dot y=-kx-by$. The matrix of the first-order system for $(x,y)^T$ is

$$
\begin{pmatrix}0&1\\-k&-b\end{pmatrix}.
$$

*Source: MIT OCW 18.03SC Differential Equations, Fall 2011, The Companion Matrix, §§1–2; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/f1cedd18c1ece0045e03d9bd8ff63ca8_MIT18_03SCF11_s32_9text.pdf).

## Eigenvectors and real solutions

In $\dot x=Ax$, an eigenvector $v$ of $A$ with eigenvalue $\lambda$ gives the solution $e^{\lambda t}v$. For a real matrix and complex $\lambda$, take the real and imaginary parts of this vector-valued solution. Both satisfy the real system, as follows by equating the real and imaginary parts of $\dot x=Ax$.

*Source: MIT OCW 18.03SC Differential Equations, Fall 2011, Complex Eigenvalues, §1; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/a9fea43fe0a632b64d08223fdf472249_MIT18_03SCF11_s33_7text.pdf).
