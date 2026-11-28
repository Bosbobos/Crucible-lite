> [!definition] Radius of convergence
> A power series $\sum_{n=0}^{\infty} a_n (z - a)^n$ converges **absolutely** inside its circle of convergence and diverges outside.
> - The radius $r$ may be $0$, finite, or $\infty$.
> - The ratio or root test often finds $r$ (e.g., $\sum z^n/n!$ has absolute ratio $|z|/(n+1) \to 0$ for $z \ne 0$ and converges at $0$, so $r = \infty$).

> [!theorem] Uniform convergence on compact subintervals
> If $F(x) = \sum_{n=0}^{\infty} a_n (x - c)^n$ has radius of convergence $R > 0$, then convergence is **uniform** on every closed interval $[c - r, c + r]$ with $0 < r < R$, justifying termwise integration there.

> [!formula] Termwise differentiation & integration
> For $|x - c| < R$, both resulting series preserve the same radius of convergence $R$:
> $$
> \begin{gathered}
> F'(x) = \sum_{n=1}^{\infty} n a_n (x - c)^{n-1} \\[6pt]
> \int_c^x F(t)\,dt = \sum_{n=0}^{\infty} \frac{a_n}{n+1} (x - c)^{n+1}
> \end{gathered}
> $$

> [!trap] Boundary points must be checked separately
> - The radius of convergence does **not** determine convergence at boundary points ($|z - a| = r$).
> - After termwise differentiation or integration, endpoint convergence must be examined individually for **each** series.
