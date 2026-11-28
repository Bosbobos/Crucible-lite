> [!formula] Companion matrix
> For $\ddot x + b\dot x + kx = 0$, introducing $y = \dot x$ gives $\dot x = y$ and $\dot y = -kx - by$, with matrix for $(x, y)^T$:
> $$
> \begin{pmatrix} 0 & 1 \\ -k & -b \end{pmatrix}
> $$

> [!theorem] Eigenvector & complex solutions
> For $\dot x = Ax$, an eigenvector $v$ with eigenvalue $\lambda$ gives the solution:
> $$
> x(t) = e^{\lambda t} v
> $$
> - For a real matrix $A$ and complex $\lambda$, both the real and imaginary parts of $e^{\lambda t}v$ satisfy the real system.

> [!formula] Trace–determinant classification ($2 \times 2$ real $A$)
> With $T = \operatorname{tr}A$ and $D = \det A$, the origin is an equilibrium and the characteristic polynomial is $\lambda^2 - T\lambda + D$:
>
> | Region | Eigenvalues | Phase portrait |
> |---|---|---|
> | $D < 0$ | Real, opposite signs | Saddle |
> | $0 < D < T^2/4$ | Real, same sign | Sink node ($T < 0$) / Source node ($T > 0$) |
> | $D > T^2/4,\ T \ne 0$ | Complex, real part $T/2$ | Spiral sink ($T < 0$) / Spiral source ($T > 0$) |
> | $T = 0,\ D > 0$ | Purely imaginary | Center |

> [!trap] Boundary cases ($D = 0$ and $D = T^2/4$)
> - The strict inequalities above do **not** classify $D = 0$ or $D = T^2/4$.
> - At a repeated nonzero eigenvalue, the eigenspace determines whether the node has two independent eigenvectors or is **defective**.

> [!tip] Reading trajectories & stability
> - **Real eigenvector $v$:** the two rays along $v$ are straight-line trajectories (toward the origin if $\lambda < 0$, away if $\lambda > 0$).
> - **Saddle:** has one incoming line and one outgoing line.
> - **Sink:** asymptotically stable (trajectories approach the equilibrium as time increases).
> - **Center:** stable; e.g., $\dot x = y,\ \dot y = -x$ gives clockwise circles $x^2 + y^2 = \text{constant}$ (vector at $(1,0)$ points downward) that stay near the origin and keep their radius.
