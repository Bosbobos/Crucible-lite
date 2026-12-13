# Chapter 13: Variance Via Covariance

## Variance Via Covariance

Additivity is a principal property of expectation. We have used it frequently to find expectation by writing the random variable as a sum of random variables whose expectation we know or can calculate. In this chapter we will study the variance of a sum of random variables. Unlike expectation, variance is not always additive. To deal with this, we will introduce the concept of *covariance*.

It is worth taking some time to understand how sample sums behave, because many interesting random variables like counts of successes can be written as sums. Binomial and hypergeometric random variables are such sums. Also, the mean of a random sample is a straightforward function of the sample sum, and you have seen that random sample means are good estimators of population means.

*Source: Adhikari & Pitman, Data 140 Textbook, Variance Via Covariance, rev 251e102.*

## 13.1 Covariance

Let $X$ be a random variable. In what follows, we will use some familiar shorthand:

- $\mu_X = E(X)$, $\sigma_X = SD(X)$

Let $D_X = X - \mu_X$ denote the deviation of $X$ from its mean. Then the variance of $X$ can be written as

$$
Var(X) = \sigma_X^2 = E(D_X^2)
$$

[🎥 Covariance: Definition](https://www.youtube.com/watch?v=0yvoSUYo2GY)

### Variance of a Sum

Now let $X$ and $Y$ be two random variables on the same space, and let $S = X+Y$. Then $E(S) = \mu_X + \mu_Y$, and the deviation of $S$ is the sum of the deviations of $X$ and $Y$:

$$
D_S ~ = ~ S - \mu_S ~ = ~ X + Y - (\mu_X + \mu_Y) ~ = ~ D_X + D_Y
$$

This gives us some insight into the variance of the sum $S$.

$$
\begin{align*}
Var(S) &= E(D_S^2) \\
&= E[(D_X + D_Y)^2] \\
&= E(D_X^2) + E(D_Y^2) + 2E(D_XD_Y) \\
&= Var(X) + Var(Y) + 2E(D_XD_Y)
\end{align*}
$$

The first thing to note is that while the expectation of a sum is the sum of the expectations, the calculation above shows that the variance of a sum is in general **not** the sum of the variances. There's an extra term.

To calculate the variance of a sum, we have to understand that extra term.

### Covariance

The *covariance of $X$ and $Y$*, denoted $Cov(X, Y)$, is the expected product of the deviations of $X$ and $Y$:

$$
Cov(X, Y) ~ = ~ E(D_XD_Y) ~=~ E\big( (X - \mu_X)(Y - \mu_Y) \big)
$$

The expectation and variance of $X$ are based on the distribution of $X$ alone. The expectation and variance of $Y$ are based on the distribution of $Y$ alone. But covariance depends on the *joint* distribution of $X$ and $Y$ and thus takes into account the relation between $X$ and $Y$.

Covariance has two main uses. First, it is a tool for calculating the variance of a sum. The fundamental calculation is the one we did above. Here is the result again, using the language of covariance.

$$
Var(X+Y) ~ = ~ Var(X) + Var(Y) + 2Cov(X, Y)
$$

> [!quiz] Quick Check
> Apply the definition of covariance to recognize $Cov(X, X)$ as a quantity you know from earlier chapters. Which quantity is it?
>
> > [!answer]- Answer
> > $Var(X)$

> [!quiz] Quick Check
> Find $Var(2X)$ in two ways:
>
> (a) by using linear transformation rules
>
> (b) by writing $Var(2X) = Var(X+X)$ and applying the formula for the variance of a sum
>
> > [!answer]- Answer
> > Both answers are $4Var(X)$

The focus of this chapter is utilizing covariance to find variances of sums. But covariance has a second important application, which we will study later in the course. Here is a preview.

[🎥 Covariance: Main Uses](https://www.youtube.com/watch?v=yJ580tGWdGg)

### Correlation

Covariance has strange units. If $X$ is measured in pounds and $Y$ in inches then $Cov(X,Y)$ is measured in pound-inches which are hard to understand. But we can get rid of the units of covariance by dividing it by the two standard deviations, and then something wonderful happens.

$$
\frac{Cov(X, Y)}{\sigma_X\sigma_Y} ~ = ~ \frac{E\big( (X - \mu_X)(Y - \mu_Y) \big)}{\sigma_X\sigma_Y} ~ = ~
E \big( \frac{X-\mu_X}{\sigma_X} \cdot \frac{Y-\mu_Y}{\sigma_Y} \big)
$$

This is the *mean of the products of standard units* which you will recognize from Data 8 as the definition of correlation.

The *correlation* between random variables $X$ and $Y$ is defined as the normalized covariance:

$$
r(X, Y) ~ = ~ \frac{Cov(X, Y)}{\sigma_X\sigma_Y}
$$

As you know, correlation is widely used in data analysis and inference. We will return to it when we study prediction. For now, you will just establish its basic properties in exercises.

*Source: Adhikari & Pitman, Data 140 Textbook, §13.1 Covariance, rev 251e102.*

## 13.2 Properties of Covariance

Let's examine how covariance behaves. In the next two sections we will use our observations to calculate variances of sample sums.

Establishing properties of covariance involves simple observations and routine algebra. We have done some of it below, and we expect that you can fill in the rest.

Recall that the covariance of $X$ and $Y$ is

$$
Cov(X, Y) ~ = ~ E(D_XD_Y) ~ = ~ E[(X - \mu_X)(Y - \mu_Y)]
$$

### Constants Don't Vary
That title has a "duh" quality. But it's still worth noting that for any constant $c$,

$$
Cov(X, c) = 0
$$

### Variance is a Covariance
Covariance is an extension of the concept of variance, because

$$
Var(X) = E(D_X^2) = E(D_XD_X) = Cov(X, X)
$$

The variance of $X$ is the covariance of $X$ and itself.

### Covariance is Symmetric
Clearly $Cov(Y, X) = Cov(X, Y)$. It follows that

$$
Var(X + Y) = Var(X) + Var(Y) + 2Cov(X, Y) = Var(X) + Var(Y) + Cov(X, Y) + Cov(Y, X)
$$

This way of thinking about the variance of a sum will be useful later.

### Covariance and Expected Products
Covariance *is* an expected product: it is the expected product of deviations. It can also be written in terms of the expected product of $X$ and $Y$, as follows.

$$
\begin{align*}
Cov(X, Y) &= E[(X - \mu_X)(Y - \mu_Y)] \\
&= E(XY) - E(X)\mu_Y - \mu_XE(Y) + \mu_X\mu_Y \\
&= E(XY) - \mu_X\mu_Y
\end{align*}
$$

So covariance is the *mean of the product minus the product of the means*.

Set $X = Y$ in this result to get the "computational" formula for the variance as the mean of the square minus the square of the mean.

This result simplifies proofs of facts about covariance, as you will see below. But as a computational tool, it is only useful when the distributions of $X$ and $Y$ are very simple – for example, when each has just a few possible values. In other calculations of covariance it is rarely a good idea to try to use this result. Rather, we will use the bilinearity property described at the end of this section.

[🎥 Uncorrelated but Not Independent](https://www.youtube.com/watch?v=_FG4CxA6_9A)

> [!quiz] Quick Check
> Let $(X, Y)$ be one point picked at random from the four points $(0, 0)$, $(1, 0)$, $(0.5, 1)$, $(1.5, 1)$.
>
> (a) Find $E(XY)$.
>
> (b) Find $Cov(X, Y)$.
>
> > [!answer]- Answer
> > (a) $0.5$
> >
> > (b) $0.125$

### Independent Implies Uncorrelated
Let $X$ and $Y$ be independent. Then

$$
\begin{align*}
E(XY) &= \sum_x\sum_y xyP(X=x, Y=y) ~~~~~~ \text{(expectation of a function)} \\
&= \sum_x\sum_y xyP(X=x)P(Y=y) ~~~~ \text{(independence)} \\
&= \sum_x xP(X=x) \sum_y yP(Y=y) \\
&= E(X)E(Y)
\end{align*}
$$

Therefore if $X$ and $Y$ are independent, then $Cov(X, Y) = 0$. We say that $X$ and $Y$ are *uncorrelated*.

To summarize, independent random variables are uncorrelated. But it is not true that uncorrelated random variables have to be independent.

[🎥 Independent Implies Uncorrelated](https://www.youtube.com/watch?v=y8GIvXI7b-s)

### Addition Rule
A routine application of the calculation of covariance using the expected product shows that for any random variables $X$, $Y$, and $Z$,

$$
Cov(X+Y, Z) ~ = ~ Cov(X, Z) + Cov(Y, Z)
$$

Just write $Cov(X+Y, Z) = E[(X+Y)Z] - E(X+Y)E(Z)$, expand both products, and collect terms.

> [!quiz] Quick Check
> Let $X$ and $Y$ be independent and suppose $Var(X) = 10$. Find $Cov(X, X+Y)$.
>
> > [!answer]- Answer
> > $10$

[🎥 Bilinearity of Covariance](https://www.youtube.com/watch?v=Fs-rX3jdErU)

### The Main Property: Bilinearity
**This property is the key to calculating covariance.** First, easy algebra shows that for constants $a$ and $b$,

$$
Cov(aX, bY) = abCov(X, Y)
$$

Put this together with the addition rule to get

$$
Cov(aX + bY, cZ) = acCov(X, Z) + bcCov(Y, Z)
$$

You can see that covariance behaves like products. By induction,

$$
Cov(\sum_{i=1}^n a_iX_i, \sum_{j=1}^m b_jY_j) ~ = ~
\sum_{i=1}^n\sum_{j=1}^m a_ib_jCov(X_i, Y_j)
$$

That might look intimidating, but in fact this property greatly simplifies calculation. It says that you can expand covariance like the product of two sums. For example,

$$
Cov(10X - Y, 3Y + Z) = 30Cov(X, Y) + 10Cov(X, Z) - 3Cov(Y, Y) - Cov(Y, Z)
$$

You can replace $Cov(Y, Y)$ by $Var(Y)$.

> [!quiz] Quick Check
> Let $Var(X) = 4$, $Var(Y) = 5$, and $Cov(X, Y) = 3$. Find $Cov(2X - Y + 7, X + 3Y - 10)$.
>
> > [!answer]- Answer
> > $8$

*Source: Adhikari & Pitman, Data 140 Textbook, §13.2 Properties of Covariance, rev 251e102.*

## 13.3 Sums of Independent Variables

After the dry, algebraic discussion of the previous section it is a relief to finally be able to compute some variances.

[🎥 Variance of a Sum](https://www.youtube.com/watch?v=M3Y_oBn2o7Y)

### The Variance of a Sum

Let $X_1, X_2, \ldots X_n$ be random variables with sum

$$
S_n = \sum_{i=1}^n X_i
$$

The variance of the sum is

$$
\begin{align*}
Var(S_n) &= Cov(S_n, S_n) \\
&= \sum_{i=1}^n\sum_{j=1}^n Cov(X_i, X_j) ~~~~ \text{(bilinearity)} \\
&= \sum_{i=1}^n Var(X_i) + \mathop{\sum \sum}_{1 \le i \ne j \le n} Cov(X_i, X_j)
\end{align*}
$$

We say that *the variance of the sum is the sum of all the variances and all the covariances*.

- The first sum has $n$ terms.
- The second sum has $n(n-1)$ terms.

Since $Cov(X_i, X_j) = Cov(X_j, X_i)$, the second sum can be written as $2\mathop{\sum \sum}_{1 \le i < j \le n} Cov(X_i, X_j)$. But we will use the form given above.

### Sum of Independent Random Variables

If $X_1, X_2 \ldots , X_n$ are independent, then all the covariance terms in the formula above are 0.

Therefore if $X_1, X_2, \ldots, X_n$ are independent, then

$$
Var(S_n) = \sum_{i=1}^n Var(X_i)
$$

Thus for independent random variables $X_1, X_2, \ldots, X_n$, both the expectation and the variance add up nicely:

$$
E(S_n) = \sum_{i=1}^n E(X_i), ~~~~~~ Var(S_n) = \sum_{i=1}^n Var(X_i)
$$

When the random variables are i.i.d., this simplifies even further.

[🎥 Variance of IID Sample Sum](https://www.youtube.com/watch?v=jHcdiO5N0ng)

### Sum of an IID Sample
Let $X_1, X_2, \ldots, X_n$ be i.i.d., each with mean $\mu$ and $SD$ $\sigma$. You can think of $X_1, X_2, \ldots, X_n$ as draws at random with replacement from a population, or the results of independent replications of the same experiment.

Let $S_n$ be the sample sum, as above. Then

$$
E(S_n) = n\mu ~~~~~~~~~~ Var(S_n) = n\sigma^2 ~~~~~~~~~~ SD(S_n) = \sqrt{n}\sigma
$$

This implies that as the sample size $n$ increases, the distribution of the sum $S_n$ shifts to the right and is more spread out. The expectation goes up linearly in $n$, but the SD goes up more slowly.

> [!quiz] Quick Check
> Suppose the sizes of $100$ random households are i.i.d. with expectation $2.5$ and SD $1.9$. Let $S$ be the total number of people in all $100$ households, that is, the sum of all the household sizes.
>
> (a) Pick one of the following values for $E(S)$: $25$, $250$, $2500$
>
> (b) Pick one of the following values for $SD(S)$: $19$, $190$, $1900$
>
> > [!answer]- Answer
> > (a) $250$
> >
> > (b) $19$

Here is an important application of the formula for the variance of an i.i.d. sample sum.

### Variance of the Binomial
Let $X$ have the binomial $(n, p)$ distribution. We know that

$$
X = \sum_{j=1}^n I_j
$$

where $I_1, I_2, \ldots, I_n$ are i.i.d. indicators, each taking the value 1 with probability $p$. Each of these indicators has expectation $p$ and variance $pq = p(1-p)$. Therefore

$$
E(X) = np ~~~~~~~~~~ Var(X) = npq ~~~~~~~~~~ SD(X) = \sqrt{npq}
$$

For example, if $X$ is the number of heads in 100 tosses of a coin, then

$$
E(X) = 100 \times 0.5 = 50 ~~~~~~~~~~ SD(X) = \sqrt{100 \times 0.5 \times 0.5} = 5
$$

Here is the distribution of $X$. You can see that there is almost no probability outside the range $E(X) \pm 3SD(X)$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nk = np.arange(25,75)\nprobabilities = stats.binom.pmf(k,100,0.5)\nplot_pmf(k, probabilities)\nplt.axvline(50, label=\"Mean\")\nplt.axvspan(45, 55, color=\"gold\", alpha=0.2, label=\"±1 standard deviation\")\n_ = plt.legend()", "output": "", "figure": "/source-figures/d140-ch13-s03-cell1.png", "page": "d140-ch13-variance-via-covariance/13.3"}
```

> [!quiz] Quick Check
> A die is rolled $45$ times. Find the expectation and standard deviation of the number of times the face with six spots appears.
>
> > [!answer]- Answer
> > Expectation $7.5$, SD $2.5$

[🎥 Binomial and Poisson Variance](https://www.youtube.com/watch?v=KoWHPWJBeJo)

### Variance of the Poisson, Revisited

We showed earlier that if $X$ has the Poisson $(\mu)$ distribution then $E(X) = \mu$, $Var(X) = \mu$, and $SD(X) = \sqrt{\mu}$. Now we have a way to understand the formula for the SD.

One way in which a Poisson $(\mu)$ distribution can arise is as an approximation to a binomial $(n, p)$ distribution where $n$ is large, $p$ is small, and $np = \mu$. The expectation of the binomial becomes the parameter of the approximating Poisson distribution, which is also the expectation of the Poisson.

Now let's compare the standard deviations. The standard deviation of the binomial is

$$
\sqrt{npq} ~ \approx ~ \sqrt{np} ~~~ \text{ because the small } p \text{ implies } q \approx 1
$$

But $np = \mu$ in this setting, so the SD of the binomial is approximately $\sqrt{\mu}$. That's the SD of its approximating Poisson $(\mu)$ distribution.

*Source: Adhikari & Pitman, Data 140 Textbook, §13.3 Sums of Independent Variables, rev 251e102.*

## 13.4 Symmetry and Indicators

When the random variables that are being added are not independent, finding the variance of the sum does involve finding covariances. As before, let $X_1, X_2, \ldots X_n$ be random variables with sum

$$
S_n = \sum_{i=1}^n X_i
$$

The variance of the sum is

$$
Var(S_n) ~ = ~ \sum_{i=1}^n Var(X_i) + \mathop{\sum \sum}_{1 \le i \ne j \le n} Cov(X_i, X_j)
$$

There are $n$ variance terms in the first sum on the right hand side, and $n(n-1)$ covariance terms. That's a lot of variances and covariances to calculate. Finding the variance of a sum of dependent random variables can require effort.

But ***if there is symmetry in the joint distribution of $X_1, X_2, \ldots, X_n$***, that is, if all the variances are equal and all the covariances are equal, then

$$
Var(S_n) ~ = ~ nVar(X_1) + n(n-1)Cov(X_1, X_2)
$$

That looks much simpler. In the examples below we will see a couple of different ways of using this simple form when we have symmetry.

Before we apply the formula, let's start out by finding the covariance of two indicators. We will need this when we find the variance of a sum of indicators.

[🎥 Covariance of Two Indicators](https://www.youtube.com/watch?v=9j8VwhEsWrk)

### Indicators
Let $A$ and $B$ be two events. Let $I_A$ be the indicator of $A$ and let $I_B$ be the indicator of  $B$. This is going to be one of the rare instances where we use an expected product to find a covariance. That's because we know that products of indicators are themselves indicators.

$$
Cov(I_A, I_B) = E(I_AI_B) - E(I_A)E(I_B) = P(AB) - P(A)P(B)
$$

You can see that the covariance is 0 if $A$ and $B$ are independent, consistent with the more general result earlier in this chapter.

When $A$ and $B$ are not independent, covariance helps us understand the nature of the dependence. For example, if $Cov(I_A, I_B)$ is positive, then

$$
P(AB) > P(A)P(B) ~~~ \implies ~~~ P(A)P(B \mid A) > P(A)P(B)
\ \ \  \implies ~~~ P(B \mid A) > P(B)
$$

Given that $A$ has occurred, the chance of $B$ is higher than it is overall. This is called *positive association* or *positive dependence* of $A$ and $B$.

> [!quiz] Quick Check
> One draw is made at random from the integers $1$ through $10$. Find the covariance of the indicators $I_A$ and $I_B$ defined as follows.
>
> $I_A$ is the indicator of the event that the number drawn is greater than $6$.
>
> $I_B$ is the indicator of the event that the number drawn is a multiple of $5$.
>
> > [!answer]- Answer
> > $1/50$

### Example: Number of Classes

Suppose you draw $n$ times at random from a population that is evenly split between several classes. For example, this could be a model for the birth months of $n$ people if each person is equally likely to be born in any of the 12 months of the year independent of the births of all others. You can model this as drawing $n$ times at random with replacement from the 12 months.

Suppose we want to find the expectation and variance of the number of classes that appear in the sample, that is, the number of months that appear.

Let $X$ be the number of months that appear in the sample. You will have noticed by now that it is often easier to deal with the months that don't appear. So let $Y$ be the number of months that don't appear. Then $X = 12-Y$, and so $E(X) = 12 - E(Y)$ and $Var(X) = Var(Y)$.

To find $E(Y)$, write $Y$ as a sum of indicators: $Y = I_1 + I_2 + \cdots + I_{12}$ where $I_j$ is the indicator of the event that Month $j$ doesn't appear.

Now $E(I_j) = P(\text{month } j \text{ doesn't appear}) = \big( \frac{11}{12} \big)^n$ is the same for all $j$. By the additivity of expectation,

$$
E(Y) ~ = ~ 12E(I_1) ~ = ~ 12\big( \frac{11}{12} \big)^n
$$

So $E(X) = 12 - 12\big( \frac{11}{12} \big)^n$.

Since $I_j$ is an indicator, $Var(I_j) = \big( \frac{11}{12} \big)^n\big(1 - \big( \frac{11}{12} \big)^n\big)$ for all $j$.

By the formula for the covariance of two indicators, for $i \ne j$

$$
\begin{align*}
Cov(I_i, I_j) ~ &= ~ P(\text{months } i \text{ and } j \text{ don't appear}) - \big( \frac{11}{12} \big)^n\big( \frac{11}{12} \big)^n \\
&= ~ \big( \frac{10}{12} \big)^n - \big( \frac{11}{12} \big)^n\big( \frac{11}{12} \big)^n
\end{align*}
$$

Put all this together to get

$$
\begin{align*}
Var(X) ~ = ~ Var(Y) ~ &= 12Var(I_1) + 12 \cdot 11 \cdot Cov(I_1, I_2) \\
&= ~ 12\big( \frac{11}{12} \big)^n\big(1 - \big( \frac{11}{12} \big)^n\big) ~ + ~
12 \cdot 11 \cdot \Big( \big( \frac{10}{12} \big)^n - \big( \frac{11}{12} \big)^n\big( \frac{11}{12} \big)^n \Big)
\end{align*}
$$

[🎥 Variance of a Simple Random Sample Sum](https://www.youtube.com/watch?v=XWHrPZOgD0A)

### Variance of a Simple Random Sample Sum
Suppose we have a numerical population of size $N$, and let the population have mean $\mu$ and standard deviation $\sigma$. Draw a simple random sample of size $n$ from the population. For $j$ in the range 1 through $n$, let $X_j$ be the $j$th value drawn.

Let $S_n = X_1 + X_2 + \cdots + X_n$. Then by the symmetry of the joint distribution of $X_1, X_2, \cdots, X_n$ we know that $E(S_n) = n\mu$.

Also by symmetry,

$$
Var(S_n) ~ = ~ nVar(X_1) + n(n-1)Cov(X_1, X_2) ~ = ~ n\sigma^2 + n(n-1)Cov(X_1, X_2)
$$

How can we find $Cov(X_1, X_2)$? It's not a good idea to try and multiply the two variables, as they are dependent and their distributions might be unpleasant. The expected product will be hard to find.

Instead, we will ***solve for the covariance by using the equation above in a special case where we already know the variance on the left hand side.***

The equation above for $Var(S_n)$ is valid for any sample size $n$. In particular, it is valid in the case when we take a census, that is, when we sample all the elements of the population. In that case $n = N$ and the equation is

$$
Var(S_N) = N\sigma^2 + N(N-1)Cov(X_1, X_2)
$$

Why is helpful? To answer this, think about the variability in $S_N$. We have sampled the entire population without replacement. Therefore $S_N$ is just the total of the entire population. There is no sampling variability in $S_N$, because there is only one possible sample of size $N$.

That means $Var(S_N) = 0$. We can use this to solve for $Cov(X_1, X_2)$.

$$
0 = N\sigma^2 + N(N-1)Cov(X_1, X_2) ~~~~~ \implies ~~~~~
Cov(X_1, X_2) = -\frac{\sigma^2}{N-1}
$$

Now plug this into the formula for $Var(S_n)$ for any smaller sample size $n$.

$$
Var(S_n) ~ = ~ n\sigma^2 - n(n-1)\frac{\sigma^2}{N-1} ~ = ~
n\sigma^2 \Big( 1 - \frac{n-1}{N-1} \Big) ~ = ~
n\sigma^2 \frac{N-n}{N-1}
$$

Recall that when the sample is drawn with replacement, the variance of the sample sum is $n\sigma^2$. When the sample is drawn without replacement, the formula is the same apart from the factor of $\frac{N-n}{N-1}$. In the next section we will examine this factor.

[🎥 Variance of the Hypergeometric](https://www.youtube.com/watch?v=SJ2X0h2XdiY)

### Example: Variance of the Hypergeometric

A important special case is when the numbers in the population are either $0$ or $1$. This models the situation in which some of the elements in the population are "good" and we are counting the number of good elements in a simple random sample.

If the population consists of $N$ elements of which $G$ are labeled $1$, then

- the population mean $\mu = \frac{G}{N}$, and
- the population variance $\sigma^2 = \frac{G}{N}\cdot\frac{B}{N}$ where $B = N-G$ is the number of "bad" elements in the population.

Let $X$ be the number of good elements in simple random sample of $n$ elements drawn from the population. Remember that simple random samples are drawn without replacement, and that $X$ has the hypergeometric $(N, G, n)$ distribution.

Let $I_j$ be the indicator that Draw $j$ yields a good element. Then $X = \sum_{j=1}^n I_j$ is the sum of a simple random sample drawn from the population of $0$s and $1$s. By plugging into the formulas derived above,

$$
E(X) ~ = ~ n\frac{G}{N} ~~~~~ Var(X) ~ = ~ n \frac{G}{N} \cdot \frac{B}{N} \cdot \Big( \frac{N-n}{N-1} \Big)
$$

These formulas for the hypergeometric expectation and variace are almost the same as for the binomial when the sampling was done *with* replacement. The only difference is in the variance formula, where instead of just $npq$ we have another factor of $\frac{N-n}{N-1}$.

As an exercise, you should write $X$ as a sum of indicators and then use the methods of the first example in this section to find $Var(X)$. Be warned that some algebra is required to get it into the compact form given above.

> [!quiz] Quick Check
> A standard deck has $52$ cards of which four are aces. Find the expectation and variance of the number of aces in a poker hand of five cards dealt at random without replacement.
>
> > [!answer]- Answer
> > Expectation $5\cdot\frac{4}{52}$, variance $5\cdot\frac{4}{52}\cdot\frac{48}{52}\cdot\frac{47}{51}$

*Source: Adhikari & Pitman, Data 140 Textbook, §13.4 Symmetry and Indicators, rev 251e102.*

## 13.5 Finite Population Correction

Data scientists often have to work with a relatively small sample from an enormous population. So suppose we are drawing at random $n$ times from a population of size $N$ where $N$ is large and $n$ is small relative to $N$. Just go with the flow for now – all of this will become more precise as this section develops.

Suppose the population mean is $\mu$ and the population SD is $\sigma$. Let $S_n$ be the sample sum. Then, regardless of whether the sample is drawn with replacement or without,

$$
E(S_n) = n\mu
$$

The variance of the sample sum is different in the two cases.

|$~~~~~~~~~~~~~~~~~$ | with replacement | without replacement|
|:---------:|:-------------------------:|:---------------------------:|
|$Var(S_n)$ |$n\sigma^2$                | $n\sigma^2\frac{N-n}{N-1}$  |
|$SD(S_n)$  |$\sqrt{n}\sigma$           | $\sqrt{n}\sigma\sqrt{\frac{N-n}{N-1}}$  |

The "without replacement" column is the same as the "with replacement" column apart from what are called *correction factors*. The one for the SD is called the *finite population correction* or fpc.

$$
\text{finite population correction} ~ = ~ \sqrt{\frac{N-n}{N-1}}
$$

The name arises because sampling with replacement can be thought of as sampling without replacement from an infinite population. Every time you draw, you leave the proportions in the population exactly the same as they were before you drew.

A more realistic version of that image is drawing without replacement from an enormous finite population. Every time you draw, you leave the proportions in the population *almost* exactly the same as they were before you drew.

We used this idea earlier when we said that sampling without replacement is almost the same as sampling with replacement provided you are drawing a relatively small sample from a very large population.

The fpc gives us a way to quantify this idea.

### The Size of the FPC
First note that when $N$ is even moderately large,

$$
\frac{N-n}{N-1} ~ \approx ~ \frac{N-n}{N} ~ = ~ 1 - \frac{n}{N}
$$

which is the fraction of the population that is left after sampling.

If $N$ is large and $n$ is small relative to $N$, then

$$
\frac{N-n}{N-1} ~ \approx ~ 1 - \frac{n}{N} ~ \approx ~ 1
$$

which also implies

$$
\sqrt{\frac{N-n}{N-1}} ~ \approx ~ 1
$$

So whether you are sampling with replacement or without, the variance of the sample sum can be taken to be $n\sigma^2$. The formula is exact in the case of sampling with replacement and an excellent approximation in the case of sampling without replacement from a large population when the sample size is small relative to the population size.

The table below gives the fpc for a variety of population and sample sizes.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\n\npop = np.array([1000, 10000, 50000, 100000, 500000, 1000000])\n\ndef fpc(pct):\n    sample_size = np.round(pop*pct/100)\n    return np.sqrt((pop-sample_size)/(pop-1))", "output": "", "figure": null, "page": "d140-ch13-variance-via-covariance/13.5"}
```

```py-cell
{"n": 2, "code": "factors = np.column_stack([pop, fpc(1), fpc(5), fpc(10), fpc(20)])\nprint(\"Population Size, 1% Sample, 5% Sample, 10% Sample, 20% Sample\")\nfactors", "output": "Population Size, 1% Sample, 5% Sample, 10% Sample, 20% Sample\narray([[1.0000000e+03, 9.9548530e-01, 9.7516714e-01, 9.4915800e-01,\n        8.9487474e-01],\n       [1.0000000e+04, 9.9503719e-01, 9.7472817e-01, 9.4873074e-01,\n        8.9447192e-01],\n       [5.0000000e+04, 9.9499739e-01, 9.7468918e-01, 9.4869279e-01,\n        8.9443614e-01],\n       [1.0000000e+05, 9.9499241e-01, 9.7468431e-01, 9.4868804e-01,\n        8.9443166e-01],\n       [5.0000000e+05, 9.9498843e-01, 9.7468041e-01, 9.4868425e-01,\n        8.9442809e-01],\n       [1.0000000e+06, 9.9498793e-01, 9.7467992e-01, 9.4868377e-01,\n        8.9442764e-01]])", "figure": null, "page": "d140-ch13-variance-via-covariance/13.5"}
```

The values in each column are essentially constant, because each is essentially the square root of the fraction *not* sampled:

```py-cell
{"n": 3, "code": "sample_pct = np.array([1, 5, 10, 20])\nnp.sqrt(1 - sample_pct/100)", "output": "array([0.9949874, 0.9746794, 0.9486833, 0.8944272])", "figure": null, "page": "d140-ch13-variance-via-covariance/13.5"}
```

All of these fpc values are fairly close to 1, especially in the 1% column where they are all essentially 0.995. That is why the fpc is often dropped from variance calculations.

### The (Non) Effect of the Population Size
The SD of a simple random sample sum depends only on the sample size and the population SD, provided the population size is large enough that the fpc is close to 1.

That's clear from the formula. If the fpc is close to 1, as it often is, then

$$
SD(S_n) \approx \sqrt{n}\sigma
$$

which involves only the sample size $n$ and the population SD $\sigma$.

To understand this intuitively, suppose you are trying to determine the composition of a liquid based on the amount in a test tube. If the liquid is well mixed, does it matter whether the amount in the test tube was drawn from a bowl or from a bathtub? It doesn't, because both the bowl and the bathtub are so much larger than the test tube that they might as well be inifinite.

*Source: Adhikari & Pitman, Data 140 Textbook, §13.5 Finite Population Correction, rev 251e102.*

## 13.6 Exercises

> [!quiz] Exercise 1
> For random variables $X$ and $Y$, suppose
>
> - $E(X)=5$ , $Var(X)=2$
> - $E(Y)=-3$ , $Var(Y)=7$
>
> Let $W=8X-9Y+10$.
>
> (a) Find $E(W)$ and $Var(W)$ if X and Y are independent.
>
> (b) Find $E(W)$ and $Var(W)$ if $Cov(X, Y)=-1.5$ .
>
> (c) If $Cov(X, Y)=-1.5$, find $Cov(X, W)$.

> [!quiz] Exercise 2
> Show that if $X$ and $Y$ are independent random variables then $Var(X + Y) = Var(X - Y)$.

> [!quiz] Exercise 3
> Show that if $X$ and $Y$ are i.i.d. then $X + Y$ and $X - Y$ are uncorrelated.

> [!quiz] Exercise 4
> Find the expectation and SD of
>
> (a) the number of times red faces appear in 12 rolls of a die that has two red faces and four green faces
>
> (b) the number of face cards in a 5-card poker hand
>
> (c) one random draw from the 10 digits 0, 1, 2, 3, 4, 5, 6, 7, 8, and 9

> [!quiz] Exercise 5
> A proportion $p$ of the members of a population have a college degree. Draws are made at random with replacement from this population. Find the expectation and standard deviation of the number of sampled people who have college degrees,
>
> (a) if the number of draws is a fixed integer $n$
>
> (b) if the number of draws has the Poisson $(\mu)$ distribution independent the educational levels of the people drawn

> [!quiz] Exercise 6
> Dibya is taking a 50-question multiple choice test that has 5 answer choices for each question. He gets 5 points for writing his name on the test, and he earns 2 points for each question he answers correctly. Dibya did not study for the test, so he decides to select an answer choice for each question uniformly at random independently of all other questions. Assuming that he correctly writes his name, find the expectation and variance of the number of points he gets on the test.

> [!quiz] Exercise 7
> Consider a sequence of i.i.d. Bernoulli $p$ trials. Fix a positive integer $r$ and let $T_r$ be the number of trials till the $r$th success.
>
> (a) Find $E(T_r)$.
>
> (b) Find $SD(T_r)$. Recall from an earlier exercise set that $SD(T_1) = \frac{\sqrt{q}}{p}$ where $q = 1-p$.
>
> (c) Find the distribution of $T_r$. This is the *negative binomial* distribution on the possible values of $T_r$.
>
> [Find $P(T_r = k)$ by thinking about what must happen on the $k$th trial.]

> [!quiz] Exercise 8
> Let $X_1$ and $X_2$ be i.i.d. with mean $\mu$ and variance $\sigma^2$. Find a constant $c$ so that $P(\vert X_1 - X_2 \vert < c) \ge 0.99.$

> [!quiz] Exercise 9
> Throw $n$ balls into $m$ bins $(m \geq 3)$. Each ball is thrown into a bin chosen uniformly at random, independent of all other balls. For $i$=1,2,3, let $X_i$ be the number of balls in Bin $i$. Find $Cov(X_1, X_2+X_3)$.
>
> [Hint: You know the distribution of $X_1 + X_2$ and hence also its variance. Use this to find a useful covariance.]

> [!quiz] Exercise 10
> A fair die is rolled $n$ times. Let $X$ be the number of ones and $Y$ be the number of twos. Find $Cov(X, Y)$ in the two ways indicated below.
>
> (a) Express each of $X$ and $Y$ as the sum of indicators and use bilinearity.
>
> (b) Recognize the distributions of $X$, $Y$, and $X+Y$, and use the formula for the variance of a sum.

> [!quiz] Exercise 11
> A fair coin is tossed 300 times. Let $H_{100}$ be the number of heads in the first 100 tosses, and $H_{300}$ the total number of heads in all 300 tosses. Find $Cov(H_{100},H_{300})$.

> [!quiz] Exercise 12
> A random variable $X$ has expectation 10 and standard deviation 5.
>
> (a) Find the best upper bound you can on $P(X\geq 20)$.
>
> (b) Can $X$ be binomially distributed?

> [!quiz] Exercise 13
> A data science class has $2n$ students partnered into $n$ project pairs. On the night that the first project is due, $d$ students among the $2n$ students fall sick from the flu. Assume the $d$ students are selected uniformly at random from all $2n$ students. Let $X$ be the number of project pairs that can’t finish because both members get the flu. Find $E(X)$ and $Var(X)$.

> [!quiz] Exercise 14
> Roulette can be played played in multiple independent rounds. On each round, if you bet $x$ dollars on black then with probability $\frac{18}{38}$ you will double that bet (that’s a net gain of $x$ dollars), and with probability $\frac{20}{38}$, you will lose that money.
>
> (a) Jason hits the streets of Las Vegas with 1000 dollars to play roulette. Since Jason is an experienced Prob 140 TA, he decides to bet only 50 dollars on each round to keep his risk low. Let $J$ be the amount of money Jason has after playing 20 rounds of roulette. Find $E(J)$ and $SD(J)$.
>
> (b) Dibya hits the streets of Las Vegas with 1000 dollars to play roulette. Since Dibya is a high-roller, he bets 500 dollars on each round. Let $D$ be the amount of money Dibya has after playing two rounds of roulette. Find $E(D)$ and $Var(D)$.

> [!quiz] Exercise 15
> Students in a class are comparing their birthdays. Assume that each student has a birthday which is equally likely to be any of 365 days of the year, independent of all other students. Suppose there are $n$ students in the class, and let $X$ be the number of days on which at least one student has a birthday. Find $E(X)$ and $Var(X)$.

> [!quiz] Exercise 16
> Out of $n$ individual voters at an election, $r$ vote for party R and $n - r$ vote for party D. At the next election the probability of an R-voter switching to D is $p_1$, and the probability of a D-voter switching to R is $p_2$. Suppose the individuals behave independently of each other. Find the expectation and variance of the number of R-voters at the second election.

> [!quiz] Exercise 17
> A standard deck of 52 cards has 4 aces. Cards are dealt at random without replacement until an ace appears. Let $X$ be the number of cards dealt *before* the first ace. For example, if the sequence is Non-ace, Non-ace, Ace, then $X = 2$. If an ace appears on the first draw then $X=0$.
>
> (a) What is the chance that the 2 of Clubs appears before all the aces?
>
> [Think how many cards are involved and use symmetry.]
>
> (b) Use the method of indicators to find $E(X)$. You have found this expectation before in a different way, but writing $X$ as a sum of indicators will help you find the variance in the next part.
>
> [Think about the largest $X$ can be, and hence work out how many indicators you need and what each one should represent. Part (a) will also be helpful.]
>
> (c) Use your representation of $X$ as a sum of indicators to find $Var(X)$.

> [!quiz] Exercise 18
> In the German tanks problem, the random variables $X_1, X_2, \ldots, X_n$ are a simple random sample of size $n$ drawn from $1, 2, 3, \dots, N$ where $N$ is a fixed but unknown positive integer. We constructed two unbiased estimators of $N$:
>
> - $T_1 = 2\bar{X}_n - 1$ where $\bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i$
> - $T_2 = M\cdot\frac{n+1}{n} - 1$ where $M = \max(X_1, X_2, \ldots, X_n)$
>
> (a) Find $Var(T_1)$.
>
> (b) [Hard] Show that $Var(T_2) = \frac{(N-n)(N+1)}{n(n+2)}$.
>
> [Hint: [Recall](https://data140.org/textbook/content/chapter-08/additivity/#second-unbiased-estimator-of-the-maximum-possible-value) that we found $E(M)$ by using the symmetry of the gaps. Suppose you could find the variance of the length of the first gap. justify why no further calculation would be needed to find $Var(M)$. Then find the variance of the length of the first gap by writing it as the sum of indicators.]
>
> (c) Show that $Var(T_2) \le Var(T_1)$.

*Source: Adhikari & Pitman, Data 140 Textbook, §13.6 Exercises, rev 251e102.*
