> [!theorem] Jacobian chain rule
> For $h = f \circ g$ with $g$ differentiable at $a$ and $f$ differentiable at $b = g(a)$, composition corresponds to multiplying Jacobian matrices:
> $$
> Dh(a) = Df(g(a))\,Dg(a)
> $$

> [!formula] Scalar field along a curve
> - For a scalar field $f$, its Jacobian $Df$ is a single row of partial derivatives.
> - Along a curve $g$, $(f \circ g)'(a)$ is the dot product of that row with the velocity $g'(a)$.

> [!formula] Implicit partial derivatives
> If $F(x, y, z) = 0$ defines $z$ as a differentiable function of $x, y$, differentiate $F(x, y, z(x, y)) = 0$ with respect to one independent variable at a time:
> $$
> z_x = -\frac{F_x}{F_z}, \qquad z_y = -\frac{F_y}{F_z}
> $$

> [!trap] Denominator & evaluation point
> - The implicit formulas require $F_z \ne 0$.
> - All partial derivatives of $F$ are evaluated at $(x, y, z(x, y))$.
