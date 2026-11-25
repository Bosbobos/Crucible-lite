# Integrals depending on a parameter

## Passing a limit through an integral

Suppose the integrands $f(\,\cdot\,,t)$ are continuous on a fixed interval $[a,b]$. If they converge uniformly there to $g$ as $t\to t_0$, the integral tends to $\int_a^b g(x)\,dx$. The error is at most $(b-a)\sup_{x\in[a,b]}|f(x,t)-g(x)|$.

In Example 2 the continuous functions $f_n(x)=nx(1-x^2)^n$ on $[0,1]$ tend pointwise to zero. Substitution gives $\int_0^1 f_n(x)\,dx=n/(2(n+1))$, which tends to $1/2$. For every fixed $x>0$ the factor $(1-x^2)^n$ decays, but the convergence is not uniform across the integration interval.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§11.1–11.4, Example 2 and Theorem 11.3, pp. 422, 423, 425, 426; PDF pp. 442, 443, 445, 446.*

## Differentiating under the integral sign

Consider $F(t)=\int_a^b f(x,t)\,dx$, allowing improper endpoints. A sufficient condition for differentiating at $t_0$ is continuity of $f$ and $\partial_t f$ in both variables on the integration range and for $t$ near $t_0$, together with bounds
$$
|f(x,t)|\le A(x),\qquad |\partial_t f(x,t)|\le B(x)
$$
that hold throughout the same parameter neighborhood and whose integrals are finite. Then
$$
F'(t_0)=\int_a^b\partial_t f(x,t_0)\,dx.
$$
On a compact integration interval, continuity on the corresponding compact rectangle gives constant bounds. For an infinite interval a constant bound alone does not generally give an integrable majorant.

*Source: Keith Conrad, Differentiating under the Integral Sign, §12, Theorem 12.3; PDF pp. 16.* [Original source](https://kconrad.math.uconn.edu/blurbs/analysis/diffunderint.pdf).

## When differentiation fails

For $(x,t)\ne(0,0)$, take $f(x,t)=xt^3/(x^2+t^2)^2$, and set $f(0,0)=0$. On integrating in $x$ from $0$ to $1$ one obtains $F(t)=t/(2(1+t^2))$, also valid at $t=0$. Hence $F'(0)=1/2$.

For each fixed $x$, the partial derivative $\partial_t f(x,0)$ is zero, so its integral is zero. Along $t=x>0$ the derivative is $1/(4x)$. The partial derivative is therefore not continuous at $(0,0)$ and these values also preclude an integrable bound uniform in $t$ near zero.

*Source: Keith Conrad, Differentiating under the Integral Sign, §12, Example 12.2; PDF pp. 15, 16.* [Original source](https://kconrad.math.uconn.edu/blurbs/analysis/diffunderint.pdf).

## A Laplace integral with a parameter

For $t>0$ the starting integral is $\int_0^\infty e^{-tx}\,dx=1/t$. Near any fixed $t_0>0$, restrict $t$ to a neighborhood with $t\ge c>0$. The integrand and its $t$ derivative are bounded in absolute value by $e^{-cx}$ and $xe^{-cx}$ on $x\ge0$. These bounds are integrable, so differentiation gives
$$
-\int_0^\infty x e^{-tx}\,dx=-\frac1{t^2}.
$$
For higher derivatives the corresponding majorants are powers of $x$ multiplied by $e^{-cx}$. The same method gives $\int_0^\infty x^n e^{-tx}\,dx=n!/t^{n+1}$ for nonnegative integers $n$.

*Source: Keith Conrad, Differentiating under the Integral Sign, §2, equations (2.3)–(2.4), and §12, Table 2; PDF pp. 2, 3, 16.* [Original source](https://kconrad.math.uconn.edu/blurbs/analysis/diffunderint.pdf).
