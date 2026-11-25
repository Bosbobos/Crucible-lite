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

## Phase portraits from trace and determinant

For $\dot x=Ax$ with $A$ a real two-by-two matrix, the origin is an equilibrium. Let $T=\operatorname{tr}A$ and $D=\det A$. The characteristic polynomial is $\lambda^2-T\lambda+D$.

- If $D<0$, the real eigenvalues have opposite signs and the equilibrium is a saddle.
- If $0<D<T^2/4$, the real eigenvalues have the same sign. The portrait is a sink node for $T<0$ and a source node for $T>0$.
- If $D>T^2/4$ and $T\ne0$, the complex eigenvalues have real part $T/2$. The portrait is a spiral sink for $T<0$ and a spiral source for $T>0$.
- If $T=0$ and $D>0$, the eigenvalues are purely imaginary and the linear system is a center. If $D=0$ or $D=T^2/4$, the strict inequalities above do not classify the system. At a repeated nonzero eigenvalue, the eigenspace determines whether the node has two independent eigenvectors or is defective.

*Source: MIT 18.03SC Differential Equations, Fall 2011, Trace-Determinant Diagram, cases 1–3 and the boundary diagram; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/06df29b1358ab10b787e32ae3c050ff1_MIT18_03SCF11_s34_5text.pdf).

## Reading trajectories near an equilibrium

A phase portrait records trajectories and the direction of increasing time. For a real eigenvector $v$, the two rays along $v$ are trajectories. The exponential factor moves the state toward the origin when its eigenvalue is negative and away when it is positive. In a saddle there is an incoming line and an outgoing line. A sink is asymptotically stable because trajectories approach the equilibrium as time increases.

In Example 4, $\dot x=y$ and $\dot y=-x$ give the circular trajectories $x^2+y^2=\text{constant}$. The vector at $(1,0)$ points downward, so the motion is clockwise. The equilibrium is a stable center because nearby trajectories stay near the origin and keep their radius.

*Source: MIT 18.03SC Differential Equations, Fall 2011, Sketching the Basic Linear Systems, Examples 1, 2 and 4; PDF pp. 1, 2, 3, 4.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/f64bc0fdfcaadca3185bc1cfa495e199_MIT18_03SCF11_s34_2text.pdf).
