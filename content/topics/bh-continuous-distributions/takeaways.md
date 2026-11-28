> [!definition] PDF, CDF, expectation & LOTUS
> A continuous r.v. has PDF $f(x)=F'(x)\ge 0$ with $\int_{-\infty}^{\infty} f(x)\,dx=1$:
> $$
> \begin{gathered}
> F(x) = \int_{-\infty}^{x} f(t)\,dt, \qquad P(a<X\le b) = F(b)-F(a) = \int_a^b f(x)\,dx \\[6pt]
> E(X) = \int_{-\infty}^{\infty} x f(x)\,dx, \qquad E(g(X)) = \int_{-\infty}^{\infty} g(x) f(x)\,dx
> \end{gathered}
> $$
> Expectation and continuous LOTUS hold when the expectations exist; linearity of expectation continues to hold.

> [!formula] Named continuous distributions
>
> | Distribution | PDF $f(x)$ | CDF $F(x)$ | Key properties |
> |---|---|---|---|
> | $\operatorname{Unif}(a,b)$ ($a<b$) | $\dfrac{1}{b-a}$ on $(a,b)$ | $\dfrac{x-a}{b-a}$ on $(a,b)$ | $P(c<U<d)=\frac{d-c}{b-a}$; $U\mid(c<U<d)\sim\operatorname{Unif}(c,d)$ for $(c,d)\subseteq(a,b)$ |
> | $N(0,1)$ | $\varphi(z)=\dfrac{1}{\sqrt{2\pi}}e^{-z^2/2}$ | $\Phi(z)=\int_{-\infty}^{z}\varphi(t)\,dt$ | $E(Z)=0$, $\operatorname{Var}(Z)=1$, odd moments $0$, $\Phi(z)=1-\Phi(-z)$ |
> | $N(\mu,\sigma^2)$ ($\sigma>0$) | $\dfrac{1}{\sigma}\varphi\!\left(\dfrac{x-\mu}{\sigma}\right)$ | $\Phi\!\left(\dfrac{x-\mu}{\sigma}\right)$ | $X=\mu+\sigma Z$, $E(X)=\mu$, $\operatorname{Var}(X)=\sigma^2$ |
> | $\operatorname{Expo}(\lambda)$ ($\lambda>0$) | $\lambda e^{-\lambda x}$ ($x>0$) | $1-e^{-\lambda x}$ ($x>0$) | $E(X)=1/\lambda$, $\operatorname{Var}(X)=1/\lambda^2$, memoryless |

> [!formula] Standardization, MGF & sums of independent Normals
> For $X\sim N(\mu,\sigma^2)$ ($\sigma>0$), standardization gives:
> $$
> \frac{X-\mu}{\sigma} \sim N(0,1)
> $$
> The **moment generating function** is $M_X(t)=E(e^{tX})$ when finite on an open interval containing $0$. If $X_1\sim N(\mu_1,\sigma_1^2)$ and $X_2\sim N(\mu_2,\sigma_2^2)$ are **independent**, multiplying their MGFs gives:
> $$
> X_1 + X_2 \sim N(\mu_1+\mu_2,\,\sigma_1^2+\sigma_2^2)
> $$

> [!theorem] Memoryless property of the Exponential
> For $X\sim\operatorname{Expo}(\lambda)$ and $s,t>0$:
> $$
> \begin{gathered}
> P(X\ge s+t\mid X\ge s) = P(X\ge t) = e^{-\lambda t} \\[4pt]
> E(X\mid X\ge s) = s + \frac{1}{\lambda}
> \end{gathered}
> $$
> After waiting $s$ units without an arrival, the additional wait still follows $\operatorname{Expo}(\lambda)$.

> [!trap] Continuous distribution pitfalls
> - **Density $\ne$ probability:** $f(x)$ can exceed $1$; integrate $f(x)$ to obtain probabilities.
> - **Single points have probability $0$:** $P(X=x)=0$, so endpoints do not affect probabilities (unlike discrete r.v.s).
> - **Multiply $Z$ by $\sigma$, not $\sigma^2$:** $N(\mu,\sigma^2)$ is $X=\mu+\sigma Z$.
> - **Independence for Normal sums:** variances add in $X_1+X_2\sim N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2)$ because $X_1,X_2$ are independent.
