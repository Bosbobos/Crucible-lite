> [!theorem] Stationary points & two-variable Hessian test
> At a differentiable interior extremum, $\nabla f = 0$. For a stationary point of $f$ with continuous second partials, let $A = f_{xx}$, $B = f_{xy}$, $C = f_{yy}$, and $\Delta = AC - B^2$:
>
> | Condition | Classification |
> |---|---|
> | $\Delta < 0$ | Saddle point |
> | $\Delta > 0,\; A > 0$ | Local minimum |
> | $\Delta > 0,\; A < 0$ | Local maximum |
> | $\Delta = 0$ | Inconclusive |

> [!steps] Degenerate stationary points ($\Delta = 0$)
> Compare $f(x, y)$ directly with its value at the stationary point:
> - **Extremum:** prove a local lower/upper bound on a neighborhood (e.g., $x^4 + y^4$ has a strict minimum at $(0,0)$).
> - **Neither:** find arbitrarily close points with values on both sides (e.g., $x^3 + y^3$ along $y = 0$).

> [!steps] Extrema on closed bounded sets
> A continuous field attains its extrema on a closed bounded set. Inspect both:
> 1. Interior stationary points ($\nabla f = 0$).
> 2. Extrema of the restriction of $f$ to the boundary.

> [!formula] Lagrange multipliers
> At an extremum of $f$ subject to differentiable equality constraints $g_1 = \cdots = g_m = 0$ with independent constraint gradients, there exist scalars $\lambda_1, \ldots, \lambda_m$ such that:
> $$
> \nabla f = \lambda_1 \nabla g_1 + \cdots + \lambda_m \nabla g_m
> $$
> Solve this vector equation together with the constraints $g_1 = \cdots = g_m = 0$.

> [!trap] Constraint regularity condition
> Lagrange multipliers require **independent constraint gradients** at the point — equivalently, a nonzero $m$-rowed Jacobian minor of $(g_1, \ldots, g_m)$.
