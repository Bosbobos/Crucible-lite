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

## Degenerate stationary points

When the Hessian test gives zero discriminant, compare the function itself with its value at the stationary point. To show a local minimum by this method, establish a lower bound throughout a neighborhood. To rule out both kinds of extremum, find points arbitrarily close with values on both sides of the stationary value.

The discriminant at $(0,0)$ vanishes for both $x^4+y^4$ and $x^3+y^3$. The first has a strict minimum there, since every other point has positive value. For the second, on the section $y=0$ the values $x^3$ of opposite signs occur arbitrarily close to zero.

*Source: David Guichard, Calculus, Whitman College, §14.7, Examples 14.7.4–14.7.5.* [Original source](https://www.whitman.edu/mathematics/calculus_online/section14.07.html).
