# Chapter 18: The Normal and Gamma Families

## The Normal and Gamma Families

The family of normal distributions has a uniquely important place in probability theory and data science. You started working with normal distributions in Data 8 long before you understood much formal probability theory. So you have taken several basic facts for granted without proof. We will start by establishing those facts and then study sums of independent normal variables.

The gamma family of distributions, properties of which you have established in exercises, arises in numerous contexts. For example, you have seen that the exponential distribution is a member of the gamma family, as is the square of a standard normal variable. Later in this chapter we will collect what we know about the gamma family and see what we can say about sums of independent gamma variables.

*Source: Adhikari & Pitman, Data 140 Textbook, The Normal and Gamma Families, rev 251e102.*

## 18.1 Standard Normal: The Basics

Though we have accepted the formula for the standard normal density function since Data 8, we have never proved that it is indeed a density – that it integrates to 1. We have also not checked that its expectation exists, nor that its SD is 1.

It's time to do all that and thereby ensure that our calculations involving normal densities are legitimate.

We will start by recalling some facts about the apparently unrelated Rayleigh distribution, which we encountered as the distribution of the [square root of an exponential variable](https://data140.org/textbook/content/chapter-16/monotone-functions/#applying-the-formula).

Let $T$ have the exponential $(1/2)$ distribution. Then that $V = \sqrt{T}$ has the Rayleigh distribution, with density given by

$$
f_V(v) = ve^{-\frac{1}{2}v^2}, ~~~~ v > 0
$$

and cdf given by

$$
F_V(v) = 1 - e^{-\frac{1}{2}v^2}, ~~~~ v > 0
$$

In fact there is a family of Rayleigh distributions, each of whose members has the distribution of $cV$ for some positive constant $c$. But let us define $V$ to have "the" Rayleigh distribution, and let's see what $V$ has to do with standard normal variables.

[🎥 Constant of Integration](https://www.youtube.com/watch?v=8vLTUrqS67A)

### The Constant of Integration
Let $X$ and $Y$ be independent standard normal variables. Since we haven't yet proved that the constant of integration in the standard normal density should be $1/\sqrt{2\pi}$, let's just call it $c$. Then, by independence, the joint density of $X$ and $Y$ is

$$
f(x, y) ~ = ~ c e^{-\frac{1}{2}x^2} \cdot c e^{-\frac{1}{2}y^2}
~ = ~ c^2 e^{-\frac{1}{2}(x^2 + y^2)},
\ \ \ \  -\infty < x, y < \infty
$$

The joint density at $(x, y)$ is a function of $x^2 + y^2$. Regardless of the value of the constant $c$, the joint density has *circular symmetry*: if two points on the plane are at the same radial distance from the origin, then the joint density is the same at those two points. Let's make this more clear in our notation.

$$
f(x, y) ~ = ~ c^2 e^{-\frac{1}{2}r^2} ~~~~ \text{where } x^2 + y^2 = r^2
$$

Now let $R = \sqrt{X^2 + Y^2}$. To find the density of $R$, let's try to calculate $P(R \in dr)$. The event is shown in the diagram below.

![\{R ∈ dr \}](/source-figures/d140-ch18-s01-fig1.png)

To find the corresponding volume under the joint density surface, two observations will help.

- Because of circular symmetry, the joint density surface is essentially at a constant height over the entire gold ring. The height is $c^2e^{-\frac{1}{2}r^2}$.
- The area of the ring is essentially that of a rectangle with width $dr$ and length equal to the circumference $2\pi r$.

Hence

$$
P(R \in dr) ~ \sim ~ 2\pi r \cdot dr \cdot c^2e^{-\frac{1}{2}r^2}, ~~~~ r > 0
$$

So the density of $R$ is

$$
f_R(r) ~ = ~ 2\pi c^2 r e^{-\frac{1}{2}r^2}, ~~~~ r > 0
$$

Compare this with the Rayleigh density. The two are exactly the same except that the constants look different. The constant is 1 for the Rayleigh and $2\pi c^2$ for our new $R$. But as both functions are densities, the constants must be equal. Hence $ 1 = 2\pi c^2$, which means

$$
c = \frac{1}{\sqrt{2\pi}}
$$

Now we know that the standard normal density $\phi$ is indeed a density.

$$
\phi(z) ~ = ~ \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}z^2}, ~~~~ -\infty < z < \infty
$$

![Density of X](/source-figures/d140-ch18-s01-fig2.png)

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef surface(x_limits, y_limits, density):\n    x, y = np.meshgrid(np.linspace(*x_limits, 61), np.linspace(*y_limits, 61))\n    ax = plt.figure().add_subplot(projection=\"3d\")\n    ax.plot_surface(x, y, density(x, y), cmap=\"viridis\")\n    ax.set(xlabel=\"x\", ylabel=\"y\", zlabel=\"Density\")\n    return ax\n\ndef joint(x, y):\n    return np.exp(-0.5*(x*x+y*y))/(2*np.pi)\n\nax = surface((-4, 4), (-4, 4), joint)\n_ = ax.set_title(\"Joint Density of $X$ and $Y$\")", "output": "", "figure": "/source-figures/d140-ch18-s01-cell1.png", "page": "d140-ch18-the-normal-and-gamma-families/18.1"}
```

### Expectation
If $Z$ is standard normal and $E(Z)$ exists, then $E(Z)$ has to be 0 by symmetry. But you have seen in exercises that not all symmetric distributions have expectations; the Cauchy is an example. To be sure that $E(Z) = 0$ we should first check that $E(\lvert Z \rvert)$ is finite. Let's do that.

$$
\begin{align*}
E(\lvert Z \rvert) &= \int_{-\infty}^\infty \lvert z \rvert \phi(z)dz \\ \\
&= 2 \int_0^\infty z \phi(z)dz ~~~~ \text{(symmetry)} \\ \\
&= \frac{2}{\sqrt{2\pi}} \int_0^\infty z e^{-\frac{1}{2}z^2} dz \\ \\
&= \frac{2}{\sqrt{2\pi}} ~~~~~~ \text{(Rayleigh density integrates to 1)} \\ \\
&= \sqrt{\frac{2}{\pi}}
\end{align*}
$$

Not only have we shown that $E(\lvert Z \rvert)$ is finite and hence $E(Z) = 0$, but we have also found the value of $E(\lvert Z \rvert)$.

### Variance
If $X$ and $Y$ are independent standard normal variables, then we have shown that $R = \sqrt{X^2 + Y^2}$ has the Rayleigh distribution.

You also know that the Rayleigh distribution arises as the distribution of the square root of an exponential $(1/2)$ random variable.

It follows that if $X$ and $Y$ are independent standard normal, then $X^2 + Y^2$ has the exponential $(1/2)$ distribution.

We will study this more closely in a later section. For now, let's make two observations about expectation.

- $X^2 + Y^2$ has the exponential $(1/2)$ distribution, so $E(X^2 + Y^2) = 2$.
- $X$ and $Y$ are identically distributed, so $E(X^2) = E(Y^2)$.

Therefore $E(X^2) = 1$. We know that $E(X) = 0$. So $Var(X) = 1$ and hence $SD(X) = 1$.

[🎥 Standard Normal Basics](https://www.youtube.com/watch?v=190dwmZKKPk)

*Source: Adhikari & Pitman, Data 140 Textbook, §18.1 Standard Normal: The Basics, rev 251e102.*

## 18.2 Sums of Independent Normal Variables

This section consists of examples based on one important fact:

**The sum of independent normal variables is normal.**

We will prove the fact in a later section using moment generating functions. For now, we will just run a quick simulation and then see how to use the fact in examples.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(140)\nx = rng.normal(10, 2, size=10000)\ny = rng.normal(15, 3, size=10000)\ns = x + y\nplt.hist(s, bins=20, density=True)\n_ = plt.xlabel(\"S = X + Y\")", "output": "", "figure": "/source-figures/d140-ch18-s02-cell1.png", "page": "d140-ch18-the-normal-and-gamma-families/18.2"}
```

The simulation above generates 10,000 copies of $X+Y$ where $X$ has the normal distribution with mean 10 and SD 2 and $Y$ is independent of $X$ and has the normal distribution with mean 15 and SD 3. The distribution of the sum is clearly normal. You can vary the parameters and check that the distribution of the sum has the same shape, though with different labels on the axes.

To identify which normal, you have to find the mean and variance of the sum. Just use properties of the mean and variance:

If $X$ has the normal $(\mu_X, \sigma_X^2)$ distribution, and $Y$ independent of $X$ has the normal $(\mu_Y, \sigma_Y^2)$ distribution, then the distribution of $X+Y$ is normal with mean $\mu_X + \mu_Y$ and variance $\sigma_X^2 + \sigma_Y^2$.

This means that we don't need the joint density of $X$ and $Y$ to find probabilities of events determined by $X+Y$.

### Sums of IID Normal Variables
Let $X_1, X_2, \ldots, X_n$ be i.i.d. normal with mean $\mu$ and variance $\sigma^2$. Let $S_n = X_1 + X_2 + \ldots + X_n$. Then the distribution of $S_n$ is normal with mean $n\mu$ and variance $n\sigma^2$.

This looks rather like the Central Limit Theorem but notice that there is no assumption that $n$ is large, and no approximation.

If the underlying distribution is normal, then the distribution of the i.i.d. sample sum is normal regardless of the sample size.

### The Difference of Two Independent Normal Variables
If $Y$ is normal, then so is $-Y$. So if $X$ and $Y$ are independent normal variables then $X-Y$ is normal with mean $\mu_X - \mu_Y$ and variance given by

$$
Var(X - Y) ~ = ~
Var(X) + Var(-Y) ~ = ~
\sigma_X^2 + (-1)^2\sigma_Y^2 ~ = ~
\sigma_X^2 + \sigma_Y^2
$$

For example, let the heights of Persons A and B be $H_A$ and $H_B$ respectively, and suppose $H_A$ and $H_B$ are i.i.d. normal with mean 66 inches and SD 3 inches. Then the chance that Person A is more than 2 inches taller than Person B is

$$
P(H_A > H_B + 2) = P(H_A - H_B > 2) = 1 - \Phi\big(\frac{2 - 0}{\sqrt{18}}\big)
$$

because $H_A - H_B$ is normal with mean 0 and SD $\sqrt{3^2 + 3^2} = \sqrt{18} = 4.24$ inches.

![P(H_A - H_B > 2) = 31.87%](/source-figures/d140-ch18-s02-fig1.png)

```py-cell
{"n": 2, "code": "mu = 0\nsigma = 18**0.5\n1 - stats.norm.cdf(2, mu, sigma)", "output": "0.31867594411696853", "figure": null, "page": "d140-ch18-the-normal-and-gamma-families/18.2"}
```

### Comparing Two Sample Proportions
A candidate is up for election. In State 1, 50% of the voters favor the candidate. In State 2, only 27% of the voters favor the candidate. A simple random sample of 1000 voters is taken in each state. You can assume that the samples are independent of each other and that there are millions of voters in each state.

**Question.** Approximately what is the chance that in the sample from State 1, the proportion of voters who favor the candidate is more than twice as large as the proportion in the State 2 sample?

**Answer.** For $i = 1, 2$, let $X_i$ be the proportion of voters who favor the candidate in the sample from State $i$. We want the approximate value of $P(X_1 > 2X_2)$. By the Central Limit Theorem, both $X_1$ and $X_2$ are approximately normal. So $X_1 - 2X_2$ is also approximately normal.

Now it's just a matter of figuring out the mean and the SD.

$$
E(X_1 - 2X_2) ~ = ~ 0.5 - 2\times 0.27 = -0.04
$$

$$
Var(X_1) = \frac{0.5 \times 0.5}{1000} = 0.00025, ~~~~~~
Var(X_2) = \frac{0.27 \times 0.73}{1000} = 0.000197
$$

$$
Var(X_1 - 2X_2) = Var(X_1) + 4Var(X_2) = 0.00104, ~~~~~~
SD(X_1 - 2X_2) = 0.03222
$$

So

$$
P(X_1 > 2X_2) ~ = ~ P(X_1 - 2X_2 > 0)
~ \approx ~ 1 - \Phi \big( \frac{0 - (-0.04)}{0.03222} \big)
~ \approx ~ 10.7\%
$$

```py-cell
{"n": 3, "code": "mu = 0.5 - 2*0.27\nvar = (0.5*0.5/1000) + 4*(0.27*.73/1000)\nsigma = var**0.5\n1 - stats.norm.cdf(0, mu, sigma)", "output": "0.1072469993885582", "figure": null, "page": "d140-ch18-the-normal-and-gamma-families/18.2"}
```

> [!quiz] Quick Check
> $X$ is normal $(20, 5^2)$ and $Y$ is normal $(75, 10^2)$. Assume $X$ and $Y$ are independent.
>
> Sketch the density of $Y - 2X$. Mark the numerical values of the expectation and SD appropriately on your sketch. You can use the code cell below to calculate them.
>
> > [!answer]- Answer
> > Normal curve centered at 35, points of inflection at 35 $\pm$ 14.14

*Source: Adhikari & Pitman, Data 140 Textbook, §18.2 Sums of Independent Normal Variables, rev 251e102.*

## 18.3 The Gamma Family

You have seen in exercises that a non-negative random variable $X$ has the *gamma* $(r, \lambda)$ distribution for two positive parameters $r$ and $\lambda$ if the density of $X$ is given by

$$
f_X(x) ~ = ~ \frac{\lambda^r}{\Gamma(r)} x^{r-1}e^{-\lambda x}, ~~~~~ x \ge 0
$$

Here

$$
\Gamma(r) ~ = ~ \int_0^\infty x^{r-1}e^{-x} dx
$$

is the *Gamma* function applied to $r$, and is part of the constant that makes the density integrate to $1$.

As you have shown, the key fact about the Gamma function is the recursion

$$
\Gamma(r+1) ~ = ~ r\Gamma (r), ~~~~ r > 0
$$

which implies in particular that

$$
\Gamma(r) ~ = ~ (r-1)! ~~~~ \text{if } r \text{ is a positive integer}
$$

You have put all this together to show that

$$
E(X) ~ = ~ \frac{r}{\lambda} ~~~~~~~~~~~~~~ SD(X) ~ = ~ \frac{\sqrt{r}}{\lambda}
$$

You have observed that the square of a standard normal variable has the gamma $(1/2, 1/2)$ distribution, and that the exponential $(\lambda)$ distribution is the same as the gamma $(1, \lambda)$ distribution.

### The Rate $\lambda$
For fixed $r$, the larger $\lambda$ is, the smaller $X$ is expected to be. Also like the exponential, the parameter $\lambda$ essentially identifies the units of measurement – for a positive constant $c$, the random variable $Y = cX$ has the gamma $(r, \lambda/c)$ distribution. You can see this by applying the linear change of variable formula for densities. For positive $y$, the density of $Y$ is

$$
f_Y(y) ~ = ~ f_X(\frac{y}{c}) \cdot \frac{1}{c} ~ = ~
\frac{(\lambda/c)^r}{\Gamma(r)} y^{r-1}e^{-(\lambda/c) y}
$$

`SciPy` calls $1/\lambda$ the "scale" parameter of the gamma distribution. Because the parameter just determines the scale on the horizontal axis of the graph of the density, it is often taken to be 1. That's what we will do to study the other parameter $r$.

> [!quiz] Quick Check
> Suppose $X$ has the gamma $(2, 3)$ distribution. What is the distribution of $3X$?
>
> > [!answer]- Answer
> > gamma $(2, 1)$

### The Shape Parameter $r$
Here are the graphs of the gamma $(r, 1)$ densities for $r = 1$, $1.5$, and 2.

![Gamma densities with rate 1 and shapes 1, 1.5 and 2](/source-figures/d140-ch18-s03-fig1.png)

When $r = 1$ the density is exponential. As $r$ gets larger the density moves to the right and flattens out, consistent with the increasing mean $r$ and SD $\sqrt{r}$.

You can see why the gamma family is used for modeling right-skewed distributions. However, when $r = 10$, the gamma density looks almost normal. To see why, we will examine sums of independent gamma variables.

![Gamma densities with rate 1 and shapes 1, 1.5, 2 and 10](/source-figures/d140-ch18-s03-fig2.png)

### Sums of Independent Gamma Variables with the Same Rate
**If $X$ has the gamma $(r, \lambda)$ distribution and $Y$ independent of $X$ has the gamma $(s, \lambda)$ distribution, then $X+Y$ has the gamma $(r+s, \lambda)$ distribution.**

Note that for the result to apply, the rate parameter has to be the same for $X$ and $Y$. The rate parameter turns out to be the same for $X+Y$ as well, and the shape parameters add up.

We will prove this result in the next chapter along with the corresponding result for sums of independent normal variables. For now, let's test out the result by simulation just as we did with the sums of normals. The first three lines in the cell below set the values of $\lambda$, $r$, and $s$. The rest simulates 10000 values of $X+Y$ and plots the gamma $(r+s, \lambda)$ density over the simulated values.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\n# Change the shapes and the common rate.\nrate, r, s = 1, 3, 7\n\nrng = np.random.default_rng(140)\nx = rng.gamma(r, 1/rate, 10000)\ny = rng.gamma(s, 1/rate, 10000)\nw = x+y\nplt.hist(w, bins=20, density=True, alpha=0.55)\nt = np.linspace(w.min(), w.max(), 200)\nplt.plot(t, stats.gamma.pdf(t, r+s, scale=1/rate), label=\"Gamma density of the sum\")\n_ = plt.legend()", "output": "", "figure": "/source-figures/d140-ch18-s03-cell1.png", "page": "d140-ch18-the-normal-and-gamma-families/18.3"}
```

> [!quiz] Quick Check
> If $X$ has gamma $(2, 3)$ distribution and $Y$ has gamma $(5, 3)$ distribution independent of $X$, what is the distribution of $X+Y$?
>
> > [!answer]- Answer
> > gamma $(7, 3)$

[🎥 Gamma with Integer Shape Parameter](https://www.youtube.com/watch?v=BQoIs4eWZa4)

### Integer Shape Parameter

One of the two most important branches of the gamma family consists of gamma distributions that have an integer as the shape parameter.

Suppose $T_1, T_2, T_3, \ldots$ are i.i.d. exponential $(\lambda)$ variables. Then each of them has the gamma $(1, \lambda)$ distribution. These are the fundamental members of the "integer shape parameter" branch.

By the fact we observed about sums of independent gamma variables, for all integers $r$ the sum $S_r = T_1 + T_2 + \cdots + T_r$ has the gamma $(r, \lambda)$ distribution. These are the other members of the branch.

You can now see why the gamma $(r, \lambda)$ distribution is approximately normal for large $r$. For integer $r$, the sum of $r$ i.i.d. exponential $(\lambda)$ random variables has the gamma $(r, \lambda)$ distribution. For fixed $\lambda$ and large $r$, the Central Limit Theorem says the distribution of the sum is approximately normal.

Gamma distributions with integer shape parameter are a fundamental part of a stochastic process called a *Poisson process* which you will examine in exercises.

The other important branch of the gamma family is the topic of the next section.

*Source: Adhikari & Pitman, Data 140 Textbook, §18.3 The Gamma Family, rev 251e102.*

## 18.4 Chi-Squared Distributions

The gamma family has two important branches. The first consists of gamma $(r, \lambda)$ distributions with integer shape parameter $r$, as you saw in the previous section.

The other important branch consists of gamma $(r, \lambda)$ distributions that have *half-integer* shape parameter $r$, that is, when $r = n/2$ for a positive integer $n$. Notice that this branch contains the one above: every integer $r$ is also half of the integer $n = 2r$.

### Chi-Squared $(1)$

We have already seen the fundamental member of the branch. Let $Z$ be a standard normal random variable and let $V = Z^2$. By the change of variable formula for densities, we found the density of $V$ to be

$$
f_V(v) ~ = ~ \frac{1}{\sqrt{2\pi}} v^{-\frac{1}{2}} e^{-\frac{1}{2} v}, ~~~~ v > 0
$$

That's the gamma $(1/2, 1/2)$ density. It is also called the *chi-squared density with 1 degree of freedom,* which we will abbreviate to chi-squared (1).

[🎥 Chi-Squared Distributions](https://www.youtube.com/watch?v=TXM-yzqYmwg)

### From Chi-Squared $(1)$ to Chi-Squared $(n)$

When we were establishing the properties of the standard normal density, we discovered that if $Z_1$ and $Z_2$ are independent standard normal then $Z_1^2 + Z_2^2$ has the exponential $(1/2)$ distribution. We saw this by comparing two different settings in which the Rayleigh distribution arises. But that wasn't a particularly illuminating reason for why $Z_1^2 + Z_2^2$ should be exponential.

But now we know that the sum of independent gamma variables with the same rate is also gamma; the shape parameter adds up and the rate remains the same. Therefore $Z_1^2 + Z_2^2$ is a gamma $(1, 1/2)$ variable. That's the same distribution as exponential $(1/2)$, as you showed in exercises. This explains why the sum of squares of two i.i.d. standard normal variables has the exponential $(1/2)$ distribution.

If $Z_1, Z_2, Z_3$ are i.i.d. standard normal variables, then:

- $Z_1^2$ has the gamma $(1/2, 1/2)$ distribution
- $Z_1^2 + Z_2^2$ has the gamma $(1/2 + 1/2, 1/2)$ distribution
- $Z_1^2 + Z_2^2 + Z_3^2$ has the gamma $(1/2 + 1/2 + 1/2, 1/2)$ distribution

Now let $Z_1, Z_2, \ldots, Z_n$ be i.i.d. standard normal variables. Then $Z_1^2, Z_2^2, \ldots, Z_n^2$ are i.i.d. chi-squared $(1)$ variables. That is, each of them has the gamma $(1/2, 1/2)$ distribution.

By induction, $Z_1^2 + Z_2^2 + \cdots + Z_n^2$ has the gamma $(n/2, 1/2)$ distribution. This is called the *chi-squared distribution with $n$ degrees of freedom,* which we will abbreviate to chi-squared $(n)$.

In data science, these distributions often arise when we work with the *sum of squares of normal errors*. This is usually part of a *mean squared error* calculation.

### Chi-Squared Distribution with $n$ Degrees of Freedom
For a positive integer $n$, the random variable $X$ has the *chi-squared distribution with $n$ degrees of freedom* if the distribution of $X$ is gamma $(n/2, 1/2)$. That is, $X$ has density

$$
f_X(x) ~ = ~ \frac{\frac{1}{2}^{\frac{n}{2}}}{\Gamma(\frac{n}{2})} x^{\frac{n}{2} - 1} e^{-\frac{1}{2}x}, ~~~~ x > 0
$$

Here are the graphs of the chi-squared densities for degrees of freedom 2 through 5.

![Chi-Squared (n) Densities for n = 2, 3, 4, 5](/source-figures/d140-ch18-s04-fig1.png)

The chi-squared (2) distribution is exponential because it is the gamma $(1, 1/2)$ distribution. This distribution has three names:

- chi-squared (2)
- gamma (1, 1/2)
- exponential (1/2)

### Mean and Variance
You know that if $T$ has the gamma $(r, \lambda)$ density then

$$
E(T) ~ = ~ \frac{r}{\lambda} ~~~~~~~~~~~~ SD(T) = \frac{\sqrt{r}}{\lambda}
$$

If $X$ has the chi-squared $(n)$ distribution then $X$ is gamma $(n/2, 1/2)$. So

$$
E(X) ~ = ~ \frac{n/2}{1/2} ~ = ~ n
$$

Thus **the expectation of a chi-squared random variable is its degrees of freedom**.

The SD is

$$
SD(X) ~ = ~ \frac{\sqrt{n/2}}{1/2} ~ = ~ \sqrt{2n}
$$

### Estimating the Normal Variance
Suppose $X_1, X_2, \ldots, X_n$ are i.i.d. normal $(\mu, \sigma^2)$ variables, and that you are in a setting in which you know $\mu$ and are trying to estimate $\sigma^2$.

Let $Z_i$ be $X_i$ in standard units, so that $Z_i = (X_i - \mu)/\sigma$. Define the random variable $T$ as follows:

$$
T ~ = ~ \sum_{i=1}^n Z_i^2 ~ = ~ \frac{1}{\sigma^2}\sum_{i=1}^n (X_i - \mu)^2
$$

Then $T$ has the chi-squared $(n)$ distribution and $E(T) = n$. Now define $W$ by

$$
W ~ = ~  \frac{\sigma^2}{n} T ~ = ~ \frac{1}{n} \sum_{i=1}^n (X_i - \mu)^2
$$

Then $W$ can be computed based on the sample since $\mu$ is known. And since $W$ is a linear tranformation of $T$ it is easy to see that $E(W) = \sigma^2$.

So we have constructed an unbiased estimate of $\sigma^2$. It is the mean squared deviation from the known population mean.

But typically, $\mu$ is not known. In that case you need a different estimate of $\sigma^2$ since you can't compute $W$ as defined above. You showed in exercises that

$$
S^2 ~ = ~ \frac{1}{n-1}\sum_{i=1}^n (X_i - \bar{X})^2
$$

is an unbiased estimate of $\sigma^2$ regardless of the distribution of the $X_i$'s. When the $X_i$'s are normal, as is the case here, it turns out that $S^2$ is a linear transformation of a chi-squared $(n-1)$ random variable. We will show that later in the course.

### "Degrees of Freedom"
The example above helps explain the strange term "degrees of freedom" for the parameter of the chi-squared distribution.
- When $\mu$ is known, you have $n$ independent centered normals $(X_i - \mu)$ that you can use to estimate $\sigma^2$. That is, you have $n$ degrees of freedom in constructing your estimate.
- When $\mu$ is not known, you are using all $n$ of $X_1 - \bar{X}, X_2 - \bar{X}, \ldots, X_n - \bar{X}$ in your estimate, but they are not independent. They are the deviations of the list $X_1, X_2, \ldots , X_n$ from their average $\bar{X}$, and hence their sum is 0. If you know $n-1$ of them, the final one is determined. So you only have $n-1$ degrees of freedom.

*Source: Adhikari & Pitman, Data 140 Textbook, §18.4 Chi-Squared Distributions, rev 251e102.*

## 18.5 Exercises

> [!quiz] Exercise 1
> Let $S$, $T$, and $R$ be independent standard normal variables. Find the following without using calculus.
>
> (a) the distribution of $5S - 7$
>
> (b) the distribution of $5(S-T) - 7$
>
> (c) $P(S + T > R + 1)$
>
> (d) $E(5S - 6T + 8R - 9)$
>
> (e) $Var(5S - 6T + 8R - 9)$

> [!quiz] Exercise 2
> Heights of women in a large population are normally distributed with mean 65 inches and SD 3.5 inches. Two women are picked at random. Find the chance that one of the women is more than an inch taller than the other.

> [!quiz] Exercise 3
> Let $X_i$, $1 \le i \le 5$ be i.i.d. exponential $(\lambda)$ lifetimes of electrical components.
>
> (a) Assume that as soon as one component dies it is replaced by another, so that $T = \sum_{i=1}^5 X_i$ is the total lifetime of all five components. Find the distribution, mean, and SD of $T$.
>
> (b) Find the distribution, mean, and SD of the shortest of the five lifetimes.

> [!quiz] Exercise 4
> Let $Z$ be standard normal and let $X$ have the gamma $(r, \lambda)$ density. This exercise requires minimal calculation.
>
> (a) For $c > 0$, $cX$ has the $\underline{~~~~~~~~~~~~~~~~~~~~~~~~~~~~~}$ distribution.
>
> (b) Fill in the blanks: $Z^2$ has the $\underline{~~~~~~~~~~~~~~~~~~~~~~~~~~~~~}$ distribution.
>
> (c) Let $W$ have the normal $(0, \sigma^2)$ density. Fill in the blank: $W \stackrel{d}{=} \underline{~~~~~~~~~}Z$.
>
> (d) Fill in the blank: $W^2$ has the $\underline{~~~~~~~~~~~~~~~~~~~~~~~~~~~~~}$ distribution.

> [!quiz] Exercise 5
> Suppose two shots are fired at a target. Assume each shot hits with independent normally distributed coordinates, with the same means and equal unit variances. Let $D$ be the distance between the point where the two shots strike.
>
> (a) Find the distribution of $D^2$.
>
> (b) Find the distribution of $D$.

> [!quiz] Exercise 6
> Weights in a population are normally distributed with mean 150 pounds. Just about 5% of the people weigh more than 185 pounds.
>
> (a) Find the SD of the weights. You can leave your answer in terms of the standard normal cdf $\Phi$ if you don’t have access to a notebook cell in which to do the numerical calculation.
>
> (b) Two people are drawn at random. Find the chance that their weights are within 10 pounds of each other. If your answer to (a) isn’t numerical, you can just call it $\sigma$ for brevity.

> [!quiz] Exercise 7
> [This is Pitman 5.rev.22, with his permission]. In Maxwell’s model of a gas, molecules of mass $m$ are assumed to have velocity components $V_x$, $V_y,$ and $V_z$ that are independent, with a joint distribution that is invariant under rotation of the three-dimensional coordinate system. Maxwell showed that $V_x$, $V_y$, and $V_z$ must each have the normal $(0, \sigma^2)$ distribution for some $\sigma$. Taking this result for granted:
>
> (a) Find a formula for the density of the kinetic energy $K ~ = ~ \frac{1}{2}mV_x^2 + \frac{1}{2}mV_y^2 + \frac{1}{2}mV_z^2$.
>
> (b) Find the mean and mode of the energy distribution.

> [!quiz] Exercise 8
> Annual household incomes in City A have a mean of 68,000 dollars and an SD of 40,000 dollars. Annual household incomes in City B have a mean of 75,000 dollars and an SD of 50,000 dollars.
>
> A random sample of 400 households is taken in City A. Independently, a random sample of 625 households in taken in City B. You can assume that the sampling procedures can be well approximated by sampling at random with replacement.
>
> (a) Is the distribution of annual household incomes in City A approximately normal? Why or why not? What about City B?
>
> (b) Find or approximate the distribution of the average annual household income in the sample from City A. Justify your answer.
>
> (c) Find or approximate the chance that the average annual household income is greater in the City B sample than in the City A sample.
>
> (d) About how large must a sample from City A be so that there is about a 90% chance that the sample average annual household income is within 1000 dollars of the population average?

> [!quiz] Exercise 9
> As you know, the Gamma function is defined as an integral. It turns out that its numerical values are hard to calculate exactly except in some cases. Here are two of those cases.
>
> (a) If $n$ is an integer, what is the value of $\Gamma(n)$?
>
> (b) Let $Z$ be standard normal. Use the density of $Z^2$ to show that $\Gamma(\frac{1}{2}) = \sqrt{\pi}$.
>
> (c) For odd integer $n$, find $\Gamma(\frac{n}{2})$. [For even $n$, $n/2$ is an integer and you already dealt with that case in Part (a).]

> [!quiz] Exercise 10
> Let $Z$ be standard normal. You have seen a [probabilistic argument](https://data140.org/textbook/content/chapter-18/standard-normal-basics/#variance) for the fact that $E(Z^2) = 1$. Derive the same fact by writing $E(Z^2)$ as an integral and evaluating the integral.
>
> [Notice that you are integrating an even function, then make a variable substitution to convert your integral into a gamma integral, then use gamma facts.]

*Source: Adhikari & Pitman, Data 140 Textbook, §18.5 Exercises, rev 251e102.*
