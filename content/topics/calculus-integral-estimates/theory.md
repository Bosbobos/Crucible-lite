# Integral bounds for sums and reduction formulas

## Comparing a sum with an integral

Let $f$ be positive and decreasing on $[1,\infty)$. On each unit interval $[k,k+1]$ the function lies between its endpoint values. If $s_n=\sum_{k=1}^n f(k)$ and $t_n=\int_1^n f(x)\,dx$, summing the resulting bounds gives
$$
s_n-f(1)\le t_n\le s_n-f(n).
$$
Thus $s_n$ differs from $t_n$ by a bounded amount. The sum and integral converge or diverge together. For example, with $f(x)=1/x$ the integral is $\log n$, so the harmonic partial sums grow as $\log n$ and diverge.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §10.13, Theorem 10.11 and Example 1, pp. 397, 398; PDF pp. 417, 418.*

## Reduction formulas for integrals

Integration by parts can express an integral with a power $n$ in terms of one with a smaller power. For the sine powers, write $\sin^n x=\sin^{n-1}x\sin x$ and integrate the last sine factor. The remaining integral contains $\sin^{n-2}x\cos^2 x$. Replacing $\cos^2 x$ by $1-\sin^2 x$ and collecting the terms of degree $n$ gives
$$
\int\sin^n x\,dx
=-\frac{\sin^{n-1}x\cos x}{n}
+\frac{n-1}{n}\int\sin^{n-2}x\,dx,\qquad n\ge2,
$$
with the identity understood up to an additive constant. Repetition reduces the problem to the integral of $1$ or of $\sin x$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §5.10, Exercises 7–9, particularly no. 8, pp. 220, 221; PDF pp. 240, 241.*
