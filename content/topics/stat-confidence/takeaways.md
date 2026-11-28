> [!formula] Normal mean intervals (known & unknown $\sigma$)
> For an independent $N(\mu,\sigma^2)$ sample, with $S^2 = \sum_i (X_i - \bar X)^2 / (n - 1)$:
> $$
> \begin{gathered}
> \text{Known } \sigma:\quad \left[\bar x - z_{\alpha/2}\frac{\sigma}{\sqrt{n}},\ \bar x + z_{\alpha/2}\frac{\sigma}{\sqrt{n}}\right] \\[6pt]
> \text{Unknown } \sigma:\quad \left[\bar x - t_{\alpha/2}\frac{s}{\sqrt{n}},\ \bar x + t_{\alpha/2}\frac{s}{\sqrt{n}}\right]
> \end{gathered}
> $$
> - **Pivots:** $(\bar X - \mu)/(\sigma/\sqrt{n})$ (standard normal) and $(\overline X - \mu)/(S/\sqrt{n})$ (Student $t$, $n-1$ degrees of freedom).
> - $z_{\alpha/2}$ and $t_{\alpha/2}$ cut off upper-tail probability $\alpha/2$.

> [!formula] Normal variance interval
> Under the normal model, $(n-1)S^2/\sigma^2$ is chi-square with $n-1$ degrees of freedom. With $c_p$ having right-tail probability $p$:
> $$
> \left[\frac{(n-1)s^2}{c_{\alpha/2}},\ \frac{(n-1)s^2}{c_{1-\alpha/2}}\right]
> $$
> - Obtained by placing the pivot between $c_{1-\alpha/2}$ and $c_{\alpha/2}$ and solving for $\sigma^2$.

> [!formula] Conservative large-sample proportion interval
> For independent Bernoulli observations with sample proportion $\widehat p$, bounding $p(1-p) \le 1/4$ gives the standard-error bound $1/(2\sqrt{n})$ under the normal approximation:
> $$
> \widehat p \pm \frac{z_{\alpha/2}}{2\sqrt{n}}
> $$

> [!trap] Repeated-sample interpretation & model assumptions
> - **Coverage meaning:** the confidence level is the proportion of intervals containing the fixed true parameter over repeated independent samples; endpoints vary across samples, and a single realized interval either covers the parameter or fails to do so.
> - **Normal assumption:** the chi-square variance pivot (and the exact $z$/$t$ pivots) rely on the normal model.
> - **Chi-square endpoints:** $c_{\alpha/2}$ enters the lower endpoint's denominator and $c_{1-\alpha/2}$ enters the upper endpoint's denominator.
