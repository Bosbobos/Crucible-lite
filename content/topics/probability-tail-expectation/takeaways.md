> [!definition] Survival function
> For a nonnegative integer-valued random variable $X$ with CDF $F$:
> $$
> G(n) = P(X>n) = 1 - F(n)
> $$

> [!theorem] Tail-sum formula for expectation
> For any nonnegative integer-valued random variable $X$:
> $$
> E[X] = \sum_{n=0}^{\infty} G(n) = \sum_{k=1}^{\infty} P(X\ge k)
> $$
> For bounded $X$, writing $X$ as the sum of the indicators of $X>0, X>1, \ldots$ up to the bound and applying linearity gives the identity.

> [!trap] Applicability conditions
> - Requires $X$ to be **nonnegative and integer-valued**.
> - Holds for both bounded and unbounded $X$, allowing an infinite expectation.
