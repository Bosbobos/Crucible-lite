> [!formula] Iterated integrals (Type I & Type II)
> For a Type I region ($a \le x \le b$, $\varphi_1(x) \le y \le \varphi_2(x)$):
> $$
> \iint_S f(x,y)\,dx\,dy = \int_a^b \left(\int_{\varphi_1(x)}^{\varphi_2(x)} f(x,y)\,dy\right) dx
> $$
> - **Type II:** slice horizontally ($\psi_1(y) \le x \le \psi_2(y)$), then integrate in $y$. General regions may be split into finitely many Type I / Type II pieces.
> - **Geometry:** integrating $1$ gives area; for $f \ge 0$, integrating $f$ gives the volume under its graph.

> [!formula] Change of variables & Jacobian
> Under a one-to-one differentiable map $(u, v) \mapsto (X(u,v), Y(u,v))$, substitute $x = X$, $y = Y$, integrate over the preimage region, and multiply the area element by:
> $$
> |J(u,v)| = \left|\frac{\partial(X, Y)}{\partial(u, v)}\right|
> $$
> Coordinate curves are images of lines with one parameter held constant.

> [!formula] Polar coordinates
> $$
> \begin{gathered}
> X = r\cos\theta, \qquad Y = r\sin\theta \\[4pt]
> \text{Jacobian determinant} = r
> \end{gathered}
> $$
> Constant $\theta$ gives radial lines; constant $r$ gives circles. Read the $\theta$-range and radial bounds from the region.
