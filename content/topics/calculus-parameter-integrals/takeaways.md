> [!theorem] Limit under the integral sign
> If $f(\,\cdot\,,t)$ are continuous on $[a,b]$ and converge **uniformly** to $g$ as $t \to t_0$:
> $$
> \begin{gathered}
> \int_a^b f(x,t)\,dx \to \int_a^b g(x)\,dx \qquad (t \to t_0) \\[6pt]
> \text{Error} \le (b - a) \sup_{x \in [a,b]} |f(x,t) - g(x)|
> \end{gathered}
> $$

> [!theorem] Differentiating under the integral sign
> For $F(t) = \int_a^b f(x,t)\,dx$ (improper endpoints allowed), if $f$ and $\partial_t f$ are continuous in $(x,t)$ on the integration range and for $t$ near $t_0$, and satisfy uniform integrable bounds
> $$
> |f(x,t)| \le A(x), \qquad |\partial_t f(x,t)| \le B(x)
> $$
> throughout the same $t$-neighborhood, then:
> $$
> F'(t_0) = \int_a^b \partial_t f(x,t_0)\,dx
> $$
> On a compact interval, continuity on the compact rectangle gives constant bounds; on an infinite interval, a constant bound is generally not integrable.

> [!trap] When limit or differentiation swaps fail
> - **Pointwise convergence is not enough:** $f_n(x) = nx(1-x^2)^n$ on $[0,1]$ tends pointwise to $0$, yet $\int_0^1 f_n(x)\,dx = \frac{n}{2(n+1)} \to \frac{1}{2}$ (not uniform).
> - **Missing continuity / integrable majorant:** for $f(x,t) = xt^3/(x^2+t^2)^2$ ($f(0,0)=0$) on $[0,1]$, $F(t) = \frac{t}{2(1+t^2)}$ has $F'(0) = \frac{1}{2}$, whereas $\int_0^1 \partial_t f(x,0)\,dx = 0$ (along $t=x>0$, $\partial_t f = 1/(4x)$).

> [!formula] Laplace integral via parameter differentiation
> Starting from $\int_0^\infty e^{-tx}\,dx = 1/t$ ($t > 0$), restricting to $t \ge c > 0$ gives integrable majorants $x^k e^{-cx}$ on $x \ge 0$, yielding for integers $n \ge 0$:
> $$
> \int_0^{\infty} x^n e^{-tx}\,dx = \frac{n!}{t^{n+1}} \qquad (t > 0)
> $$
