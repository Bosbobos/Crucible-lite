> [!definition] Improper integrals as limits
> $$
> \begin{gathered}
> \int_a^{\infty} f(x)\,dx = \lim_{b \to +\infty} \int_a^b f(x)\,dx \\[6pt]
> \text{Finite improper left endpoint } a: \quad \lim_{x \to a^+} \int_x^b f(t)\,dt
> \end{gathered}
> $$
> Convergence means the proper integrals exist and the limit is finite.

> [!trap] Multiple improper endpoints
> - If more than one endpoint is improper, **split the integral** into parts with a single improper endpoint each.
> - Require **every part** to converge separately.

> [!theorem] Comparison test
> If $0 \le f(x) \le g(x)$ and the improper integral of $g$ converges, then the improper integral of $f$ converges.

> [!formula] Benchmark $p$-integrals
> | Integral | Converges when |
> |---|---|
> | $\displaystyle\int_1^{\infty} x^{-s}\,dx$ | $s > 1$ |
> | $\displaystyle\int_{0^+}^b x^{-s}\,dx \quad (b > 0)$ | $s < 1$ |
