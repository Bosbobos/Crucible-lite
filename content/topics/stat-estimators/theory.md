# Point estimators and their accuracy

## Bias, variance, and consistency

An estimator $\widehat\Theta$ is a function of the sample and hence a random variable. Its bias at $\theta$ is $E[\widehat\Theta]-\theta$. An unbiased estimator has zero bias. The mean squared error satisfies
$$
E[(\widehat\Theta-\theta)^2]=\operatorname{Var}(\widehat\Theta)+(E[\widehat\Theta]-\theta)^2.
$$
A sequence of estimators $\widehat\Theta_n$ is consistent if for every $\epsilon>0$, $P(|\widehat\Theta_n-\theta|\ge\epsilon)\to0$. For an unbiased estimator the mean squared error is its variance. For an independent sample from a distribution with mean $\mu$ and finite variance $\sigma^2$, the sample mean is unbiased for $\mu$, its variance is $\sigma^2/n$, and Chebyshev's inequality gives consistency.

*Source: Hossein Pishro-Nik, Introduction to Probability, Statistics, and Random Processes, §8.2.1, Evaluating Estimators.* [Original source](https://www.probabilitycourse.com/chapter8/8_2_1_evaluating_estimators.php).
