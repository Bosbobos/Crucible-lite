# Stationary points and constrained extrema

## Hessian test for a stationary point

At a differentiable interior extremum the gradient is zero. For a stationary point of a field with continuous second partial derivatives, the quadratic term in Taylor’s formula is governed by its Hessian. In two variables write $A=f_{xx}$, $B=f_{xy}$, $C=f_{yy}$ at the point, and $\Delta=AC-B^2$.

If $\Delta<0$ there is a saddle point. If $\Delta>0$ there is a local minimum when $A>0$ and a local maximum when $A<0$. If $\Delta=0$ this test is inconclusive.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§9.9–9.12, pp. 303, 309, 310, 312; PDF pp. 325, 331, 332, 334.*

## Boundary extrema and Lagrange multipliers

A continuous field attains its extrema on a closed bounded set. To find them, examine interior stationary points and extrema of the restriction to the boundary.

At an extremum of $f$ subject to differentiable equality constraints $g_1=\cdots=g_m=0$ with independent constraint gradients, there are scalars $\lambda_j$ such that
$$
\nabla f=\lambda_1\nabla g_1+\cdots+\lambda_m\nabla g_m.
$$
Solve this vector relation together with the constraints. The regularity condition requires a nonzero $m$-rowed Jacobian minor of the constraints at the point.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§9.9, 9.14, 9.16, pp. 303, 314, 315, 319; PDF pp. 325, 336, 337, 341.*
