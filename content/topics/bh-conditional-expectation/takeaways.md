> [!definition] Conditional expectation given an event & LOTE
> For an event $A$ with $P(A)>0$ (when the expectation exists), $E(Y\mid A)$ is a **number**:
> $$
> \begin{gathered}
> E(Y\mid A) = \sum_y y\,P(Y=y\mid A) \qquad \text{(discrete)} \\[6pt]
> E(Y\mid A) = \int_{-\infty}^{\infty} y\,f(y\mid A)\,dy \qquad \text{(continuous)}
> \end{gathered}
> $$
> **Law of total expectation (LOTE):** if $A_1,\ldots,A_n$ partition the sample space with $P(A_i)>0$ for each $i$ (basis for first-step waiting-time analysis):
> $$
> E(Y) = \sum_{i=1}^{n} E(Y\mid A_i)P(A_i)
> $$

> [!definition] Conditional expectation given a random variable
> Compute $g(x)=E(Y\mid X=x)$ using the conditional PMF or PDF for fixed $x$, then substitute $X$:
> $$
> E(Y\mid X) = g(X)
> $$
> Unlike $E(Y\mid A)$, $E(Y\mid X)$ is a **random variable** (a function of $X$).

> [!theorem] Core properties & Adam's law
> Assuming the indicated expectations exist:
> $$
> \begin{gathered}
> X,Y \text{ independent} \implies E(Y\mid X) = E(Y) \\[4pt]
> E(h(X)Y\mid X) = h(X)E(Y\mid X), \qquad E(h(X)\mid X) = h(X) \\[4pt]
> E(Y_1+Y_2\mid X) = E(Y_1\mid X) + E(Y_2\mid X)
> \end{gathered}
> $$
> **Adam's law** (tower property / law of iterated expectation) and extra conditioning:
> $$
> \begin{gathered}
> E\bigl(E(Y\mid X)\bigr) = E(Y) \\[4pt]
> E\bigl(E(Y\mid X,Z)\mid Z\bigr) = E(Y\mid Z)
> \end{gathered}
> $$

> [!theorem] Conditional variance & Eve's law
> Conditional variance is a random variable (a function of $X$):
> $$
> \begin{aligned}
> \operatorname{Var}(Y\mid X) &= E\bigl((Y-E(Y\mid X))^2\mid X\bigr) \\[4pt]
> &= E(Y^2\mid X) - \bigl(E(Y\mid X)\bigr)^2
> \end{aligned}
> $$
> **Eve's law** (when $E(Y^2)<\infty$, splitting total variance into within-group and between-group parts):
> $$
> \operatorname{Var}(Y) = E\bigl(\operatorname{Var}(Y\mid X)\bigr) + \operatorname{Var}\bigl(E(Y\mid X)\bigr)
> $$

> [!trap] Conditional expectation pitfalls
> - **Number vs. random variable:** $E(Y\mid A)$ is a number, whereas $E(Y\mid X)$ and $\operatorname{Var}(Y\mid X)$ are random variables.
> - **Linearity applies only on the left:** $E(Y_1+Y_2\mid X)$ splits, but you cannot split the conditioning side (e.g., $X_1+X_2$).
> - **$E(Y\mid X)=E(Y)$ does not imply independence:** e.g., $Z\sim N(0,1)$ and $Y=Z^2$ satisfy $E(Z\mid Y)=0=E(Z)$ yet are dependent.
