# Expectation from tail probabilities

## Summing the survival probabilities

Let $X$ be nonnegative and integer-valued. Its survival function is $G(n)=P(X>n)=1-F(n)$, where $F$ is the CDF. Then
$$
E[X]=\sum_{n=0}^{\infty}G(n)=\sum_{k=1}^{\infty}P(X\ge k).
$$
For bounded $X$, write $X$ as the sum of the indicators of $X>0,X>1,\ldots$ up to the bound. Linearity gives the identity in that case. The theorem applies to unbounded nonnegative integer values as well, allowing an infinite expectation.

*Source: Joseph K. Blitzstein and Jessica Hwang, Introduction to Probability, 1st ed., §4.4, Theorem 4.4.8, pp. 155, 156; PDF pp. 173, 174.*
