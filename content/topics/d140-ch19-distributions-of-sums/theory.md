# Chapter 19: Distributions of Sums

## Distributions of Sums

This chapter provides some general methods for working with sums of random variables, whether discrete or continuous.

We will start with the continuous analog of the convolution formula for the distribution of a sum of two independent discrete random variables.

We will then develop a more powerful version of the probability generating function that we defined earlier to study sums of independent random variables with finitely many non-negative integer values. The new version, called the *moment generating function,* will apply to discrete as well as continuous random variables, with finite or infinite sets of possible values.

*Source: Adhikari & Pitman, Data 140 Textbook, Distributions of Sums, rev 251e102.*

## 19.1 The Convolution Formula

Let $X$ and $Y$ be discrete random variables and let $S = X+Y$. We know that a good way to find the distribution of $S$ is to partition the event $\{ S = s\}$ according to values of $X$. That is,

$$
P(S = s) ~ = ~ \sum_{\text{all }x} P(X = x, Y = s-x)
$$

If $X$ and $Y$ are independent, this becomes the *discrete convolution formula*:

$$
P(S = s) ~ = ~ \sum_{\text{all }x} P(X = x)P(Y = s-x)
$$

This formula has a straightforward continuous analog. Let $X$ and $Y$ be continuous random variables with joint density $f$, and let $S = X+Y$. Then the density of $S$ is given by

$$
f_S(s) ~ = ~ \int_{-\infty}^\infty f(x, s-x)dx
$$

which becomes the *convolution formula* when $X$ and $Y$ are independent:

$$
f_S(s) ~ = ~ \int_{-\infty}^\infty f_X(x)f_Y(s-x)dx
$$

### Sum of Two IID Exponential Random Variables
Let $X$ and $Y$ be i.i.d. exponential $(\lambda)$ random variables and let $S = X+Y$. For the sum to be $s > 0$, neither $X$ nor $Y$ can exceed $s$. The convolution formula says that the density of $S$ is given by

$$
\begin{align*}
f_S(s) ~ &= ~ \int_0^s \lambda e^{-\lambda x} \lambda e^{-\lambda(s-x)} dx \\ \\
&= ~ \lambda^2 e^{-\lambda s} \int_0^s dx \\ \\
&=~  \lambda^2 s e^{-\lambda s}
\end{align*}
$$

That's the gamma $(2, \lambda)$ density, consistent with the claim made in the previous chapter about sums of independent gamma random variables.

Sometimes, the density of a sum can be found without the convolution formula.

### Sum of Two IID Uniform $(0, 1)$ Random Variables
Let $S = U_1 + U_2$ where the $U_i$'s are i.i.d. uniform on $(0, 1)$. The gold stripes in the graph below show the events $\{ S \in ds \}$ for various values of $S$.

![Stripes of constant sum in the unit square of two uniform variables](/source-figures/d140-ch19-s01-fig1.png)

The joint density surface is flat. So the shape of the density of $S$ depends only on the lengths of the stripes, which increase linearly between $s = 0$ and $s = 1$ and then decrease linearly between $s = 1$ and $s = 2$. So the joint density of $S$ is triangular. The height of the triangle is 1 since the area of the triangle has to be 1.

![Density of S = U_1 + U_2](/source-figures/d140-ch19-s01-fig2.png)

At the other end of the difficulty scale, the integral in the convolution formula can sometimes be quite intractable. In the rest of the chapter we will develop a different way of identifying distributions of sums.

*Source: Adhikari & Pitman, Data 140 Textbook, §19.1 The Convolution Formula, rev 251e102.*

## 19.2 Moment Generating Functions

The probability mass function and probability density, cdf, and survival functions are all ways of specifying the probability distribution of a random variable. They are all defined as probabilities or as probability per unit length, and thus have natural interpretations and visualizations.

But there are also more abstract ways of describing distributions. One that you have encountered is the probability generating function (pgf), which we defined for random variables with finitely many non-negative integer values.

We now define another such *transform* of a distribution. More general than the pgf, it is a powerful tool for studying distributions.

Let $X$ be a random variable. The *moment generating function* (mgf) of $X$ is a function defined on the real numbers by the formula

$$
M_X(t) ~ = ~ E(e^{tX})
$$

for all $t$ for which the expectation is finite. It is a fact (which we will not prove) that the domain of the mgf has to be an interval, not necessarily finite but necessarily including 0 because $M_X(0) = 1$.

For $X$ with finitely many non-negative integer values, we had defined the pgf by $G_X(s) = E(s^X)$. Notice that this is a special case of the mgf with $s = e^t$ and hence positive. For a random variable $X$ that has both a pgf $G_X$ and an mgf $M_X$, the two functions are related by $M_X(\log(s)) = G_X(s)$. Therefore the properties of $M_X$ near 0 reflect the properties of $G_X$ near 1.

> [!quiz] Quick Check
> The function $h(t) = 2t^2 - t + 5$ for $-\infty < t < \infty$ can't be the mgf of any random variable. How can we tell?
>
> > [!answer]- Answer
> > $h(0) \neq 1$

This section presents three ways in which the mgf is useful. Other ways are demonstrated in the subsequent sections of this chapter. Much of what we say about mgf's will not be accompanied by complete proofs as the math required is beyond the scope of this class. But the results should seem reasonable, even without formal proofs.

We will list the three ways first, and then use them all in examples.

[🎥 Moment Generating Functions](https://www.youtube.com/watch?v=uljcfZRj7os)

### Generating Moments
For non-negative integers $k$, the expectation $E(X^k)$ is called *$k$th moment* of $X$. You saw in Data 8 and again in this course that the mean $E(X)$ is the center of gravity of the probability histogram of $X$. In physics, the center of mass is called the *first moment*. The terminology of moments is used in probability theory as well.

In this course we are only going to work with mgf's that are finite in some interval around 0. The interval could be the entire real line. It is a fact that if the mgf is finite around 0 (not just to one side of 0), then all the moments exist.

Expand $e^{tX}$ to see that

$$
\begin{align*}
M_X(t) ~ &= ~ E \big( 1 + t \frac{X}{1!} + t^2 \frac{X^2}{2!} + t^3 \frac{X^3}{3!} + \cdots \big) \\ \\
&= ~ 1 + t \frac{E(X)}{1!} + t^2 \frac{E(X^2)}{2!} + t^3 \frac{E(X^3)}{3!} + \cdots
\end{align*}
$$

by blithely switching the expectation and the infinite sum. This requires justification, which we won't go into.

Continue to set aside questions about whether we can switch infinite sums with other operations. Just go ahead and differentiate $M_X$ term by term. Let $M_X^{(n)}$ denote the $n$th derivative. Then

$$
M_X^{(1)} (t) ~ = ~ \frac{d}{dt} M_X(t) ~ = \frac{E(X)}{1!} + 2t \frac{E(X^2)}{2!} + 3t^2 \frac{E(X^3)}{3!} + \cdots
$$

and hence

$$
M^{(1)} (0) ~ = ~ E(X)
$$

Now differentiate $M_X^{(1)}$ to see that $M_X^{(2)}(0) = E(X^2)$, and, by induction,

$$
M^{(n)} (0) ~ = ~ E(X^n), ~~~~ n = 1, 2, 3, \ldots
$$

Hence we can *generate the moments of $X$* by evaluating successive derivatives of $M_X$ at $t=0$. This is one way in which mgf's are helpful.

### Identifying the Distribution
In this class we have made heavy use of the first and second moments, and no use at all of the higher moments. That will continue to be the case. But mgf's do involve all the moments, and this results in a property that is very useful for proving facts about distributions.

**If two distributions have the same mgf, then they must be the same distribution.** This property is valid if the mgf exists in an interval around 0, which we assumed earlier in this section.

For example, if you recognize the mgf of a random variable as the mgf of a normal distribution, then the random variable must be normal.

By contrast, if you know the expectation of a random variable you can't identify the distribution of the random variable; even if you know both the mean and the SD (equivalently, the first and second moments), you can't identify the distribution. But if you know the moment generating function, and hence all the moments, then you can.

### Working Well with Sums
The third reason mgf's are useful is that like the pgf, the mgf of the sum of independent random variables is easily computed as a product.

Let $X$ and $Y$ be independent. Then

$$
M_{X+Y} (t) ~ = ~ E(e^{t(X+Y)}) ~ = ~ E(e^{tX} \cdot e^{tY})
$$

So if $X$ and $Y$ are independent,

$$
M_{X+Y}(t) ~ = ~ M_X(t) M_Y(t)
$$

It's time for some examples. Remember that the mgf of $X$ is the expectation of a function of $X$. In some cases we will calculate it using the non-linear function rule for expectations. In other cases we will use the multiplicative property of the mgf of the sum of independent random variables.

### MGFs of Some Discrete Random Variables

#### Bernoulli $(p)$
$P(X = 1) = p$ and $P(X = 0) = 1 - p = q$. So

$$
M_X(t) ~ = ~ qe^{t \cdot 0} + pe^{t \cdot 1} ~ = ~ q + pe^t ~ = ~ 1 + p(e^t - 1)  ~~~ \text{for all } t
$$

#### Binomial $(n, p)$
A binomial random variable is the sum of $n$ i.i.d. indicators. So

$$
M_X(t) ~ = ~ (q + pe^t)^n ~~~ \text{for all } t
$$

#### Poisson $(\mu)$
This one is an exercise.

$$
M_X(t) ~ = ~ e^{\mu(e^t - 1)} ~~~ \text{for all } t
$$

You can also use this to show that the sum of independent Poisson variables is Poisson.

### MGF of a Gamma $(r, \lambda )$ Random Variable

Let $X$ have the gamma $(r, \lambda)$ distribution. Then

$$
\begin{align*}
M_X(t) ~ &= ~ \int_0^\infty e^{tx} \frac{\lambda^r}{\Gamma(r)} x^{r-1} e^{-\lambda x} dx \\ \\
&= ~ \frac{\lambda^r}{\Gamma(r)} \int_0^\infty x^{r-1} e^{-(\lambda - t)x} dx \\ \\
&= ~ \frac{\lambda^r}{\Gamma(r)} \cdot \frac{\Gamma(r)}{(\lambda - t)^r} ~~~~ t < \lambda \\ \\
&= \big( \frac{\lambda}{\lambda - t} \big)^r ~~~~ t < \lambda
\end{align*}
$$

### Sums of Independent Gamma Variables with the Same Rate
If $X$ has gamma $(r, \lambda)$ distribution and $Y$ independent of $X$ has gamma $(s, \lambda)$ distribution, then

$$
\begin{align*}
M_{X+Y} (t) ~ &= ~ \big( \frac{\lambda}{\lambda - t} \big)^r \cdot \big( \frac{\lambda}{\lambda - t} \big)^s ~~~~ t < \lambda \\ \\
&= ~ \big( \frac{\lambda}{\lambda - t} \big)^{r+s} ~~~~ t < \lambda
\end{align*}
$$

That's the mgf of the gamma $(r+s, \lambda)$ distribution. Because the mgf identifies the distribution, $X+Y$ must have the gamma $(r+s, \lambda)$ distribution.

This is what we observed in an earlier section by simulation, using numerical values of $r$ and $\lambda$.

> [!quiz] Quick Check
> The random variable $T$ has mgf $M_T(t) = \frac{8}{(2-t)^3}$, $t < 2$. What is the distribution of $T$?
>
> > [!answer]- Answer
> > gamma $(3, 2)$

[🎥 MGF and Tails](https://www.youtube.com/watch?v=juRbr3EXnJg)

### Note on Existence
Let $X$ be a random variable. For all $t$, the random variable $e^{tX}$ is positive, so $M_X(t)$ is either positive or $+\infty$.

The rough statements below should give you a sense of the connection between the tails of the distribution of $X$ and the existence of the mgf. We will not cover the proofs.

If $t > 0$ then $e^{tX}$ is large for large positive values of $X$. So if $M_X(t)$ is finite for a positive $t$, then the right hand tail of the distribution of $X$ can't be heavy.

If $t < 0$ then $e^{tX}$ is large for large negative values of $X$. So if $M_X(t)$ is finite for a negative $t$, then the left hand tail of the distribution of $X$ can't be heavy.

So if $M_X(t)$ is finite for a positive value of $t$ as well as for a negative value of $t$, then both of the tails aren't heavy.

It can be shown that if $M_X(t)$ is finite for some $t$, then $M_X(s)$ is finite for all $s$ between 0 and $t$. So $M_X(t)$ being finite for a positive $t$ as well as for a negative $t$ is equivalent to $M_X$ being finite on an interval around 0. The interval might be very small, but as long as it straddles 0 all the properties listed in this section hold.

*Source: Adhikari & Pitman, Data 140 Textbook, §19.2 Moment Generating Functions, rev 251e102.*

## 19.3 MGFs, the Normal, and the CLT

[🎥 Normal MGF](https://www.youtube.com/watch?v=SXyYS0ztJ6U)

Let $Z$ be standard normal. Then the mgf of $Z$ is given by

$$
M_Z(t) ~ = ~ e^{t^2/2} ~~~ \text{for all } t
$$

To see this, just work out the integral:

$$
\begin{align*}
M_Z(t) ~ &= ~ \int_{-\infty}^\infty e^{tz} \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}z^2} dz \\ \\
&= ~ \int_{-\infty}^\infty \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}(z^2 - 2tz)} dz \\ \\
&= ~ e^{t^2/2} \int_{-\infty}^\infty \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}(z^2 - 2tz + t^2)} dz \\ \\
&= ~ e^{t^2/2} \int_{-\infty}^\infty \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}(z- t)^2} dz \\ \\
&= ~ e^{t^2/2}
\end{align*}
$$

because the integral is $1$. It is the normal $(t, 1)$ density integrated over the whole real line.

### Linear Transformation
It's handy to note that moment generating functions behave well under linear transformation.

$$
M_{aX+b}(t) ~ = ~ E(e^{t(aX + b)}) ~ = ~ e^{bt}E(e^{atX}) ~ = ~ e^{bt}M_X(at)
$$

### Normal $(\mu, \sigma^2)$

Since a normal $(\mu, \sigma^2)$ variable can be written as $\sigma Z + \mu$ where $Z$ is standard normal, its m.g.f. is

$$
M_{\sigma Z + \mu} (t) ~ = ~ e^{\mu t}M_Z(\sigma t) ~ = ~ e^{\mu t +\sigma^2 t^2/2}
$$

Details aside, what this formula is saying is that if a moment generating function is $\exp(c_1t + c_2t^2)$ for any constant $c_1$ and any positive constant $c_2$, then it is the moment generating function of a normally distributed random variable.

> [!quiz] Quick Check
> The random variable $X$ has mgf $M_X(t) = e^{10t^2}$ for all $t$. What is the distribution of $X$?
>
> > [!answer]- Answer
> > normal $(0, 20)$

### Sums of Independent Normal Variables
We can now show that sums of independent normal variables are normal.

Let $X$ have normal $(\mu_X, \sigma_X^2)$ distribution, and let $Y$ independent of $X$ have normal $(\mu_Y, \sigma_Y^2)$ distribution. Then

$$
M_{X+Y} (t) = e^{\mu_X t + \sigma_X^2 t^2/2} \cdot e^{\mu_Y t + \sigma_Y^2 t^2/2} = e^{(\mu_X + \mu_Y)t + (\sigma_X^2 + \sigma_Y^2)t^2/2}
$$

That's the m.g.f. of the normal distribution with mean $\mu_X + \mu_Y$ and variance $\sigma_X^2 + \sigma_Y^2$.

### "Proof" of the Central Limit Theorem
Another important reason for studying mgf's is that they can help us identify the limit of a sequence of distributions.

The main example of convergence that we have seen is the Central Limit Theorem. Now we can indicate a proof.

Let $X_1, X_2, \ldots$ be i.i.d. random variables with expectation $\mu$ and SD $\sigma$. For every $n \ge 1$ let $S_n = X_1 + X_2 + \cdots + X_n$.

The Central Limit Theorem says that for large $n$, the distribution of the standardized sum

$$
S_n^* = \frac{S_n - n\mu}{\sqrt{n}\sigma}
$$

is approximately standard normal.

To show this, we will assume a major result whose proof is well beyond the scope of this class. Suppose $Y_1, Y_2, \ldots$ are random variables and we want to show that the the distribution of the $Y_n$'s converges to the distribution of some random variable $Y$. The result says that it is enough to show that the mgf's of the $Y_n$'s converge to the mgf of $Y$.

The result requires a careful statement and the proof requires considerable attention to detail. We won't go into that in this course. Instead we'll just point out that it should seem reasonable. Since mgf's determine distributions, it's not difficult to accept that if two mgf's are close to each other then the corresponding distributions should also be close to each other.

Let's use this result to "prove" the CLT. The quotes are because we will use the above result without proof, and also because the argument below involves some hand-waving about approximations.

First, write the standardized sum in terms of the standardized $X$'s.

$$
\begin{align*}
S_n^* = \frac{S_n - n\mu}{\sqrt{n}\sigma} = \sum_{i=1}^n \frac{1}{\sqrt{n}} \big( \frac{X_i - \mu}{\sigma} \big) = \sum_{i=1}^n \frac{1}{\sqrt{n}} X_i^*
\end{align*}
$$

where for each $i$, the random variable $X_i^*$ is $X_i$ in standard units.

The random variables $X_i^*$ are i.i.d., so let $M_{X^*}$ denote the mgf of any one of them. By the linear transformation property proved above, the mgf of each $\frac{1}{\sqrt{n}}X_i^*$ is given by

$$
M_{\frac{1}{\sqrt{n}}X_i^*} (t) = M_{X^*} (t/\sqrt{n})
$$

Therefore

$$
\begin{align*}
M_{S_n^*} (t) &= \big( M_{X^*}(t/\sqrt{n}) \big)^n \\ \\
&= \Big( 1 + \frac{t}{\sqrt{n}} \cdot \frac{E(X^*)}{1!} + \frac{t^2}{n} \cdot \frac{E({X^*}^2)}{2!} + \frac{t^3}{n^{3/2}} \cdot \frac{E({X^*}^3)}{3!} + \cdots \Big)^n \\ \\
&\approx ~ \Big( 1 + \frac{t^2}{2n}\Big)^n ~~~ \text{for large } n\\ \\
\end{align*}
$$

by ignoring small terms and using the fact that for any standardized random variable $X^*$ we have $E(X^*) = 0$ and $E({X^*}^2) = 1$.

Thus for large $n$,

$$
M_{S_n^*} (t) \approx \Big( 1 + \frac{t^2}{2n}\Big)^n
\to e^{t^2/2} \text{as } n \to \infty
$$

The limit is the moment generating function of the standard normal distribution.

*Source: Adhikari & Pitman, Data 140 Textbook, §19.3 MGFs, the Normal, and the CLT, rev 251e102.*

## 19.4 Chernoff Bound

If the form of a distribution is intractable in that it is difficult to find exact probabilities by integration, then good estimates and bounds become important. Bounds on the tails of the distribution of a random variable help us quantify roughly how close to the mean the random variable is likely to be.

We already know two such bounds. Let $X$ be a random variable with expectation $\mu$ and SD $\sigma$.

### Markov's Bound on the Right Hand Tail
If $X$ is non-negative,

$$
P(X \ge c) ~  \le ~ \frac{\mu}{c}
$$

This bound depends only on the first moment of $X$ (and the fact that $X$ is non-negative).

### Chebychev's Bound on Two Tails

$$
P(\lvert X - \mu\rvert \ge c) ~ \le ~ \frac{\sigma^2}{c^2}
$$

This bound depends on the first and second moments of $X$ since $\sigma^2 = E(X^2) - (E(X))^2$.

In cases where both bounds apply, Chebyshev often does better than Markov because it uses two moments instead of one. So it is reasonable to think that the more moments you know, the closer you can get to the tail probabilities.

Moment generating functions can help get good bounds on tail probabilities. In what follows, we will assume that the moment generating function of $X$ is finite over the whole real line. If it is finite only over a smaller interval around 0, the calculations of the mgf below should be confined to that interval.

[🎥 Exponential Bounds on Tails](https://www.youtube.com/watch?v=HCEQFjHyLIw)

### Exponential Bounds on Tails

Let $X$ be a random variable with mgf $M_X$. We are going to find an upper bound for the right hand tail probability $P(X \ge c)$ for a fixed $c$.

To see how the moment generating function comes in, fix $t > 0$. The function defined by $g(x) = e^{tx}$ is increasing as well as non-negative. Because it is increasing,

$$
X \ge c ~ \iff ~ e^{tX} \ge e^{tc}
$$

Since $e^{tX}$ is a non-negative random variable, we can apply Markov's inequality as follows.

$$
\begin{align*}
P(X \ge c) ~ &= P(e^{tX} \ge e^{tc}) \\
&\le ~ \frac{E(e^{tX})}{e^{tc}} ~~~~ \text{(Markov's bound)} \\
&= ~ \frac{M_X(t)}{e^{tc}} \\
&=~ M_X(t)e^{-tc}
\end{align*}
$$

Since $t$ is fixed, $M_X(t)$ is constant. So we have shown that $P(X \ge c)$ is falling exponentially as a function of $c$.

### Chernoff Bound on the Right Tail

The calculation above is the first step in developing a [Chernoff bound](https://en.wikipedia.org/wiki/Chernoff_bound) on the right hand tail probability $P(X \ge c)$ for a fixed $c$.

For the next step, notice that you can choose $t$ to be any positive number. For our fixed $c$, some choices of $t$ will give sharper upper bounds than others. The sharpest among all of the bounds will correspond to the value of $t$ that minimizes the right hand side. So the Chernoff bound has an *optimized* form:

$$
P(X \ge c) ~ \le ~ \min_{t > 0} M_X(t)e^{-tc}
$$

### Application to the Normal Distribution

Suppose $X$ has the normal $(\mu, \sigma^2)$ distribution and we want to get a sense of how far $X$ can be above the mean. Fix $c > 0$. The exact chance that the value of $X$ is at least $c$ above the mean is

$$
P(X - \mu \ge c) ~ = ~ 1 - \Phi(c/\sigma)
$$

because the distribution of $X - \mu$ is normal $(0, \sigma^2)$. This exact answer looks neat and tidy, but the standard normal cdf $\Phi$ is not easy to work with analytically. Sometimes we can gain more insight from a good bound.

The optimized Chernoff bound is

$$
\begin{align*}
P(X- \mu \ge c) ~ &\le ~ \min_{t > 0} M_{X-\mu}(t)e^{-tc} \\ \\
&= ~ \min_{t > 0} e^{\sigma^2t^2/2} \cdot e^{-tc} \\ \\
&= ~ \min_{t > 0} e^{-ct + \sigma^2t^2/2}
\end{align*}
$$

The curve below is the graph of $\exp(-ct + \sigma^2t^2/2)$ as a function of $t$, in the case $\sigma = 2$ and $c = 5$. The flat line is the exact probability of $P(X - \mu \ge c)$. The curve is always above the flat line: no matter what $t$ is, the bound is an upper bound. The sharpest of all the upper bounds corresponds to the minimizing value $t^*$ which is somewhere in the 1.2 to 1.3 range.

![Bounding P(X - μ ≥ 5) when X is normal (μ, 2²)](/source-figures/d140-ch19-s04-fig1.png)

To find the minimizing value of $t$ analytically, we will use the standard calculus method of minimization. But first we will simplify our calculations by observing that finding the point at which a positive function is minimized is the same as finding the point at which the log of the function is minimized. This is because $\log$ is an increasing function.

So the problem reduces to finding the value of $t$ that minimizes the function $h(t) = -ct + \sigma^2t^2/2$. By differentiation, the minimizing value of $t$ solves

$$
c = \sigma^2 t^*
$$

and hence

$$
t^* = \frac{c}{\sigma^2}
$$

So the Chernoff bound is

$$
P(X - \mu \ge c) \le e^{-ct^* + \sigma^2{t^*}^2/2} = e^{-c^2/2\sigma^2}
$$

Compare this with the bounds we already have. Markov's bound can't be applied directly as $X - \mu$ can have negative values. Because the distribution of $X - \mu$ is symmetric about 0, Chebychev's bound becomes

$$
P(X - \mu \ge c ) \le \frac{\sigma^2}{2c^2}
$$

When $c$ is large, the optimized Chernoff bound is quite a bit sharper than Chebychev's. In the case $\sigma = 2$, the graph below shows the exact value of $P(X - \mu \ge c)$ as a function of $c$, along with the Chernoff and Chebychev bounds.

![Bounds on P(X - μ ≥ c) when X is normal (μ, 2²)](/source-figures/d140-ch19-s04-fig2.png)

### Chernoff Bound on the Left Tail
By an analogous argument we can derive a Chernoff bound on the left tail of a distribution. For a fixed $t > 0$, the function $g(x) = e^{-tx}$ is decreasing and non-negative. So for $t > 0$ and any fixed $c$,

$$
P(X \le c) = P(e^{-tX} \ge e^{-tc}) \le \frac{E(e^{-tX})}{e^{-tc}} = \frac{M_X(-t)}{e^{-tc}}
$$

and therefore

$$
P(X \le c) \le \min_{t > 0} \frac{M_X(-t)}{e^{-tc}}
$$

### Sums of Independent Random Variables
The Chernoff bound is often applied to sums of independent random variables. Let $X_1, X_2, \ldots, X_n$ be independent and let $S_n = X_1 + X_2 + \ldots + X_n$. Fix any number $c$. For every $t > 0$,

$$
P(S_n \ge c) \le \frac{M_{S_n}(t)}{e^{tc}} = \frac{\prod_{i=1}^n M_{X_i}(t)}{e^{tc}}
$$

This result is useful for finding bounds on binomial tails because the moment generating function of a Bernoulli random variable has a straightforward form. It is also used for bounding tails of sums of independent indicators with possibly different success probabilities. We will leave all this for a subsequent course.

*Source: Adhikari & Pitman, Data 140 Textbook, §19.4 Chernoff Bound, rev 251e102.*

## 19.5 Exercises

> [!quiz] Exercise 1
> Let $X_i$, $i = 1,2$ be independent random variables such that $X_i$ has the exponential $(\lambda_i)$ distribution. Suppose $\lambda_1 \ne \lambda_2$.
>
> (a) Use the convolution formula to find the density of the sum $S = X_1 + X_2$.
>
> (b) Show by algebra that the expression you got for the density in Part (a) is non-negative for all positive $\lambda_1 \ne \lambda_2$.
>
> (c) For $i=1, 2$, let $f_i$ denote the exponential density of $X_i$. Show that the density you got in part (a) is equal to $c_1f_1 + c_2f_2$ for two constants $c_1$ and $c_2$ such that $c_1+c_2 = 1$. Are $c_1$ and $c_2$ both positive?

> [!quiz] Exercise 2
> A coin lands heads with probability $p$. Let $X$ be the number of tosses till the first head appears and let $Y$ be the number of tails before the first head.
>
> (a) Find the moment generating function of $X$.
>
> (b) Use the answer to (a) to find $E(X)$. Note that by now you have found $E(X)$ in several ways: by the tail sum formula, by conditioning on the first toss, by the pgf, and now by the mgf.
>
> (c) Use the answer to (a) to find the moment generating function of $Y$.

> [!quiz] Exercise 3
> Recognizing distributions saves a lot of work. See if you can do the following without explicit integration or differentation.
>
> (a) $W$ is a normal $(0, \sigma^2)$ random variable. For $n = 0, 1, 2, 3$, and $4$, find $E(W^n)$.
>
> (b) $X$ and $Y$ are i.i.d. with moment generating function $M(t) = e^{t + t^2}$, $-\infty < t < \infty$. What is the distribution of $(X-Y)^2$?

> [!quiz] Exercise 4
> **Markov and Chebyshev Bounds on the Poisson-Binomial Upper Tail**
>
> For $j \ge 1$ let $I_j$ be independent indicators such that $P(I_j = 1) = p_j$. Let $X = I_1 + I_2 + \ldots + I_n$. Then $X$ is the number of successes in $n$ independent trials that are not necessarily identically distributed.
>
> We say that $X$ has the Poisson-binomial distribution with parameters $p_1, p_2, \ldots, p_n$. As you saw in lab, the binomial is the special case when all the $p_j$'s are equal.
>
> These distributions arise in statistical learning theory, the theory of randomized algorithms, and other areas.
>
> Let $E(X) = \mu$. For $c > 0$, you are going to find an upper bound on $P(X \ge (1+c)\mu)$. That's the chance that $X$ exceeds its mean by some percent.
>
> In the special case of the binomial, $\mu = np$ and so $P(X \ge (1+c)\mu)$ can be rewritten as $P(\frac{X}{n} - p \ge cp)$. That's the chance that the sample proportion exceeds $p$ by some percent.
>
> (a) Find $\mu = E(X)$ and $\sigma^2 = Var(X)$ in terms of $p_1, p_2, \ldots, p_n$.
>
> (b) Find Markov's bound on $P(X \ge (1+c)\mu)$.
>
> (c) Find Chebyshev's bound on $P(X \ge (1+c)\mu)$ in terms of $\mu$ and $\sigma$.
>
> (d) If all the $p_j$'s are equal to $p$, what is the value of the bound in (c)?

> [!quiz] Exercise 5
> **Chernoff Bound on Poisson-Binomial Upper Tail**
>
> This exercise continues the previous one and uses the same notation.
>
> (a) Show that the mgf of $I_j$ is given by $M_{I_j}(t) = 1 + p_j(e^t - 1)$ for all $t$.
>
> (b) Use (a) to derive an expression for $M_X(t)$, the mgf of $X$ evaluated at $t$.
>
> (c) An useful exponential bound is that $e^x \ge 1 + x$ for all $x$. You don't have to show it but please look at the [graphs](http://prob140.org/resources/exponential_approximations/). Use the fact to show that $M_X(t) \le \exp\big(\mu(e^t -1)\big)$ for all $t$. Notice that the right hand side is the mgf of a Poisson random variable that has the same mean as $X$.
>
> (d) Use Chernoff's method and the bound in (c) to show that
>
> $$
> P\big(X \ge (1+c)\mu\big)
> ~ \le ~
> \Big( \frac{\exp(c)}{ (1+c)^{1+c}} \Big)^\mu
> $$
>
> Remember that $\mu = np$ when all the $p_j$'s are equal. If $g(c) = \exp(c)/(1+c)^{1+c}$ is small then the bound above will decrease exponentially as $n$ gets large. That is the focus of the next exercise.

> [!quiz] Exercise 6
> **Simplified Chernoff Bounds on Poisson-Binomial Upper Tail**
>
> The bound in the previous exercise is a bit complicated. Often, simpler versions are used because they are good enough even though they are weaker.
>
> (a) It is not hard to show that $\log(1+c) \ge \frac{2c}{2+c}$ for $c > 0$. You don't have to show it but please look at the [graphs](http://prob140.org/resources/exponential_approximations/).
> Use the fact to show that $c - (1+c)\log(1+c) \le -\frac{c^2}{2+c}$ for $c > 0$.
>
> (b) Show that if $X$ has a Poisson-binomial distribution with mean $\mu$ then
>
> $$
> P\big( X \ge (1+c)\mu\big) ~ \le ~ \exp\big(-\frac{c^2}{2+c}\mu\big), ~~~~ c > 0
> $$
>
> (c) A simpler but weaker version of the bound in (b) is also often used. Show that
>
> $$
> P\big( X \ge (1+c)\mu\big) ~ \le ~ \exp\big(-\frac{c^2}{3}\mu\big), ~~~~ c \in (0, 1)
> $$

> [!quiz] Exercise 7
> Let $N$ be a non-negative integer valued random variable, and let $X, X_1, X_2, \ldots $ be i.i.d. and independent of $N$. As before, define the *random sum* $S$ by
>
> $$
> \begin{align*}
> S ~~&=~~0~~ \text{if}~N=0 \\
> &=~~ X_1 + X_2 + \cdots + X_n ~~ \text{if}~N = n > 0
> \end{align*}
> $$
>
> (a) Let $M$ be our usual notation for moment generating functions.
> By conditioning on $N$, show that
>
> $$
> M_S(t) ~~=~~ M_N\big(\log M_X(t) \big)
> $$
>
> You can assume that all the quantities above are well defined.
>
> (b) Let $N$ have the geometric $(p)$ distribution on $\{1, 2, 3, \ldots \}$. Find the mgf of $N$. This doesn't use Part (a).
>
> (c) Let $X_1, X_2, \ldots $ be i.i.d. exponential $(\lambda)$ variables and let $N$ be geometric as in Part (b). Use the results of Parts (a) and (b) to identify the distribution of $S$.

> [!quiz] Exercise 8
> Let $U_1, U_2, \ldots $ be i.i.d. uniform on $(0, 1)$. For $n \ge 1$, let $S_n = \sum_{i=1}^n U_i$.
>
> Let $f_{S_n}$ be the density of $S_n$. The formula for $f_{S_n}$ is piecewise polynomial on the possible values $(0, n)$. In this problem we will just focus on the density on the interval $(0, 1)$ and discover a nice consequence.
>
> (a) For $0 < x < 1$, find $f_{S_2}(x)$.
>
> (b) Use Part (a) and the convolution formula to find $f_{S_3}(x)$ for $0 < x < 1$.
>
> (c) Guess a formula for $f_{S_n}(x)$ for $0 < x < 1$ and prove it by induction.
>
> (d) Use Part (c) to find $P(S_n < 1)$.
>
> (e) Let $N = \min\{n: S_n > 1\}$. Use Part (d) to find $E(N)$.

*Source: Adhikari & Pitman, Data 140 Textbook, §19.5 Exercises, rev 251e102.*
