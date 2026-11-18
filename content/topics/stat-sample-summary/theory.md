# Sample mean and variance

## 8.2.5 Sample mean and variance

*Source: Hossein Pishro-Nik, Introduction to Probability, Statistics, and Random Processes, §8.2.5, first unnumbered Problem and Solution. [Original page](https://www.probabilitycourse.com/chapter8/8_2_5_solved_probs.php).*

> [!quiz] Worked example
> Let $X$ be the height of a randomly chosen individual from a population. In order to estimate the mean and variance of $X$, we observe a random sample $X_1,X_2,\cdots,X_7$. Thus, $X_i$'s are i.i.d. and have the same distribution as $X$. We obtain the following values (in centimeters):
>
> $$
> 166.8,\ 171.4,\ 169.1,\ 178.5,\ 168.0,\ 157.9,\ 170.1
> $$
>
> Find the values of the sample mean, the sample variance, and the sample standard deviation for the observed sample.
>
> > [!solution]- Solution
> > $$
> > \overline{X}=\frac{X_1+X_2+X_3+X_4+X_5+X_6+X_7}{7}=\frac{166.8+171.4+169.1+178.5+168.0+157.9+170.1}{7}=168.8.
> > $$
> >
> > The sample variance is given by
> >
> > $$
> > S^2=\frac{1}{7-1}\sum_{k=1}^7(X_k-168.8)^2=37.7.
> > $$
> >
> > Finally, the sample standard deviation is given by
> >
> > $$
> > =\sqrt{S^2}=6.1.
> > $$
> >
> > The following MATLAB code can be used to obtain these values:
> > ```matlab
> > x=[166.8, 171.4, 169.1, 178.5, 168.0, 157.9, 170.1];
> > m=mean(x);
> > v=var(x);
> > s=std(x);
> > ```
