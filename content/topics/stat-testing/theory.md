# Hypothesis tests and power

## Rejection regions, errors, and power

A test chooses a statistic and a rejection region, then rejects $H_0$ when the observed statistic falls in that region. A type I error is rejection under the null. A type II error is failure to reject under the alternative. At a given alternative parameter value the power is the probability of rejection, or one minus the probability of a type II error at that value.

*Source: MIT 18.05, Spring 2022, Class 18: Null Hypothesis Significance Testing II, §§3–4; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class18-prep.pdf).

## One-sided normal tests

For an independent normal sample with known $\sigma$, the statistic $Z=(\bar X-\mu_0)/(\sigma/\sqrt n)$ has the standard normal distribution when $\mu=\mu_0$. An upper-tail test rejects for large $Z$ and uses $P(Z\ge z\mid H_0)$, where $z$ is observed. A lower-tail test rejects for small $Z$ and uses $P(Z\le z\mid H_0)$.

*Source: MIT 18.05, Spring 2022, Class 18: Null Hypothesis Significance Testing II, §5.1, z-test; PDF pp. 4.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class18-prep.pdf).

## Simple and composite hypotheses

A simple hypothesis fully specifies the distribution of the data. A composite hypothesis allows more than one distribution. For a composite null, control the probability of rejection over all distributions in the null. For a specified alternative, calculate power using the same rejection region and the distribution at that alternative.

*Source: MIT 18.05, Spring 2022, Class 17: Null Hypothesis Significance Testing I, §§4.1, 5–6; PDF pp. 4, 11.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class17-prep-b.pdf).

## How to interpret a p-value

For a specified null distribution, the $p$-value is the probability under the null of a result at least as extreme as the observed result, with extremeness determined by the test statistic and the alternative. The significance level $\alpha$ sets the cutoff for rejection. A $p$-value uses probabilities of data conditional on the null. A posterior probability of the null given data reverses that conditioning and requires a model for the prior probabilities.

*Source: MIT 18.05, Spring 2022, Class 17, Null Hypothesis Significance Testing I, §2, Bayesian updating comparison, and §7, p-values; PDF pp. 1, 12, 13.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class17-prep-b.pdf).

## Likelihood-ratio tests for simple hypotheses

For simple hypotheses with densities or masses $f_0$ and $f_1$, consider the test that rejects when $f_1(x)>\lambda f_0(x)$. Choose the threshold to achieve the desired probability $\alpha$ of rejection under $H_0$ where an exact threshold exists. The Neyman–Pearson lemma gives maximal power under $H_1$ among tests whose probability of rejection under $H_0$ is at most $\alpha$. The power is the probability of the same rejection region computed with $f_1$.

*Source: MIT 18.443, Spring 2015, Testing Hypotheses, Neyman–Pearson framework and lemma; PDF pp. 12, 13.* [Original source](https://ocw.mit.edu/courses/18-443-statistics-for-applications-spring-2015/ed6f61037a705bff87ed90d252540b0a_MIT18_443S15_LEC9.pdf).
