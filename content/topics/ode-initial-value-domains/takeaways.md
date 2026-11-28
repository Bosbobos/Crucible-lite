> [!theorem] Linear IVP existence & uniqueness
> For an $n$th-order homogeneous linear ODE with leading coefficient $1$ and lower-order coefficients continuous on an open interval $J$:
> - Prescribing $y(x_0), y'(x_0), \ldots, y^{(n-1)}(x_0)$ at any $x_0 \in J$ yields a **unique solution on $J$**.
> - **Variable leading coefficient:** divide by the leading coefficient first; the theorem applies on open intervals where division is valid and the normalized coefficients are continuous.

> [!theorem] Local existence & uniqueness (first-order nonlinear)
> For $y' = f(t, y)$, a **unique solution** exists on some interval about the initial time if both are continuous on a rectangle around the initial point:
> $$
> f(t, y) \qquad \text{and} \qquad \frac{\partial f}{\partial y}(t, y)
> $$

> [!trap] Continuity of $f$ alone does not ensure uniqueness
> Consider the initial value problem:
> $$
> y' = 3y^{2/3}, \qquad y(0) = 0
> $$
> - It admits both $y = 0$ and $y = t^3$: although $f$ is continuous, $\partial f / \partial y$ is singular at $y = 0$, so the sufficient uniqueness condition fails there.
