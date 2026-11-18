# Unbiased estimators

## Unbiased estimators

*Source: Pishro-Nik Introduction to Probability Statistics and Random Processes, §8.2.5, second unnumbered Problem. [Original page](https://www.probabilitycourse.com/chapter8/8_2_5_solved_probs.php).*

> [!quiz] Worked example
> Prove the following:
>
> If $\hat\Theta_1$ is an unbiased estimator for $\theta$, and $W$ is a zero mean random variable, then
>
> $$
> \hat\Theta_2=\hat\Theta_1+W
> $$
>
> is also an unbiased estimator for $\theta$.
>
> If $\hat\Theta_1$ is an estimator for $\theta$ such that $E[\hat\Theta_1]=a\theta+b$, where $a\neq0$, show that
>
> $$
> \hat\Theta_2=\frac{\hat\Theta_1-b}{a}
> $$
>
> is an unbiased estimator for $\theta$.
>
> > [!solution]- Solution
> > We have
> >
> > $$
> > \begin{aligned}
> > E[\hat\Theta_2]&=E[\hat\Theta_1]+E[W]\\
> > &\qquad(\text{by linearity of expectation})\\
> > &=\theta+0\\
> > &\qquad(\text{since }\hat\Theta_1\text{ is unbiased and }EW=0)\\
> > &=\theta.
> > \end{aligned}
> > $$
> >
> > Thus, $\hat\Theta_2$ is an unbiased estimator for $\theta$.
> >
> > We have
> >
> > $$
> > \begin{aligned}
> > E[\hat\Theta_2]&=\frac{E[\hat\Theta_1]-b}{a}\\
> > &\quad(\text{by linearity of expectation})\\
> > &=\frac{a\theta+b-b}{a}\\
> > &=\theta.
> > \end{aligned}
> > $$
> >
> > Thus, $\hat\Theta_2$ is an unbiased estimator for $\theta$.
