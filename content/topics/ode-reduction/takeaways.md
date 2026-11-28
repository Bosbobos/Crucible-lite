> [!formula] Euler–Cauchy substitution & indicial equation
> In an equidimensional ODE, the coefficient of $y^{(j)}$ is a constant times $x^j$. Putting $x = e^t$ on $x > 0$ gives constant coefficients in $t$; back-substitution maps:
> $$
> \begin{gathered}
> e^{\lambda t} \;\longmapsto\; x^\lambda \\[4pt]
> e^{\mu t}\cos(\nu t) \;\longmapsto\; x^\mu\cos(\nu\log x) \\[4pt]
> e^{\mu t}\sin(\nu t) \;\longmapsto\; x^\mu\sin(\nu\log x)
> \end{gathered}
> $$
> - For $ax^2 y'' + bxy' + cy = 0$ ($a \ne 0$), trying $y = x^r$ on $x > 0$ gives the **indicial equation**:
> $$
> ar(r - 1) + br + c = 0
> $$

> [!trap] Euler equations on $x < 0$ and at $x = 0$
> - On $x < 0$, setting $\eta = -x$ and $u(\eta) = y(-\eta)$ yields the same Euler form on $\eta > 0$, so formulas hold on each open half-line with $|x|$ in place of $x$.
> - The leading coefficient vanishes at $x = 0$; extending a solution through zero requires examining its limits and derivatives in the original equation.

> [!steps] Absent dependent variable $y$
> For $y^{(n)} = f(x, y', \ldots, y^{(n-1)})$:
> 1. Set $z = y'$ to obtain an $(n-1)$th-order equation (e.g. $y'' = f(x, y')$ becomes $z' = f(x, z)$).
> 2. Solve for $z$, then integrate with respect to $x$ to recover $y$.

> [!formula] Reduction of order from a known solution $y_1$
> For $y'' + p(x)y' + q(x)y = 0$ on an interval where $y_1$ and the leading coefficient are nonzero, substituting $y = y_1 v$ cancels the $v$-terms:
> $$
> y_1 v'' + (2y_1' + p y_1)v' = 0
> $$
> - Solve this first-order homogeneous equation for a nonzero $v'$, then integrate for $v$.
> - The additive constant in $v$ contributes a multiple of $y_1$ and can be set to zero when constructing an independent second solution.
