# Method of moments for a gamma distribution

## Method of moments for a gamma distribution

*Source: Penn State Department of Statistics, STAT 415 Introduction to Mathematical Statistics, Lesson 3 Estimation (Part II), Section 3.2 Method of Moments, §3.2, Example 3.10. [Original page](https://online.stat.psu.edu/stat415/Lesson03).*

> [!quiz] Worked example
> Let $X_1,X_2,\dots,X_n$ be gamma random variables with parameters $\alpha$ and $\theta$, so that the probability density function is:
>
> $$
> f(x_i)=\frac{1}{\Gamma(\alpha)\theta^\alpha}x^{\alpha-1}e^{-x/\theta}
> $$
>
> for $x>0$. Therefore, the likelihood function:
>
> $$
> L(\alpha,\theta)=\left(\frac1{\Gamma(\alpha)\theta^\alpha}\right)^n(x_1x_2\ldots x_n)^{\alpha-1}\exp\left[-\frac1\theta\sum x_i\right]
> $$
>
> is difficult to differentiate because of the gamma function $\Gamma(\alpha)$. So, rather than finding the maximum likelihood estimators, what are the method of moments estimators of $\alpha$ and $\theta$?
>
> > [!solution]- Solution
> > The first theoretical moment about the origin is:
> >
> > $$
> > E(X_i)=\alpha\theta
> > $$
> >
> > And the second theoretical moment about the mean is:
> >
> > $$
> > \operatorname{Var}(X_i)=E\left[(X_i-\mu)^2\right]=\alpha\theta^2
> > $$
> >
> > Again, since we have two parameters for which we are trying to derive method of moments estimators, we need two equations. Equating the first theoretical moment about the origin with the corresponding sample moment, we get:
> >
> > $$
> > E(X)=\alpha\theta=\frac1n\sum_{i=1}^n X_i=\bar X
> > $$
> >
> > And, equating the second theoretical moment about the mean with the corresponding sample moment, we get:
> >
> > $$
> > \operatorname{Var}(X)=\alpha\theta^2=\frac1n\sum_{i=1}^n(X_i-\bar X)^2
> > $$
> >
> > Now, we just have to solve for the two parameters $\alpha$ and $\theta$. Let’s start by solving for $\alpha$ in the first equation ($E(X)$). Doing so, we get:
> >
> > $$
> > \alpha=\frac{\bar X}{\theta}
> > $$
> >
> > Now, substituting $\alpha=\frac{\bar X}{\theta}$ into the second equation ($\operatorname{Var}(X)$), we get:
> >
> > $$
> > \alpha\theta^2=\left(\frac{\bar X}{\theta}\right)\theta^2=\bar X\theta=\frac1n\sum_{i=1}^n(X_i-\bar X)^2
> > $$
> >
> > Now, solving for $\theta$ in that last equation, and putting on its hat, we get that the method of moment estimator for $\theta$ is:
> >
> > $$
> > \hat\theta_{MM}=\frac1{n\bar X}\sum_{i=1}^n(X_i-\bar X)^2
> > $$
> >
> > And, substituting that value of $\theta$ back into the equation we have for $\alpha$, and putting on its hat, we get that the method of moment estimator for $\alpha$ is:
> >
> > $$
> > \begin{aligned}
> > \hat\alpha_{MM}&=\frac{\bar X}{\hat\theta_{MM}}\\
> > &=\frac{\bar X}{(1/n\bar X)\sum_{i=1}^n(X_i-\bar X)^2}\\
> > &=\frac{n\bar X^2}{\sum_{i=1}^n(X_i-\bar X)^2}
> > \end{aligned}
> > $$
