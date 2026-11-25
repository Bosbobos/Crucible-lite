# Confidence intervals

## Normal mean with known variance

With independent observations from $N(\mu,\sigma^2)$ and known $\sigma$, the pivot $(\bar X-\mu)/(\sigma/\sqrt n)$ has a standard normal distribution. If $z_{\alpha/2}$ has right-tail probability $\alpha/2$, solving the central probability inequality for $\mu$ gives the $1-\alpha$ confidence interval
$$
\left[\bar x-z_{\alpha/2}\frac{\sigma}{\sqrt n},\ \bar x+z_{\alpha/2}\frac{\sigma}{\sqrt n}\right].
$$

*Source: MIT 18.05, Spring 2022, Class 22: Confidence intervals based on normal data, §4, z-confidence intervals; PDF pp. 4, 5.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class22-prep.pdf).

## Variance of a normal population

For an independent normal sample, with $S^2=\sum_i(X_i-\bar X)^2/(n-1)$, $(n-1)S^2/\sigma^2$ has a chi-square distribution with $n-1$ degrees of freedom. Write $c_p$ for the chi-square critical value having right-tail probability $p$. Put the pivot between $c_{1-\alpha/2}$ and $c_{\alpha/2}$, then solve for $\sigma^2$. The interval is
$$
\left[\frac{(n-1)s^2}{c_{\alpha/2}},\ \frac{(n-1)s^2}{c_{1-\alpha/2}}\right].
$$
The chi-square pivot here uses the normal model.

*Source: MIT 18.05, Spring 2022, Class 22: Confidence intervals based on normal data, §6, Chi-square confidence intervals; PDF pp. 11, 12.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class22-prep.pdf).

## Repeated-sample coverage

The confidence level is the proportion of intervals produced by the same method that contain the true parameter over repeated independent samples from the model. The parameter stays fixed and the endpoints vary across samples. For a particular sample the computed interval either covers the parameter or fails to do so.

*Source: MIT 18.05, Spring 2022, Class 23: Confidence intervals continued, Interpretation of confidence intervals; PDF pp. 8, 10.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class23-prep-a.pdf).

## Normal mean with unknown variance

For an independent sample from $N(\mu,\sigma^2)$ with both parameters unknown, let $S$ be the sample standard deviation computed with divisor $n-1$ in $S^2$. The studentized mean $(\overline X-\mu)/(S/\sqrt n)$ has a Student $t$ distribution with $n-1$ degrees of freedom. If $t_{\alpha/2}$ cuts off the upper tail of size $\alpha/2$, inverting the central probability statement gives the exact interval
$$
\left[\bar x-t_{\alpha/2}\frac{s}{\sqrt n},\;\bar x+t_{\alpha/2}\frac{s}{\sqrt n}\right].
$$

*Source: MIT 18.05, Spring 2022, Class 22, §5, t-confidence intervals for the mean; PDF pp. 10, 11.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class22-prep.pdf).

## Large-sample interval for a proportion

For independent Bernoulli observations the sample mean $\widehat p$ is the observed proportion. The variance of a single observation is $p(1-p)\le 1/4$. With a large sample, the normal approximation to the sampling distribution of $\widehat p$ therefore gives the conservative interval
$$
\widehat p\;\pm\;\frac{z_{\alpha/2}}{2\sqrt n}.
$$
The upper-tail standard normal critical value is $z_{\alpha/2}$. The bound $1/(2\sqrt n)$ on the true standard error makes this interval conservative under the normal approximation.

*Source: MIT 18.05, Spring 2022, Class 23, Confidence Intervals for the Mean of Non-normal Data, §§3.1–3.2; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class23-prep-b.pdf).
