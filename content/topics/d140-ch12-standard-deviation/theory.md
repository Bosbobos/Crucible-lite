# Chapter 12: Standard Deviation

## Standard Deviation

The expected value $\mu_X$ of a random variable $X$ is a measure of the center of the distribution of $X$. But we know that $X$ need not be equal to $\mu_X$; indeed, $\mu_X$ need not even be a possible value of $X$.

How far from $\mu_X$ can $X$ be? This chapter develops an answer to that question, by examining the *mean squared error* familiar to you from Data 8.

*Source: Adhikari & Pitman, Data 140 Textbook, Standard Deviation, rev 251e102.*

## 12.1 Definition

Define the *deviation from the mean* to be $X - \mu_X$. Let's see what we expect that to be. By the linear function rule,

$$
E(X - \mu_X) = E(X) - \mu_X = \mu_X - \mu_X = 0
$$

For every random variable, the expected deviation from the mean is 0. The positive deviations exactly cancel out the negative ones.

This cancellation prevents us from understanding how big the deviations are regardless of their sign. But that's what we need to measure, if we want to measure the distance between the random variable $X$ and its expectation $\mu_X$.

We have to get rid of the sign of the deviation somehow. One time-honored way of getting rid of the sign of a number is to take the absolute value. The other is to square the number. That's the method we will use. As you will see, it results in a measure of spread that is crucial for understanding the sums and averages of large samples.

Measuring the rough size of the squared deviations has the advantage that it avoids cancellation between positive and negative errors. The disadvantage is that squared deviations have units that are difficult to understand. The measure of spread that we are about to define takes care of this problem.

[🎥 Standard Deviation](https://www.youtube.com/watch?v=9h34zgXmuqo)

### Standard Deviation

Let $X$ be a random variable with expectation $\mu_X$. The *standard deviation* of $X$, denoted $SD(X)$ or $\sigma_X$, is the *root mean square (rms) of deviations from the mean*:

$$
SD(X) = \sigma_X = \sqrt{ E\big( (X-\mu_X)^2 \big) }
$$

$SD(X)$ has the same units as $X$ and $E(X)$. In this chapter we will make precise the sense in which the standard deviation measures the spread of the distribution of $X$ about the center $\mu_X$.

The quantity inside the square root is called the *variance* of $X$ and has better computational properties than the SD. This turns out to be closely connected to the fact that by Pythagoras' Theorem, squares of distances combine in useful ways.

$$
Var(X) = \sigma_X^2 = E\big( (X-\mu_X)^2 \big)
$$

Almost invariably, we will calculate standard deviations by first finding the variance and then taking the square root.

Let's try out the definition of the SD on a random variable $X$ that has the distribution defined below.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef compare_pmfs(x, first, label1, z, second, label2):\n    plt.bar(x, first, width=0.85, alpha=0.65, label=label1)\n    plt.bar(z, second, width=0.85, alpha=0.55, label=label2)\n    plt.legend()\n    plt.ylabel(\"Probability\")\n\nx = np.array([3, 4, 5])\np = np.array([0.2, 0.5, 0.3])\ndistribution = np.column_stack([x, p])\nprint(\"Value, Probability\")\ndistribution", "output": "Value, Probability\narray([[3. , 0.2],\n       [4. , 0.5],\n       [5. , 0.3]])", "figure": null, "page": "d140-ch12-standard-deviation/12.1"}
```

```py-cell
{"n": 2, "code": "mean = x @ p\nmean", "output": "4.1", "figure": null, "page": "d140-ch12-standard-deviation/12.1"}
```

Here are the squared deviations from the expectation $E(X) = 4.1$.

```py-cell
{"n": 3, "code": "squared_deviations = (x - mean)**2\nvariance_table = np.column_stack([x, squared_deviations, p])\nprint(\"x, (x - 4.1)**2, P(X = x)\")\nvariance_table", "output": "x, (x - 4.1)**2, P(X = x)\narray([[3.  , 1.21, 0.2 ],\n       [4.  , 0.01, 0.5 ],\n       [5.  , 0.81, 0.3 ]])", "figure": null, "page": "d140-ch12-standard-deviation/12.1"}
```

The standard deviation of $X$ is the square root of the mean squared deviation. The calculation below shows that its numerical value is $SD(X) = 0.7$.

```py-cell
{"n": 4, "code": "sd = np.sqrt(squared_deviations @ p)\nsd", "output": "0.7", "figure": null, "page": "d140-ch12-standard-deviation/12.1"}
```

```py-cell
{"n": 5, "code": "np.sqrt((x*x) @ p - mean**2)", "output": "0.7000000000000014", "figure": null, "page": "d140-ch12-standard-deviation/12.1"}
```

> [!quiz] Quick Check
> The random variable $X$ has distribution given by $P(X = -2) = 0.3$, $P(X = 2) = 0.5$, and $P(X = 3) = 0.2$.
>
> (a) Find $E(X)$.
>
> (b) Apply the definition of standard deviation to find $SD(X)$.
>
> > [!answer]- Answer
> > (a) $1$
> >
> > (b) $2$

We now know how to calculate the SD. But we don't yet have a good understanding of what it does. Let's start developing a few properties that it ought to have. Then we can check if it has them.

First, the SD of a constant should be 0. You should check that this is indeed what the definition implies.

### Shifting and Scaling
The SD is a measure of spread. It's natural to want measures of spread to remain unchanged if we just shift a probability histogram to the left or right. Such a shift occurs when we add a constant to a random variable. The figure below shows the distribution of the same $X$ as above, along with the distribution of $X+5$. It is clear that $X+5$ should have the same SD as $X$.

```py-cell
{"n": 6, "code": "compare_pmfs(x, p, \"X\", x+5, p, \"X + 5\")", "output": "", "figure": "/source-figures/d140-ch12-s01-cell6.png", "page": "d140-ch12-standard-deviation/12.1"}
```

On the other hand, multiplying $X$ by a constant results in a distribution that should have a different spread. Here is the distribution of $X$ along with the distribution of $4X$. The spread of the distribution of $4X$ appears to be four times as large as that of $X$.

```py-cell
{"n": 7, "code": "compare_pmfs(x, p, \"X\", 4*x, p, \"4X\")\n_ = plt.xlim(0, 40)", "output": "", "figure": "/source-figures/d140-ch12-s01-cell7.png", "page": "d140-ch12-standard-deviation/12.1"}
```

Multiplying by $-4$ should have the same effect on the spread as multiplying by 4, as the figure below shows. One histogram is just the mirror image of the other about the vertical axis at 0. There is no change in spread.

```py-cell
{"n": 8, "code": "compare_pmfs(-4*x, p, \"-4X\", 4*x, p, \"4X\")", "output": "", "figure": "/source-figures/d140-ch12-s01-cell8.png", "page": "d140-ch12-standard-deviation/12.1"}
```

[🎥 SD: Linear Functions](https://www.youtube.com/watch?v=zF-_2JwObjQ)

### Linear Functions

The graphs above help us visualize what happens to the SD when the random variable is transformed linearly, for example when changing units of measurement. Let $Y = aX + b$. Then

$$
\begin{align*}
Var(Y) = E\big[ (Y-\mu_Y)^2 \big] &= E\big[ (aX + b - a\mu_X - b)^2 \big]\\
&= a^2 E \big[ (X - \mu_X)^2 \big]\\
&= a^2 \sigma_X^2
\end{align*}
$$

Notice that the shift $b$ has no effect on the variance. This is consistent with what we saw in the first visualization above.

Because the units of the variance are the square of the units of $X$, $Var(Y)$ is $a^2$ times the variance of $X$. That is,

$$
Var(aX + b) = a^2Var(X), ~~~~~~~~~~~~~~~~~~ SD(aX + b) = |a|\sigma_X
$$

Notice that you get the same answer when the multiplicative constant is $a$ as when it is $-a$. That is what the two "mirror image" histograms had shown.

In particular, it is very handy to remember that $SD(X) = SD(-X)$.

> [!quiz] Quick Check
> Let $E(X) = 10$ and $SD(X) = 2$. Let $Y = 4 - 3X$. Find the expectation and SD of $Y$.
>
> > [!answer]- Answer
> > $E(Y) = -26$, $SD(Y) = 6$

### "Computational" Formula for Variance
An algebraic simplification of the formula for variance turns out to be very useful.

$$
\begin{align*}
\sigma_X^2 &= E\big( (X-\mu_X)^2 \big) \\ \\
&= E(X^2 - 2X\mu_X + \mu_X^2) \\ \\
&= E(X^2) - 2\mu_XE(X) + \mu_X^2 \\ \\
&= E(X^2) - 2\mu_X^2 + \mu_X^2 \\ \\
&= E(X^2) - \mu_X^2
\end{align*}
$$

Thus the variance is the "mean of the square minus the square of the mean."

Apart from giving us an alternative way of calculating variance, the formula tells us something about the relation between $E(X^2)$ and $\mu_X^2 = (E(X))^2$. Since variance is non-negative, the formula shows that

$$
E(X^2) ~ \ge ~ (E(X))^2
$$

with equality only when $X$ is a constant.

The formula is often called the "computational" formula for variance. But it can be be numerically inaccurate if the possible values of $X$ are large and numerous. For algebraic computation, however, it is very useful, as you will see in the calculations below.

> [!quiz] Quick Check
> Return to the random variable $X$ that has distribution given by $P(X = -2) = 0.3$, $P(X = 2) = 0.5$, and $P(X = 3) = 0.2$. Earlier, you found $SD(X)$ by applying the definition of standard deviation. Now find $SD(X)$ by using the "computational" formula for variance.
>
> > [!answer]- Answer
> > $2$

[🎥 Variance of Indicator](https://www.youtube.com/watch?v=lfJWb_s3MSI)

### Indicator
The values of an indicator random variable are 0 and 1. Each of those two numbers is equal to its square. So if $I$ is an indicator, then $I^2 = I$, and thus

$$
Var(I) = E(I^2) - [E(I)]^2 = E(I) - [E(I)]^2 = p - p^2 = p(1-p)
$$

You should check that this variance is largest when $p = 0.5$. Take the square root to get

$$
SD(I) = \sqrt{p(1-p)}
$$

### Uniform
Let $U$ be uniform on $1, 2, 3, \ldots, n$. Then

$$
\begin{align*}
E(U^2) &= \sum_{k=1}^n k^2 \cdot \frac{1}{n} \\ \\
&= \frac{1}{n} \sum_{k=1}^n k^2 \\ \\
&= \frac{1}{n} \cdot \frac{n(n+1)(2n+1)}{6} \\ \\
&= \frac{(n+1)(2n+1)}{6}
\end{align*}
$$

In the last-but-one step above, we used the formula for the sum of the first $n$ squares.

We know that $E(U) = (n+1)/2$, so

$$
Var(U) = \frac{(n+1)(2n+1)}{6} - \frac{(n+1)^2}{4}
= \frac{n+1}{2} \big( \frac{2n+1}{3} - \frac{n+1}{2} \big)
= \frac{n^2-1}{12}
$$

and

$$
SD(U) = \sqrt{\frac{n^2-1}{12}}
$$

By shifting, this is the same as the SD of the uniform distribution on any $n$ consecutive integers.

### Poisson
Let $X$ have the Poisson $(\mu)$ distribution. In [Chapter 8](https://data140.org/textbook/content/chapter-08/additivity/#e-x-2-for-a-poisson-variable-x) we showed that

$$
E(X^2) = \mu^2 + \mu
$$

We also know that $E(X) = \mu$. Thus

$$
Var(X) = \mu^2 + \mu - \mu^2 = \mu
$$

and

$$
SD(X) = \sqrt{\mu}
$$

So for example if $X$ has the Poisson $(5)$ distribution, then $E(X) = 5$ and $SD(X) = \sqrt{5} \approx 2.24$. In the this chapter and the next, we will try to figure out what that means.

*Source: Adhikari & Pitman, Data 140 Textbook, §12.1 Definition, rev 251e102.*

## 12.2 Prediction and Estimation

One way to think about the SD is in terms of errors in prediction. Suppose I am going to generate a value of the random variable $X$, and I ask you to predict the value I am going to get. What should you use as your predictor?

A natural choice is $\mu_X$, the expectation of $X$. But you could choose any number $c$. The error that you will make is $X - c$. About how big is that? For most reasonable choices of $c$, the error will sometimes be positive and sometimes negative. To find the rough size of this error, we will avoid cancellation as before, and start by calculating the *mean squared error* of the predictor $c$:

$$
MSE(c) ~ = ~ E[(X-c)^2]
$$

Notice that by definition, the variance of $X$ is the mean squared error of using $\mu_X$ as the predictor.

$$
MSE(\mu_X) ~ = ~ E[(X-\mu_X)^2] ~ = ~ \sigma_X^2
$$

[🎥 Least Squares Constant Predictor](https://www.youtube.com/watch?v=hnm1Ht5DiWk)

We will now show that $\mu_X$ is the *least squares* constant predictor, that is, it has the smallest mean squared error among all constant predictors. Since we have guessed that $\mu_X$ is the best choice, we will organize the algebra around that value.

$$
\begin{align*}
MSE(c) ~ = ~ E\big[(X - c)^2\big] &= E\big[ \big( (X - \mu_X) + (\mu_X - c) \big)^2 \big] \\
&= E\big[ (X - \mu_X)^2 \big] +2(\mu_X - c)E\big[ (X-\mu_X) \big] + (\mu_X -c)^2 \\
&= \sigma_X^2 + 0 + (\mu_X -c)^2 \\
&\ge \sigma_X^2 \\
&= MSE(\mu_X)
\end{align*}
$$

with equality if and only if $c = \mu_X$.

### The Mean as a Least Squares Predictor
What we have shown is the predictor $\mu_X$ has the smallest mean squared error among all choices $c$. That smallest mean squared error is the variance of $X$, and hence the smallest root mean squared error is the SD $\sigma_X$.

This is why a common approach to prediction is, "My guess is the mean, and I'll be off by about an SD."

> [!quiz] Quick Check
> Your friend has a random dollar amount $X$ in their wallet. Suppose you know that $E(X) = 16$ dollars and $SD(X) = 3$ dollars. In all your answers below, please include units of measurement.
>
> (a) What is the least squares constant predictor of $X$?
>
> (b) What is the mean squared error of this predictor?
>
> (c) What is the root mean squared error of this predictor?
>
> > [!answer]- Answer
> > (a) $16$ dollars
> >
> > (b) $9$ squared dollars
> >
> > (c) $3$ dollars

### German Tanks, Revisited

Recall the [German tanks](https://data140.org/textbook/content/chapter-08/additivity/#first-unbiased-estimator-of-a-maximum-possible-value) problem in which we have a sample $X_1, X_2, \ldots , X_n$ drawn at random without replacement from $1, 2, \ldots , N$ for some fixed $N$, and we are trying to estimate $N$.

We came up with two unbiased estimators of $N$:

- An estimator based on the sample mean: $T_1 = 2\bar{X}_n - 1$ where $\bar{X}_n$ is the sample average $\frac{1}{n}\sum_{i=1}^n X_i$
- An estimator based on the sample maximum: $T_2 = M\cdot\frac{n+1}{n} - 1$ where $M = \max(X_1, X_2, \ldots, X_n)$.

Here are simulated distributions of $T_1$ and $T_2$ in the case $N = 300$ and $n = 30$, based on 5000 repetitions.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(140)\nN, n, repetitions = 300, 30, 5000\nsamples = np.array([rng.choice(np.arange(1, N+1), n, replace=False)\n                    for _ in range(repetitions)])\nt1 = 2*samples.mean(axis=1)-1\nt2 = samples.max(axis=1)*(n+1)/n-1\nbins = np.arange(N/2, 3*N/2)\nplt.hist(t1, bins=bins, density=True, alpha=0.55, label=\"T₁ = 2 × mean − 1\")\nplt.hist(t2, bins=bins, density=True, alpha=0.55, label=\"T₂ = augmented maximum\")\n_ = plt.legend()", "output": "", "figure": "/source-figures/d140-ch12-s02-cell1.png", "page": "d140-ch12-standard-deviation/12.2"}
```

We know that both estimators are unbiased: $E(T_1) = N = E(T_2)$. But is clear from the simulation that $SD(T_1) > SD(T_2)$ and hence $T_2$ is a better estimator than $T_1$.

The empirical values of the two means and standard deviations based on this simulation are calculated below.

```py-cell
{"n": 2, "code": "t1.mean(), t1.std()", "output": "(np.float64(300.2977333333333), np.float64(29.66493421488296))", "figure": null, "page": "d140-ch12-standard-deviation/12.2"}
```

```py-cell
{"n": 3, "code": "t2.mean(), t2.std()", "output": "(np.float64(299.99946), np.float64(8.958244094908082))", "figure": null, "page": "d140-ch12-standard-deviation/12.2"}
```

These standard deviations are calculated based on empirical data given a specified value of the parameter $N = 300$ and a specified sample size $n = 30$. In the next chapter we will develop properties of the SD that will allow us to obtain algebraic expressions for $SD(T_1)$ and $SD(T_2)$ for all $N$ and $n$.

*Source: Adhikari & Pitman, Data 140 Textbook, §12.2 Prediction and Estimation, rev 251e102.*

## 12.3 Tail Bounds

If you know $E(X)$ and $SD(X)$ you can get some idea of how much probability there is in the tails of the distribution of $X$.

In this section we are going to get upper bounds on probabilities such as the gold area in the graph below. That's $P(X \ge 20)$ for the random variable $X$ whose distribution is displayed in the histogram.

![Probability distribution on 1 to 25 with the upper tail from 20 highlighted](/source-figures/d140-ch12-s03-fig1.png)

### Monotonicity
To do this, we will start with an observation about expectations of functions of $X$.

Suppose $g$ and $h$ are functions such that $g(X) \ge h(X)$, that is, $P(g(X) \ge h(X)) = 1$. Then $E(g(X)) \ge E(h(X))$.

This result is apparent when you notice that for all $\omega$ in the outcome space,

$$
(g \circ X)(\omega) \ge (h \circ X)(\omega) ~~~~ \text{and therefore} ~~~~
(g \circ X)(\omega)P(\omega) \ge (h \circ X)(\omega)P(\omega)
$$

Now suppose $X$ is a non-negative random variable, and let $c$ be a positive number. Consider the two functions $g$ and $h$ graphed below.

![g(x) = x/c,  h(x) = I(x ≥ c)](/source-figures/d140-ch12-s03-fig2.png)

[🎥 Markov's Inequality](https://www.youtube.com/watch?v=WIokPScne_8)

The function $h$ is the indicator defined by $h(x) = I(x \ge c)$. So $h(X) = I(X \ge c)$ and $E(h(X)) = P(X \ge c)$.

The function $g$ is constructed so that the graph of $g$ is a straight line that is at or above the graph of $h$ on $[0, \infty)$, with the two graphs meeting at $x = 0$ and $x = c$. The equation of the straight line is $g(x) = x/c$.

Thus $g(X) = X/c$ and hence $E(g(X)) = E(X/c) = E(X)/c$.

By construction, $g(x) \ge h(x)$ for $x \ge 0$. Since $X$ is a non-negative random variable, $P(g(X) \ge h(X)) = 1$.

So

$$
E(X)/c ~ = ~ E(g(X)) ~ \ge ~ E(h(X)) ~ =  ~ P(X \ge c)
$$

We have just proved

### Markov's Inequality
Let $X$ be a non-negative random variable. Then for any $c > 0$,

$$
P(X \ge c) ~ \le ~ \frac{E(X)}{c}
$$

This result is called a "tail bound" because it puts an upper limit on how big the right tail at $c$ can be. It is worth noting that $P(X > c) \le P(X \ge c) \le E(X)/c$ by Markov's bound.

In the figure below, $E(X) = 6.5$ and $c = 20$. Markov's inequality says that the gold area is *at most*

$$
\frac{6.5}{20} = 0.325
$$

You can see that the bound is pretty crude. The gold area is clearly quite a bit less than 0.325.

![Upper tail from 20 in the probability histogram used for Markov's inequality](/source-figures/d140-ch12-s03-fig3.png)

> [!quiz] Quick Check
> Students in a dorm have 4 packets of Oreos, on average. Let $R$ be the number of packets of Oreos that a randomly picked student has. Find or provide lower and upper bounds on $P(R > 12)$.
>
> > [!answer]- Answer
> > Between $0$ and $4/13$

### Another Way of Writing Markov's Inequality
Another way to think of Markov's bound is that if $X$ is a non-negative random variable with expectation $\mu_X$, then

$$
P(X \ge k\mu_X) ~ \le ~ \frac{1}{k} ~~~ \text{for all } k > 0
$$

That is, $P(X \ge 2\mu_X) \le 1/2$, $P(X \ge 5\mu_X) \le 1/5$, and so on. The chance that a non-negative random variable is at least $k$ times the mean is at most $1/k$.

**Notes:**
- $k$ need not be an integer. For example, the chance that a non-negative random variable is at least 3.8 times the mean is at most $1/3.8$.
- If $k \le 1$, the inequality doesn't tell you anything you didn't already know. If $k \le 1$ then Markov's bound is 1 or greater. All probabilities are bounded above by 1, so the inequality is true but useless for $k \le 1$.
- When $k$ is large, the bound does tell you something. You are looking at a probability quite far out in the tail of the distribution, and Markov's bound is $1/k$ which is small.

### Chebyshev's Inequality
Markov's bound only uses $E(X)$, not $SD(X)$. To get bounds on tails it seems better to use $SD(X)$ if we can. *Chebyshev's Inequality* does just that. It provides a bound on the two tails outside an interval that is symmetric about $E(X)$ as in the following graph.

![Poisson distribution with mean 9 and both tails highlighted for Chebyshev's inequality](/source-figures/d140-ch12-s03-fig4.png)

[🎥 Chebyshev's Inequality](https://www.youtube.com/watch?v=n6DilL4PzAQ)

The red arrow marks $\mu_X$ as usual, and now the two blue arrows are at a distance of $SD(X)$ on either side of the mean. The gold tails start at the same constant $c$ on either side of $\mu$. We will get an upper bound on the gold area by applying Markov's Inequality to the non-negative random variable $(X - \mu_X)^2$.

$$
\begin{align*}
P\big(|X - \mu_X| \ge c\big) &= P\big((X-\mu_X)^2 \ge c^2\big) \\ \\
&\le \frac{E\big[(X-\mu_X)^2\big]}{c^2} ~~~~~ \text{(Markov's Inequality)}\\ \\
&= \frac{\sigma_X^2}{c^2} ~~~~~ \text{(definition of variance)}
\end{align*}
$$

The figure below is analogous to the figure drawn earlier to illustrate the derivation of Markov's inequality.

The graph of the quadratic function $g(x) = (x - \mu_X)^2/c^2$ is always at or above the graph of the indicator function $h(x) = I(\vert x - \mu_X \vert \ge c)$.

Chebyshev's Inequality is just a restatement of the fact that $E(g(X)) ~ \ge ~ E(h(X)) ~ = ~ P(\vert X - \mu_X \vert \ge c)$.

![g(x) = (x - μ_X)²/c²,  h(x) = I(|x - μ_X| ≥ c)](/source-figures/d140-ch12-s03-fig5.png)

### Bound on One Tail
It is important to remember that Chebyshev's Inequality just provides an upper bound on the total of two tail probabilities. It is not an exact probability or an approximation. The same upper bound applies for a single tail:

$$
P(X - \mu_X \ge c) ~ \le ~ P(|X - \mu_X| \ge c) ~ \le ~ \frac{\sigma_X^2}{c^2}
$$

Don't yield to the temptation of dividing the bound by 2. The two tails need not be equal. There is no assumption of symmetry.

> [!quiz] Quick Check
> Suppose $E(X) = 50$ and $SD(X) = 5$.
>
> (a) Find the best upper bound you can for $P(\vert X - 50 \vert \ge 30)$.
>
> (b) Find the best upper bound you can for $P(X - 50 \ge 30)$.
>
> > [!answer]- Answer
> > Both upper bounds are $1/36$

### Another Way of Writing Chebyshev's Inequality
It is often going to be convenient to think of $E(X)$ as "the origin" and to measure distances in units of SDs on either side.

Thus we can think of the two tails as the event "$X$ is at least $z$ SDs away from $\mu_X$", for some positive $z$. Chebyshev's Inequality says

$$
P(\vert X - \mu_X \vert \ge z\sigma_X) ~ \le ~ \frac{\sigma_X^2}{z^2\sigma_X^2} ~ = ~ \frac{1}{z^2}
$$

This is the form in which you saw Chebyshev's Inequality in Data 8.

Chebyshev's Inequality makes no assumptions about the shape of the distribution. It implies that no matter what the distribution of $X$ looks like,

- $P(\mu_X - 2\sigma_X < X < \mu_X + 2\sigma_X) \ge 1 - 1/4 = 75\%$

- $P(\mu_X - 3\sigma_X < X < \mu_X + 3\sigma_X) \ge 1 - 1/9 = 88.88...\%$
- $P(\mu_X - 4\sigma_X < X < \mu_X + 4\sigma_X) \ge 1 - 1/16 = 93.75\%$
- $P(\mu_X - 5\sigma_X < X < \mu_X + 5\sigma_X) \ge 1 - 1/25 = 96\%$

That is, *no matter what the shape of the distribution*, the bulk of the probability is in the interval "expected value plus or minus a few SDs".

This is one reason why the SD is a good measure of spread. No matter what the distribution, if you know the expectation and the SD then you have a pretty good sense of where the bulk of the probability is located.

If you happen to know more about the distribution then of course you can do better than Chebyshev's bound. But in general Chebyshev's bound is as well as you can do without making further assumptions.

[🎥 Standard Units](https://www.youtube.com/watch?v=y6RF-WBJciY)

### Standard Units
To formalize the notion of "setting $\mu_X$ as the origin and measuring distances in units of $\sigma_X$, we define a random variable $Z$ called "$X$ in standard units" as follows:

$$
Z = \frac{X - \mu_X}{\sigma_X}
$$

$Z$ measures how far $X$ is above its mean, relative to its SD. In other words, $X$ is $Z$ SDs above the mean:

$$
X = Z\sigma_X + \mu_X
$$

It is important to learn to go back and forth between these two scales of measurement, as we will be using standard units quite frequently. Note that by the linear function rules,

$$
E(Z) = 0 ~~~~ \text{and} ~~~~ SD(Z) = 1
$$

no matter what the distribution of $X$ is.

Also note that because $Var(Z) = 1$, we have

$$
E(Z^2) ~ = ~ Var(Z) + (E(Z))^2 ~ = ~ 1 + 0^2 ~ = ~ 1
$$

Chebyshev's Inequality says

$$
P(|X - \mu_X| \ge z\sigma_X) \le \frac{1}{z^2}
$$

which is the same as saying

$$
P(|Z| \ge z) \le \frac{1}{z^2}
$$

So if you have converted a random variable to standard units, the overwhelming majority of the values of the standardized variable should be in the range $-5$ to $5$. It is possible that there are values outside that range, but it is not likely.

*Source: Adhikari & Pitman, Data 140 Textbook, §12.3 Tail Bounds, rev 251e102.*

## 12.4 Heavy Tails

This short section shows an example of how expectations and SDs, though very useful in many situations, aren't quite adequate when distributions have long, fat tails. Here is one such distribution. You can see that the tail stretches out quite far.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\nN = 1000\nn = np.arange(1, N+1)\np = 1/n\np /= p.sum()\nplot_pmf(n, p)\n_ = plt.xlim(0, N/10)", "output": "", "figure": "/source-figures/d140-ch12-s04-cell1.png", "page": "d140-ch12-standard-deviation/12.4"}
```

If we sample independently from this population, how does the sample average behave? Averages are affected by values out in the tails.

Let's simulate the distribution of the average of a random sample of size 500 from this distribution. We'll do 10,000 repetitions to try to get the empirical distribution to settle down.

```py-cell
{"n": 2, "code": "rng = np.random.default_rng(140)\nmeans = rng.choice(n, p=p, size=(10000, 500)).mean(axis=1)\nplt.hist(means, bins=20, density=True)\n_ = plt.xlabel(\"Sample Means\")", "output": "", "figure": "/source-figures/d140-ch12-s04-cell2.png", "page": "d140-ch12-standard-deviation/12.4"}
```

That's a lovely distribution, but take a look at where it is centered. The center is just above 130, whereas the original distribution looked as though it was petering out at about 100:

```py-cell
{"n": 3, "code": "plot_pmf(n, p)\n_ = plt.xlim(0, N/10)", "output": "", "figure": "/source-figures/d140-ch12-s04-cell3.png", "page": "d140-ch12-standard-deviation/12.4"}
```

This is where we have to remember that the original disribution actually goes out to 1000. Even though the tail is hardly visible beyond 100 on the scale of our graph, it is there and it is affecting the expectation. The expected value is about 133.6, which explains the center of the empirical distribution of the sample average.

```py-cell
{"n": 4, "code": "mean = n @ p\nmean", "output": "<data140-cell>:1: RuntimeWarning: divide by zero encountered in matmul\n<data140-cell>:1: RuntimeWarning: overflow encountered in matmul\n<data140-cell>:1: RuntimeWarning: invalid value encountered in matmul\n133.59213049244016", "figure": null, "page": "d140-ch12-standard-deviation/12.4"}
```

It is sobering to realize that the balance point of the above histogram isn't even visible on the graph. There is enough mass far out in the tails to pull the balance point away to the right.

How do we reconcile this with Chebyshev's Inequality telling us that the bulk of the probability is within a few SDs of the mean? The only way to find out is to calculate the SD of the distribution.

```py-cell
{"n": 5, "code": "np.sqrt(((n-mean)**2) @ p)", "output": "221.39558257101052", "figure": null, "page": "d140-ch12-standard-deviation/12.4"}
```

And there we have it. The SD is huge, even bigger than the mean. The long tail makes the SD very large – so large that even the interval "expected value plus or minus one SD" is extremely wide and contains almost all the data.

To analyze heavy-tailed distributions like this, the expected value and SD aren't the best quantities to use. There is a large literature on what should be used instead. You might come across it in a more advanced course.

### Zipf's Law
You are almost certain to come across distributions like these if you study natural language processing, or linguistics, or economics, or even the populations of cities. The example used in this section is one of the *Zipf* distributions that occurs in those fields.

[Zipf's Law](https://en.wikipedia.org/wiki/Zipf's_law) is an empirically observed law that says that in large bodies of words, the frequency of a word is inversely proportional to its rank in a frequency table. That is, the frequency of the second most commonly occurring word is half the frequency of the most frequent. The frequency of the third most commonly occurring word is one-third of the frequency of the most frequent. And so on.

According to Wikipedia, "... in the Brown Corpus of American English text, the word "the" is the most frequently occurring word, and by itself accounts for nearly 7% of all word occurrences (69,971 out of slightly over 1 million). True to Zipf's Law, the second-place word "of" accounts for slightly over 3.5% of words (36,411 occurrences), followed by "and" (28,852). Only 135 vocabulary items are needed to account for half the Brown Corpus."

Now take another look at how the underlying distribution in our example was defined:

```py-cell
{"n": 6, "code": "N = 1000\nn = np.arange(1, N+1, 1)\nprobs = (1/n)*(1/np.sum(1/n))", "output": "", "figure": null, "page": "d140-ch12-standard-deviation/12.4"}
```

We are pretending that we have a corpus of $N=1000$ words arranged in rank order, with Rank 1 being awarded to the most commonly occurring word. The probabilities are inversely proportional to rank. Notice that `1/np.sum(1/n)` is just the constant of proportionality that makes the probabilities add up to 1. If you call that constant $c$, then the probabilities are:

$$

P(X = n) = c \cdot \frac{1}{n}, ~~~ 1 \le n \le N
$$

Notice that $E(X) = cN$ and $E(X^2) = c \cdot \frac{N(N+1)}{2}$, so $Var(X) = (\frac{c}{2} - c^2)N^2 + (\frac{c}{2})N$.

As $N$ gets large, $E(X)$ and $SD(X)$ both head off to infinity at rates that make elementary calculations inadequate for getting useful results.

*Source: Adhikari & Pitman, Data 140 Textbook, §12.4 Heavy Tails, rev 251e102.*

## 12.5 Exercises

> [!quiz] Exercise 1
> Let $X$ have the distribution given by
>
> |$~~~~~~~~~~~~~~~~~~~~~~~~~x$|1|2|3|
> |---:|---:|---:|---:|
> |$P(X=x)$| 0.2 | 0.5 | 0.3 |
>
> Find $E(X)$ and $SD(X)$.

> [!quiz] Exercise 2
> Suppose $P(X = x_0) = 1-p$ and $P(X = x_1) = p$ for values $x_0$ and $x_1$ such that $x_1 > x_0$.
>
> Write $X$ as a linear function of an indicator that has value $1$ with probability $p$, and hence find $SD(X)$ in terms of $p$, $q=1-p$, and $d=x_1-x_0$.

> [!quiz] Exercise 3
> Let $X$ have the Poisson $(\mu)$ distribution and let $Y$ have the Poisson $(\lambda)$ distribution independent of $X$.
>
> (a) What is the distribution of $X+Y$?
>
> (b) Which of the following statements is (or are) true? Pick all that are true and justify your choices.
>
> (i) $E(X+Y) = E(X) + E(Y)$
>
> (ii) $SD(X+Y) = SD(X) + SD(Y)$
>
> (iii) $Var(X+Y) = Var(X) + Var(Y)$

> [!quiz] Exercise 4
> Let $p∈(0,1)$ and let $X$ be the number of spots showing on a flattened
> die that shows its six faces according to the following chances:
>
> $P(X=1)=P(X=6)$
>
> $P(X=2)=P(X=3)=P(X=4)=P(X=5)$
>
> $P(X=1$ or $6)=p$
>
> Find $SD(X)$ and explain why it is an increasing function of $p$. Compare your answer with the answer you got for the mean absolute deviation in [Chapter 8](study-material:d140-ch08-expectation/theory#8-6-exercises).

> [!quiz] Exercise 5
> Consider a sequence of i.i.d. Bernoulli $(p)$ trials. Let $T$ be the number of trials till the first success and let $F$ be the number of failures before the first success. You know that $T$ has the geometric $(p)$ distribution on $\{1, 2, 3, \ldots\}$ and that $E(T) = \frac{1}{p}$. We will show later, by conditioning, that $SD(T) = \frac{\sqrt{q}}{p}$ where $q = 1-p$. For now you can just assume that it is true.
>
> (a) Write $F$ as a function of $T$ and hence find $E(F)$ and $SD(F)$.
>
> (b) Find the distribution of $F$. It is called the geometric $(p)$ distribution on $\{0, 1, 2, \ldots \}$.

> [!quiz] Exercise 6
> A random variable $X$ has expectation $20$ and SD $2$. Find the best upper and
> lower bounds you can on
>
> (a) $P(15 < X < 25)$
>
> (b) $P(15 < X < 30)$

> [!quiz] Exercise 7
> Consider a probabilistic model that has a numerical parameter $\theta$. A "probabilistic model" is just a set of assumptions about randomness. Let the random variable $T$ be an estimator of $\theta$. Frequently, $T$ is a statistic based on a random sample.
>
> Recall that the [bias](https://data140.org/textbook/content/chapter-08/additivity/#unbiased-estimator) of $T$ is defined as $B_\theta (T) ~ = ~ E_\theta (T) - \theta$, where the subscript $\theta$ reminds us that $\theta$ is the true value of the parameter.
>
> The *mean squared error* of the estimator $T$ is
> $MSE_\theta (T) ~ = ~ E_\theta \big( (T - \theta)^2 \big)$.
>
> Follow the calculation in [Section 12.2](study-material:d140-ch12-standard-deviation/theory#12-2-prediction-and-estimation) of the textbook to show the *bias-variance decomposition* given by
>
> $$
> MSE_\theta (T) ~ = ~ Var_\theta(T) + B_\theta^2(T)
> $$
>
> Note that the square in the bias term makes sense. Bias has the same units as $T$, whereas the MSE and variance are in the square of those units.

*Source: Adhikari & Pitman, Data 140 Textbook, §12.5 Exercises, rev 251e102.*
