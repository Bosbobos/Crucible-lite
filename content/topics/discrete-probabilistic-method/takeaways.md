> [!theorem] Existence by expectation
> For a distribution over a finite set of objects with a score, the expectation is a weighted average of the possible scores:
> - Some object has score **at least** the expectation.
> - An expectation exceeding an **integer threshold** ensures some object has score exceeding that threshold.

> [!steps] Linearity via indicators
> For a score counting how many properties an object has:
> 1. Express the score as a sum of indicators.
> 2. Compute its expectation by linearity.
> 3. Conclude an object achieves at least that expectation.

> [!formula] Union bound
> For any events $E_i$:
> $$
> P\!\left(\bigcup_i E_i\right) \le \sum_i P(E_i)
> $$

> [!tip] Avoiding all failures
> When the events $E_i$ represent failures:
> $$
> \sum_i P(E_i) < 1 \implies P(\text{no failure occurs}) > 0
> $$
> Hence there exists an outcome avoiding all failures.
