> [!definition] Discrete expectation & LOTUS
> For a discrete r.v. $X$ and $g:\mathbb R\to\mathbb R$ (when expectations exist):
> $$
> \begin{gathered}
> E(X) = \sum_x x\,P(X=x) \\[4pt]
> E(g(X)) = \sum_x g(x)\,P(X=x)
> \end{gathered}
> $$
> - For infinite support, a finite expectation requires $\sum_x |x|P(X=x)<\infty$.
> - **LOTUS** uses the PMF of $X$ directly without finding the distribution of $g(X)$.

> [!theorem] Linearity & indicator fundamental bridge
> For r.v.s with finite expectations and any constant $c$ (even when dependent):
> $$
> E(X+Y) = E(X) + E(Y), \qquad E(cX) = cE(X)
> $$
> The indicator $I_A$ ($1$ if $A$ occurs, $0$ otherwise) obeys the **fundamental bridge** and indicator identities:
> $$
> \begin{gathered}
> E(I_A) = P(A) \\[4pt]
> I_A^k = I_A \;\;(k\ge 1), \qquad I_{A^c} = 1 - I_A \\[4pt]
> I_{A\cap B} = I_A I_B, \qquad I_{A\cup B} = I_A + I_B - I_A I_B
> \end{gathered}
> $$
> Write counting r.v.s as sums of indicators, then apply the bridge and linearity.

> [!definition] Variance & standard deviation
> For an r.v. with finite second moment:
> $$
> \begin{gathered}
> \operatorname{Var}(X) = E\bigl((X-EX)^2\bigr) = E(X^2) - (EX)^2 \\[4pt]
> \operatorname{SD}(X) = \sqrt{\operatorname{Var}(X)} \\[4pt]
> \operatorname{Var}(X+c) = \operatorname{Var}(X), \qquad \operatorname{Var}(cX) = c^2\operatorname{Var}(X)
> \end{gathered}
> $$
> $\operatorname{Var}(X)\ge 0$, with $\operatorname{Var}(X)=0$ iff $X$ is constant with probability $1$.

> [!formula] Covariance, correlation & variance of sums
> For r.v.s with finite second moments ($\operatorname{Cov}$ is symmetric and linear in each argument):
> $$
> \begin{gathered}
> \operatorname{Cov}(X,Y) = E\bigl((X-EX)(Y-EY)\bigr) = E(XY) - E(X)E(Y) \\[4pt]
> \operatorname{Corr}(X,Y) = \frac{\operatorname{Cov}(X,Y)}{\sqrt{\operatorname{Var}(X)\operatorname{Var}(Y)}} \qquad (\operatorname{Var}(X),\operatorname{Var}(Y)>0)
> \end{gathered}
> $$
> Variance of sums and differences:
> $$
> \begin{gathered}
> \operatorname{Var}(X\pm Y) = \operatorname{Var}(X) + \operatorname{Var}(Y) \pm 2\operatorname{Cov}(X,Y) \\[4pt]
> \operatorname{Var}\!\left(\sum_{j=1}^{n} X_j\right) = \sum_{j=1}^{n}\operatorname{Var}(X_j) + 2\sum_{i<j}\operatorname{Cov}(X_i,X_j)
> \end{gathered}
> $$

> [!theorem] Independence & zero covariance
> Independent random variables are **uncorrelated**: $\operatorname{Cov}(X,Y)=0$ and $E(XY)=E(X)E(Y)$, so the covariance terms in $\operatorname{Var}\!\left(\sum_{j=1}^{n}X_j\right)$ vanish.

> [!trap] Expectation, variance & correlation pitfalls
> - **$EX^2$ means $E(X^2)$**, not $(EX)^2$; expectation is taken last unless parentheses indicate otherwise.
> - **$E(g(X))\ne g(E(X))$** in general.
> - **Never subtract variances:** $\operatorname{Var}(X-Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)-2\operatorname{Cov}(X,Y)$, even for independent variables.
> - **Uncorrelated $\not\Rightarrow$ independent:** covariance measures only linear association (e.g., $X\sim N(0,1)$ and $Y=X^2$ have $\operatorname{Cov}(X,Y)=0$ but are dependent).
