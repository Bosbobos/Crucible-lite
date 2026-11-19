# Data, samples, and statistical models

## Data and statistics

Descriptive statistics summarize observed data. Statistical inference starts with a model for the random process that produced those data and uses the observations to learn about that process. A statistic is a quantity computable from the observations, such as the sample mean $\bar x=(x_1+\cdots+x_n)/n$.

*Source: MIT 18.05, Spring 2022, Class 10: Introduction to Statistics, §§2.2–2.4; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class10-prep-a.pdf).

## Independent samples and likelihood

A model specifies the family of distributions for the observations. Its parameters index the members of the family. For independent observations drawn from a density $f(x\mid\theta)$, the joint density is $\prod_{i=1}^n f(x_i\mid\theta)$. With the observed $x_i$ held fixed, this same expression is a function of $\theta$, the likelihood of the data. For discrete observations use probability masses in the product.

*Source: MIT 18.05, Spring 2022, Class 10: Maximum Likelihood Estimates, §§2–3 and §4, Example 3; PDF pp. 1, 2, 4.* [Original source](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class10-prep-b.pdf).
