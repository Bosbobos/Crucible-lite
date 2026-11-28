> [!theorem] Cauchy–Schwarz & Jensen's inequalities
> - **Cauchy–Schwarz** (finite second moments):
> $$
> |E(XY)| \le \sqrt{E(X^2)E(Y^2)}
> $$
> Applied to centered variables, this gives $|\operatorname{Corr}(X,Y)|\le 1$ when both variances are positive.
> - **Jensen's inequality** (when expectations exist; reversed for concave $g$):
> $$
> E(g(X)) \ge g(E(X)) \qquad \text{for convex } g
> $$
> For example, $g(x)=x^2$ gives $E(X^2)\ge (EX)^2$.

> [!formula] Tail bounds: Markov, Chebyshev & Chernoff
> For any threshold $a>0$:
>
> | Bound | Inequality | Assumptions |
> |---|---|---|
> | **Markov** | $P(\lvert X\rvert \ge a) \le \dfrac{E\lvert X\rvert}{a}$ | $a>0$ |
> | **Chebyshev** | $P(\lvert X-\mu\rvert \ge a) \le \dfrac{\sigma^2}{a^2}$ | $EX=\mu$, $\operatorname{Var}(X)=\sigma^2<\infty$ |
> | **Chernoff** | $P(X\ge a) \le e^{-ta}E(e^{tX})$ | $a>0$, $t>0$ (optimize over $t$ if MGF exists) |

> [!theorem] Sample mean & Laws of Large Numbers
> For i.i.d. $X_1,X_2,\ldots$ with finite mean $\mu$ and finite variance $\sigma^2$, the sample mean $\overline X_n = \frac{X_1+\cdots+X_n}{n}$ satisfies:
> $$
> \begin{gathered}
> E(\overline X_n) = \mu, \qquad \operatorname{Var}(\overline X_n) = \frac{\sigma^2}{n} \\[4pt]
> \text{Strong law: } P(\overline X_n \to \mu) = 1 \\[4pt]
> \text{Weak law: } P(|\overline X_n-\mu|>\varepsilon) \le \frac{\sigma^2}{n\varepsilon^2} \longrightarrow 0 \qquad (\forall\,\varepsilon>0)
> \end{gathered}
> $$

> [!theorem] Central Limit Theorem (CLT)
> For i.i.d. $X_1,X_2,\ldots$ with finite mean $\mu$ and finite positive variance $\sigma^2$:
> $$
> \sqrt{n}\,\frac{\overline X_n-\mu}{\sigma} \xrightarrow{d} N(0,1)
> $$
> - For large $n$, $\overline X_n$ is approximately $N(\mu,\sigma^2/n)$ (and **exact** for every $n$ if the $X_i$ are Normal).
> - LLN describes convergence of $\overline X_n$ to a constant; CLT describes the limiting distribution after standardization.

> [!trap] Bounds & approximation cautions
> - **A bound is not an approximation:** Markov, Chebyshev, and Chernoff give upper bounds that can be far above the true probability.
> - **CLT accuracy depends on shape:** highly skewed or multimodal distributions can require much larger $n$ before the Normal approximation is accurate.
