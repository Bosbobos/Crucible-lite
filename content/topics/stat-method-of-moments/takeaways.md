> [!definition] Population & sample moments
> The $j$th moment about the origin and its sample counterpart:
> $$
> \begin{gathered}
> E_\theta[X^j] \quad \text{(population)} \\[4pt]
> m_j = \frac{1}{n}\sum_{i=1}^{n} X_i^j \quad \text{(sample)}
> \end{gathered}
> $$

> [!steps] Method-of-moments procedure
> 1. Express the first $k$ population moments $E_\theta[X^j]$ in terms of the $k$ unknown parameters.
> 2. Equate them to the corresponding sample moments $m_1, \ldots, m_k$.
> 3. Solve the resulting (simultaneous) moment equations for the parameters.

> [!theorem] Inverse-function form & consistency via LLN
> If $E_\theta[U(X)] = f(\theta)$ with $f$ one-to-one and $f^{-1}$ defined at the sample average, set:
> $$
> \widehat\theta = f^{-1}\!\left(\frac{1}{n}\sum_{i=1}^{n} U(X_i)\right)
> $$
> - If the law of large numbers applies to $U(X_i)$, the sample average converges in probability to $f(\theta)$.
> - Continuity of $f^{-1}$ at $f(\theta)$ then gives convergence in probability of $\widehat\theta$ to $\theta$.

> [!trap] Applicability conditions
> - The inverse-function form requires $f$ to be one-to-one and $f^{-1}$ to be defined at the sample average.
> - Consistency requires both that the law of large numbers applies to $U(X_i)$ and that $f^{-1}$ is continuous at $f(\theta)$.
