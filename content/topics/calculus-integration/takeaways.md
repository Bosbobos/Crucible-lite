> [!theorem] Integral average & fundamental theorems
> For $f$ continuous on $[a,b]$ with minimum $m$ and maximum $M$, and any primitive $P$ on the interval:
> $$
> \begin{gathered}
> m \le \frac{1}{b-a} \int_a^b f(x)\,dx = f(c) \le M \qquad \text{for some } c \in [a,b] \\[6pt]
> A(x) = \int_c^x f(t)\,dt \implies A'(x) = f(x) \\[6pt]
> \int_c^x f(t)\,dt = P(x) - P(c)
> \end{gathered}
> $$

> [!formula] Substitution & integration by parts
> - **Substitution:** for an integrand $f[g(x)]g'(x)$, set $u = g(x)$ to obtain $\int f(u)\,du$, find a primitive in $u$, and replace $u$ by $g(x)$.
> - **Integration by parts** (may need to be applied more than once):
> $$
> \int_a^b f(x)g'(x)\,dx = f(b)g(b) - f(a)g(a) - \int_a^b f'(x)g(x)\,dx
> $$

> [!steps] Partial fractions for rational integrands
> 1. Divide first if the numerator degree is at least the denominator degree.
> 2. Decompose the proper rational function into simpler fractions.
> 3. Multiply the proposed decomposition by the denominator and solve for coefficients by equating powers or choosing suitable $x$-values.

> [!formula] Half-angle tangent substitution ($u = \tan(x/2)$)
> Converts rational expressions in $\sin x$ and $\cos x$ into rational functions of $u$:
> $$
> \begin{gathered}
> \sin x = \frac{2u}{1+u^2}, \qquad \cos x = \frac{1-u^2}{1+u^2} \\[6pt]
> dx = \frac{2\,du}{1+u^2}
> \end{gathered}
> $$

> [!formula] Tangent substitution for $\sqrt{a^2 + u^2}$ ($a > 0$)
> Complete the square first if a quadratic appears, then choose $-\pi/2 < \theta < \pi/2$:
> $$
> \begin{gathered}
> u = a\tan\theta, \qquad du = a\sec^2\theta\,d\theta \\[4pt]
> \sqrt{a^2 + u^2} = a\sec\theta
> \end{gathered}
> $$
> Return to the original variable using $\tan\theta = u/a$.
