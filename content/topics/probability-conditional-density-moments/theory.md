# Conditional density, expectation and variance

## Conditional density, expectation and variance

*Source: Pishro-Nik, online probability textbook at ProbabilityCourse.com, §5.2.3, Example 5.21 (first question) and following example. [Original page](https://www.probabilitycourse.com/chapter5/5_2_3_conditioning_independence.php).*

> [!quiz] Worked example
> Let $X$ and $Y$ be two jointly continuous random variables with joint PDF
>
> $$
> f_{XY}(x,y)=\begin{cases}
> \frac{x^2}{4}+\frac{y^2}{4}+\frac{xy}{6}&0\le x\le1,\ 0\le y\le2\\
> 0&\text{otherwise}
> \end{cases}
> $$
>
> For $0\le y\le2$, find the conditional PDF of $X$ given $Y=y$.
>
> Let $X$ and $Y$ be as in Example 5.21. Find $E[X\mid Y=1]$ and $\operatorname{Var}(X\mid Y=1)$.
>
> > [!solution]- Solution
> > Let us first find the marginal PDF of $Y$. We have
> >
> > $$
> > \begin{aligned}
> > f_Y(y)&=\int_0^1\frac{x^2}{4}+\frac{y^2}{4}+\frac{xy}{6}\,dx\\
> > &=\frac{3y^2+y+1}{12},\qquad\text{for }0\le y\le2.
> > \end{aligned}
> > $$
> >
> > Thus, for $0\le y\le2$, we obtain
> >
> > $$
> > \begin{aligned}
> > f_{X\mid Y}(x\mid y)&=\frac{f_{XY}(x,y)}{f_Y(y)}\\
> > &=\frac{3x^2+3y^2+2xy}{3y^2+y+1},\qquad\text{for }0\le x\le1.
> > \end{aligned}
> > $$
> >
> > Thus, for $0\le y\le2$, we have
> >
> > $$
> > f_{X\mid Y}(x\mid y)=\begin{cases}
> > \frac{3x^2+3y^2+2xy}{3y^2+y+1}&0\le x\le1\\
> > 0&\text{otherwise}
> > \end{cases}
> > $$
> >
> > $$
> > \begin{aligned}
> > E[X\mid Y=1]&=\int_{-\infty}^{\infty}xf_{X\mid Y}(x\mid 1)\,dx\\
> > &=\int_0^1 x\left.\frac{3x^2+3y^2+2xy}{3y^2+y+1}\right|_{y=1}\,dx\\
> > &=\int_0^1 x\frac{3x^2+3+2x}{3+1+1}\,dx\quad(y=1)\\
> > &=\frac15\int_0^1 3x^3+2x^2+3x\,dx\\
> > &=\frac7{12},
> > \end{aligned}
> > $$
> >
> > $$
> > \begin{aligned}
> > E[X^2\mid Y=1]&=\int_{-\infty}^{\infty}x^2f_{X\mid Y}(x\mid 1)\,dx\\
> > &=\frac15\int_0^1 3x^4+2x^3+3x^2\,dx\\
> > &=\frac{21}{50}.
> > \end{aligned}
> > $$
> >
> > So we have
> >
> > $$
> > \begin{aligned}
> > \operatorname{Var}(X\mid Y=1)&=E[X^2\mid Y=1]-(E[X\mid Y=1])^2\\
> > &=\frac{21}{50}-\left(\frac7{12}\right)^2\\
> > &=\frac{287}{3600}.
> > \end{aligned}
> > $$
