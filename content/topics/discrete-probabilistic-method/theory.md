# The probabilistic method

## Existence by expectation

Assign a distribution to a finite set of objects and define a score on the objects. Its expectation is a weighted average of the possible scores, so some object has score at least the expectation. For a score counting how many properties an object has, express it as a sum of indicators to compute the expectation by linearity. An expectation exceeding an integer threshold ensures some score exceeds that threshold.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §§19.4–19.5 and Problem 19.15; PDF pp. 877, 878, 889, 891, 907.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## The union bound

For events $E_i$, $P(\bigcup_i E_i)\le\sum_i P(E_i)$. When the $E_i$ represent failures, an upper bound below $1$ gives positive probability that no failure occurs. There is then an outcome that avoids all the failures.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §17.5, Rule 17.5.4; PDF pp. 802.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).
