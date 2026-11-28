> [!theorem] Sum–integral inequality & integral test
> For $f$ positive and decreasing on $[1,\infty)$, with $s_n = \sum_{k=1}^n f(k)$ and $t_n = \int_1^n f(x)\,dx$:
> $$
> s_n - f(1) \le t_n \le s_n - f(n)
> $$
> - Since $s_n$ and $t_n$ differ by a bounded amount, the series and improper integral converge or diverge together.
> - Example: $f(x) = 1/x$ gives $t_n = \log n$, so harmonic partial sums grow as $\log n$ and diverge.

> [!steps] Reduction formula strategy
> 1. Use integration by parts to express an integral of power $n$ in terms of a lower power.
> 2. For $\sin^n x$, split as $\sin^{n-1}x\sin x$, integrate $\sin x$, replace $\cos^2 x = 1 - \sin^2 x$, and collect the $\int \sin^n x\,dx$ terms.
> 3. Repeat until reaching an elementary base integral ($\int 1\,dx$ or $\int \sin x\,dx$).

> [!formula] Sine power reduction ($n \ge 2$)
> $$
> \int \sin^n x\,dx = -\frac{\sin^{n-1}x\cos x}{n} + \frac{n-1}{n}\int \sin^{n-2}x\,dx
> $$
> Understood up to an additive constant.
