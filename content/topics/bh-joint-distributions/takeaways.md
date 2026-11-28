> [!definition] Joint, marginal & conditional distributions
> Joint CDF: $F_{X,Y}(x,y)=P(X\le x,Y\le y)$. Conditional formulas require $P(X=x)>0$ (discrete) or $f_X(x)>0$ (continuous).
>
> | Quantity | Discrete | Continuous |
> |---|---|---|
> | Joint | $p_{X,Y}(x,y)=P(X=x,Y=y)$ | $f_{X,Y}(x,y)=\dfrac{\partial^2}{\partial x\,\partial y}F_{X,Y}(x,y)$ |
> | Total / region | $\sum_{x,y} p_{X,Y}(x,y)=1$ | $P((X,Y)\in A)=\iint_A f_{X,Y}(x,y)\,dx\,dy$ |
> | Marginal $X$ | $p_X(x)=\sum_y p_{X,Y}(x,y)$ | $f_X(x)=\int_{-\infty}^{\infty} f_{X,Y}(x,y)\,dy$ |
> | Conditional $Y\mid X$ | $P(Y=y\mid X=x)=\dfrac{p_{X,Y}(x,y)}{p_X(x)}$ | $f_{Y\mid X}(y\mid x)=\dfrac{f_{X,Y}(x,y)}{f_X(x)}$ |

> [!formula] Continuous Bayes' rule & law of total probability
> From $f_{X,Y}(x,y)=f_{Y\mid X}(y\mid x)f_X(x)=f_{X\mid Y}(x\mid y)f_Y(y)$:
> $$
> \begin{gathered}
> f_{Y\mid X}(y\mid x) = \frac{f_{X\mid Y}(x\mid y)f_Y(y)}{f_X(x)} \\[6pt]
> f_X(x) = \int_{-\infty}^{\infty} f_{X\mid Y}(x\mid y)f_Y(y)\,dy
> \end{gathered}
> $$

> [!formula] Two-dimensional LOTUS
> When the expectation exists, compute $E(g(X,Y))$ directly from the joint distribution without finding the distribution of $g(X,Y)$:
> $$
> \begin{gathered}
> E(g(X,Y)) = \sum_x\sum_y g(x,y)P(X=x,Y=y) \qquad \text{(discrete)} \\[6pt]
> E(g(X,Y)) = \int_{-\infty}^{\infty}\!\!\int_{-\infty}^{\infty} g(x,y)f_{X,Y}(x,y)\,dx\,dy \qquad \text{(continuous)}
> \end{gathered}
> $$

> [!theorem] Independence of continuous r.v.s
> Continuous $X,Y$ with a joint PDF are **independent** iff for all $x,y$:
> $$
> f_{X,Y}(x,y) = f_X(x)f_Y(y)
> $$
> Equivalently, $f_{Y\mid X}(y\mid x)=f_Y(y)$, or $f_{X,Y}(x,y)=g(x)h(y)$ for all $x,y$ with nonnegative $g,h$.

> [!definition] Multivariate Normal (MVN)
> - $(X_1,\ldots,X_k)$ is **Multivariate Normal** iff every linear combination $t_1X_1+\cdots+t_kX_k$ is Normal (including constants as degenerate Normals with variance $0$).
> - Within an MVN vector, **uncorrelated components are independent**.

> [!trap] Joint distribution pitfalls
> - **Marginals do not fix the joint:** marginal distributions alone do not determine the joint distribution.
> - **Respect the support:** marginal integration limits must respect the support of $f_{X,Y}$; factorization $g(x)h(y)$ must hold **everywhere**, including outside the support (e.g., uniform on the unit disk is not independent).
> - **Normal marginals $\not\Rightarrow$ MVN:** Normal marginals alone do not guarantee joint Normality or that uncorrelated components are independent.
