# The method of moments

## Matching population and sample moments

The $j$th moment about the origin is $E_\theta[X^j]$. Its sample counterpart is
$$
m_j=\frac1n\sum_{i=1}^n X_i^j.
$$
To estimate $k$ parameters by the method of moments, equate the first $k$ population moments, expressed as functions of those parameters, to the corresponding sample moments. Solve the resulting equations for the parameters to obtain estimators.

*Source: Penn State STAT 415, Introduction to Mathematical Statistics, Lesson 3, §3.2, Method of Moments.* [Original source](https://online.stat.psu.edu/stat415/lesson/3/3.2).

## Consistency by the law of large numbers

Suppose $E_\theta[U(X)]=f(\theta)$ and $f$ is one-to-one with a continuous inverse. Assuming the law of large numbers applies to $U(X_i)$ and the inverse is defined for the sample average, set
$$
\widehat\theta=f^{-1}\left(\frac1n\sum_{i=1}^n U(X_i)\right).
$$
The average converges in probability to $f(\theta)$. Continuity of the inverse at that value gives convergence in probability of $\widehat\theta$ to $\theta$. With several parameters, use simultaneous moment equations.

*Source: Liam Paninski, Introduction to Mathematical Statistics, Columbia University, 2005, Asymptotic ideas, Method of moments, printed p. 68; PDF pp. 20.* [Original source](https://sites.stat.columbia.edu/liam/teaching/4107-fall05/notes3.pdf).
