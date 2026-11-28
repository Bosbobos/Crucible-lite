> [!definition] Rejection regions, errors, power & hypotheses
> Reject $H_0$ when the observed test statistic falls in the rejection region.
> - **Type I error:** rejecting $H_0$ under the null.
> - **Type II error:** failing to reject $H_0$ under the alternative.
> - **Power** at a given alternative: probability of rejection ($1 - P(\text{Type II error})$) computed under that alternative using the same rejection region.
> - **Simple vs. composite:** a simple hypothesis fully specifies one data distribution; a composite hypothesis allows multiple distributions (control rejection probability over all distributions in a composite null).

> [!formula] One-sided normal $z$-test (known $\sigma$)
> For an independent normal sample with known $\sigma$, the statistic below has the standard normal distribution when $\mu = \mu_0$:
> $$
> Z = \frac{\bar X - \mu_0}{\sigma / \sqrt{n}}
> $$
>
> | Test | Reject for | Tail probability (observed $z$) |
> |---|---|---|
> | Upper-tail | large $Z$ | $P(Z \ge z \mid H_0)$ |
> | Lower-tail | small $Z$ | $P(Z \le z \mid H_0)$ |

> [!definition] $p$-value & significance level
> - **$p$-value:** probability under a specified null distribution of a result at least as extreme as observed (extremeness is determined by the test statistic and the alternative).
> - **Significance level $\alpha$:** cutoff for rejection.

> [!trap] Conditioning caution for $p$-values
> - A $p$-value is a probability of **data conditional on $H_0$**, not a posterior probability of $H_0$ given the data.
> - A posterior probability of the null given data reverses the conditioning and requires a model for the prior probabilities.

> [!theorem] Neyman–Pearson lemma (simple hypotheses)
> For simple hypotheses with densities or masses $f_0$ and $f_1$, reject $H_0$ when:
> $$
> f_1(x) > \lambda f_0(x)
> $$
> - Choose $\lambda$ to achieve rejection probability $\alpha$ under $H_0$ where an exact threshold exists.
> - Achieves **maximal power** under $H_1$ among all tests with rejection probability at most $\alpha$ under $H_0$.
> - Power is the probability of the same rejection region computed with $f_1$.
