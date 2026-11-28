> [!formula] Chain rule
> For $f(x) = u[v(x)]$ (or $z = u(y)$, $y = v(x)$), when both derivatives exist at the relevant points:
> $$
> \begin{gathered}
> f'(x) = u'[v(x)]\,v'(x) \\[6pt]
> \frac{dz}{dx} = \frac{dz}{dy}\,\frac{dy}{dx}
> \end{gathered}
> $$

> [!steps] Implicit differentiation
> - Differentiate an implicit relation directly along a differentiable branch.
> - Example: along a differentiable branch of $x^2 + y^2 = r^2$,
> $$
> 2x + 2y\,\frac{dy}{dx} = 0 \implies \frac{dy}{dx} = -\frac{x}{y} \qquad (y \ne 0)
> $$

> [!definition] Natural logarithm, exponential & real powers
> For $x > 0$ and positive $a, b$:
> $$
> \begin{gathered}
> L(x) = \int_1^x \frac{dt}{t}, \qquad L(1) = 0, \qquad L'(x) = \frac{1}{x} \\[6pt]
> L(ab) = L(a) + L(b), \qquad a^x = e^{x \log a}
> \end{gathered}
> $$
> The exponential function is the inverse of the natural logarithm.

> [!formula] Logarithmic differentiation
> For differentiable $f$ with $f(x) \ne 0$:
> $$
> (\log|f(x)|)' = \frac{f'(x)}{f(x)}
> $$
> When $\log|f(x)|$ has a simpler form, differentiate it first and multiply by $f(x)$ to obtain $f'(x)$.
