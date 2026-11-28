> [!definition] Random variables, PMF & CDF
> A **random variable** is a function $X:S\to\mathbb R$; $X$ is **discrete** if it lies in a finite or countably infinite list with probability $1$, with **support** $\{x:P(X=x)>0\}$.
> $$
> \begin{gathered}
> p_X(x) = P(X=x) \qquad \text{(discrete PMF)} \\[4pt]
> F_X(x) = P(X\le x) \qquad \text{(CDF, all r.v.s)}
> \end{gathered}
> $$
> A valid CDF is increasing (allowing flat regions), right-continuous, with $\lim_{x\to-\infty}F_X(x)=0$ and $\lim_{x\to\infty}F_X(x)=1$; for discrete $X$, its jump height at $x$ is $P(X=x)$.

> [!definition] Independence of random variables
> $X_1,\ldots,X_n$ are **independent** iff for all real $x_1,\ldots,x_n$:
> $$
> P(X_1\le x_1,\ldots,X_n\le x_n) = \prod_{j=1}^{n} P(X_j\le x_j)
> $$
> - For discrete $X,Y$, equivalently $P(X=x,Y=y)=P(X=x)P(Y=y)$ for all $x,y$ in their supports.
> - Infinitely many r.v.s are independent when every finite subset is independent.

> [!formula] Named discrete distributions
> With $p\in(0,1)$ and $q=1-p$ where applicable:
>
> | Distribution | PMF / relation | Support & moments |
> |---|---|---|
> | $\operatorname{Bern}(p)$ | $P(X=1)=p,\; P(X=0)=1-p$ | $\{0,1\}$; single trial |
> | $\operatorname{Bin}(n,p)$ | $\displaystyle\binom{n}{k}p^k(1-p)^{n-k}$ | $k=0,\ldots,n$; successes in $n$ indep. trials |
> | $\operatorname{HGeom}(w,b,n)$ | $\displaystyle\frac{\binom{w}{k}\binom{b}{n-k}}{\binom{w+b}{n}}$ | $0\le k\le w$, $0\le n-k\le b$; without replacement |
> | $\operatorname{Geom}(p)$ | $q^k p$ | $k=0,1,\ldots$; failures before 1st success; $E(X)=q/p$ |
> | $\operatorname{FS}(p)$ | $Y-1\sim\operatorname{Geom}(p)$ | total trials incl. 1st success; $E(Y)=1/p$ |
> | $\operatorname{NBin}(r,p)$ | $\displaystyle\binom{n+r-1}{r-1}p^r q^n$ | $n=0,1,\ldots$; failures before $r$th success |
> | $\operatorname{Pois}(\lambda)$ ($\lambda>0$) | $\displaystyle\frac{e^{-\lambda}\lambda^k}{k!}$ | $k=0,1,\ldots$; $E(X)=\lambda$, $\operatorname{Var}(X)=\lambda$ |

> [!trap] Notation & convention pitfalls
> - **Never write "$P(X)$":** probabilities apply to events such as $\{X=x\}$, not random variables.
> - **Same distribution $\ne$ same r.v.:** identically distributed r.v.s need not take the same value.
> - **Geometric convention:** $\operatorname{Geom}(p)$ excludes the first success; $\operatorname{FS}(p)$ includes it.
> - **Stopping rules:** Binomial counts successes in a fixed number of trials; Negative Binomial counts failures until a fixed number of successes.
> - **Check all values for independence:** factorization must hold for every choice of values, not just one pair.
