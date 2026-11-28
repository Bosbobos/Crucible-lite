> [!formula] Change of variables (1D & multidimensional)
> - **1D:** for $Y=g(X)$ with $g$ differentiable and strictly monotone, $x=g^{-1}(y)$:
> $$
> \begin{gathered}
> f_Y(y) = f_X(x)\left|\frac{dx}{dy}\right| \\[6pt]
> Y = a+bX\;\;(b\ne 0) \implies f_Y(y) = \frac{1}{|b|}\,f_X\!\left(\frac{y-a}{b}\right)
> \end{gathered}
> $$
> - **Multidimensional:** if $\mathbf Y=g(\mathbf X)$ is invertible on a domain containing the support of $\mathbf X$, with continuously differentiable inverse and nonzero Jacobian determinant:
> $$
> f_{\mathbf Y}(\mathbf y) = f_{\mathbf X}(\mathbf x)\left|\det\frac{\partial\mathbf x}{\partial\mathbf y}\right|, \qquad \mathbf x = g^{-1}(\mathbf y)
> $$
> Note $\left|\det\frac{\partial\mathbf x}{\partial\mathbf y}\right|=\left|\det\frac{\partial\mathbf y}{\partial\mathbf x}\right|^{-1}$; express the final PDF in the new variables and state their support.

> [!formula] Convolutions (sums of independent r.v.s)
> For **independent** $X,Y$ and $T=X+Y$ (or swap $X$ and $Y$):
> $$
> \begin{gathered}
> P(T=t) = \sum_x P(Y=t-x)P(X=x) \qquad \text{(discrete)} \\[6pt]
> f_T(t) = \int_{-\infty}^{\infty} f_Y(t-x)f_X(x)\,dx \qquad \text{(continuous)}
> \end{gathered}
> $$
> The supports of both factors determine the actual integration limits.

> [!definition] Gamma function & Gamma distribution
> For $a>0$, $\Gamma(a)=\int_0^{\infty} x^{a-1}e^{-x}\,dx$ satisfies $\Gamma(a+1)=a\Gamma(a)$ and $\Gamma(n)=(n-1)!$ (positive integers $n$). For $a,\lambda>0$ (rate $\lambda$), $Y\sim\operatorname{Gamma}(a,\lambda)$ has $a=1$ as $\operatorname{Expo}(\lambda)$ and:
> $$
> \begin{gathered}
> f_Y(y) = \frac{\lambda^a}{\Gamma(a)}\,y^{a-1}e^{-\lambda y} \qquad (y>0) \\[6pt]
> E(Y) = \frac{a}{\lambda}, \qquad \operatorname{Var}(Y) = \frac{a}{\lambda^2} \\[4pt]
> E(Y^c) = \lambda^{-c}\frac{\Gamma(a+c)}{\Gamma(a)} \qquad (c>-a)
> \end{gathered}
> $$

> [!formula] Order statistics
> For i.i.d. continuous $X_1,\ldots,X_n$ with CDF $F$ and PDF $f$, sorted as $X_{(1)}\le\cdots\le X_{(n)}$:
> $$
> \begin{gathered}
> F_{X_{(n)}}(x) = F(x)^n, \qquad F_{X_{(1)}}(x) = 1-(1-F(x))^n \\[6pt]
> P(X_{(j)}\le x) = \sum_{k=j}^{n}\binom{n}{k}F(x)^k(1-F(x))^{n-k} \\[6pt]
> f_{X_{(j)}}(x) = n\binom{n-1}{j-1}f(x)F(x)^{j-1}(1-F(x))^{n-j}
> \end{gathered}
> $$

> [!trap] Transformation pitfalls
> - **Non-injective $g$:** when $g$ is not one-to-one (e.g., $Y=X^2$), do not apply the 1D density formula directly—find $F_Y(y)=P(g(X)\le y)$ first and differentiate.
> - **Discrete transformations:** discrete PMFs transform by matching events, without a Jacobian.
> - **Independence in convolutions:** substituting $x$ for $X$ alone does not drop the conditioning on $\{X=x\}$; independence of $X,Y$ is required.
> - **Order statistics are dependent:** sorting is not invertible, so the invertible change-of-variables theorem cannot be applied directly.
