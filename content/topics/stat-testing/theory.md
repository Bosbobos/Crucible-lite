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
