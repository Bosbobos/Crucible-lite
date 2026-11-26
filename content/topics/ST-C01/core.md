# Как устроена оценка параметра

[Задача для начала · P-206 · Оценка вероятности успеха](study-problem:P-206)

<!-- include: stat-estimators/takeaways -->

<!-- include: stat-method-of-moments/takeaways -->

<!-- include: stat-likelihood/takeaways -->

[Открыть полную теорию](study-material:ST-C01/theory)

## Самопроверка

> [!quiz] Сохранение несмещённости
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

*Источник задания и разбора.* [stat-unbiased-estimators](study-material:stat-unbiased-estimators/theory#unbiased-estimators)

> [!quiz] Один момент экспоненциальной модели
> $X_1,X_2,\ldots,X_n\sim\operatorname{Exponential}(\lambda)$.
>
> > [!solution]- Solution
> > Step 1.
> >
> > $$
> > \mu_1=E(X_i)=\frac1\lambda
> > $$
> >
> > Step 2: Solve for $\lambda$
> >
> > $$
> > \lambda=\frac1{\mu_1}\Rightarrow\hat\lambda=\frac1{\hat\mu_1}=\frac1{\overline X}
> > $$

*Источник задания и разбора.* [stat-exponential-moments](study-material:stat-exponential-moments/theory#exponential-distribution)

> [!quiz] Правдоподобие экспоненциальной выборки
> Independent lifetimes $2,3,1,3,4$ follow an exponential model with unknown rate $\lambda$. Find the maximum likelihood estimate.
>
> > [!solution]- Ответ
> > The likelihood is $\lambda^5e^{-13\lambda}$. The log likelihood $5\log\lambda-13\lambda$ increases until $\lambda=5/13$ and decreases after it. Hence $\widehat\lambda=5/13$.

*Источник задания и разбора.* MIT 18.05, Spring 2022, Class 10: Maximum Likelihood Estimates, §§2–4, including Example 3. §3.2, Example 3, PDF с. 4. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/mit18_05_s22_class10-prep-b.pdf)
