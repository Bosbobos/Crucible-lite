# Sequences and numerical series

## Monotonicity and convergence

An increasing sequence satisfies $f(n)\le f(n+1)$, and a decreasing sequence satisfies $f(n)\ge f(n+1)$. A monotonic sequence converges if and only if it is bounded.

For the increasing case, put $L=\sup\{f(n):n\ge1\}$. For every $\varepsilon>0$ there is an $N$ with $f(N)>L-\varepsilon$, since $L-\varepsilon$ is not an upper bound. For $n\ge N$, $f(N)\le f(n)\le L$, so $0\le L-f(n)<\varepsilon$. The decreasing case uses the infimum.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §10.3, pp. 381; PDF pp. 401.*

## Partial sums and telescoping

A series is evaluated by taking the limit of its partial sums. When $a_k=b_k-b_{k+1}$, the finite sum reduces to

$$
\sum_{k=1}^n (b_k-b_{k+1})=b_1-b_{n+1}.
$$

Hence the series converges exactly when $b_n$ has a finite limit $L$, and its sum is $b_1-L$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §10.7, pp. 386; PDF pp. 406.*

## Comparison, ratio and absolute convergence

For nonnegative terms $a_n\le c b_n$ with $c>0$, convergence of $\sum b_n$ implies convergence of $\sum a_n$. If positive terms have $a_{n+1}/a_n\to L$, the series converges for $L<1$ and diverges for $L>1$. The test is inconclusive for $L=1$.

A series is absolutely convergent if $\sum |a_n|$ converges. This implies convergence of $\sum a_n$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§10.12, 10.15, 10.18, pp. 395, 400, 401, 406; PDF pp. 415, 420, 421, 426.*

## Characteristic roots of a recurrence

For the homogeneous part of a second-order linear recurrence, the trial sequence $r^n$ gives a characteristic quadratic. When the roots $r_1,r_2$ are distinct, combine the modes $r_1^n$ and $r_2^n$. For a repeated nonzero root $r$, combine $r^n$ and $nr^n$.

For an inhomogeneous recurrence, add one particular solution to the general homogeneous solution. A constant forcing term suggests trying a constant particular solution, then checking the resulting equation. Use the two starting values in the complete expression to determine its two coefficients.

*Source: MIT OpenCourseWare 6.042J, Fall 2010, Notes for Recitation 14, §4, Linear Recurrences; PDF pp. 5, 6.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/b6c5cecb1804b69a6ad12245303f2af3_MIT6_042JF10_rec14_sol.pdf). Adapted under CC BY-NC-SA 4.0.
