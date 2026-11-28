> [!definition] Estimator & bias
> - An **estimator** $\widehat\Theta$ is a function of the sample and hence a random variable.
> - Its **bias** at $\theta$ is $E[\widehat\Theta] - \theta$; an **unbiased** estimator has zero bias.

> [!formula] Mean squared error (MSE) decomposition
> $$
> E\!\left[(\widehat\Theta - \theta)^2\right] = \operatorname{Var}(\widehat\Theta) + \left(E[\widehat\Theta] - \theta\right)^2
> $$
> - For an unbiased estimator, the mean squared error reduces to $\operatorname{Var}(\widehat\Theta)$.

> [!definition] Consistency
> A sequence of estimators $\widehat\Theta_n$ is **consistent** if, for every $\epsilon > 0$:
> $$
> P\!\left(|\widehat\Theta_n - \theta| \ge \epsilon\right) \to 0
> $$

> [!theorem] Sample mean benchmark
> For an independent sample from a distribution with mean $\mu$ and finite variance $\sigma^2$, the sample mean:
> - is **unbiased** for $\mu$,
> - has variance $\sigma^2 / n$,
> - is **consistent** by Chebyshev's inequality.
