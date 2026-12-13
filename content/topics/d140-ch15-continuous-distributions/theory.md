# Chapter 15: Continuous Distributions

## Continuous Distributions

The normal curve, used by us as an approximation to discrete distributions, can be thought of as a distribution in its own right provided we allow the possible values to be the entire real line. In this chapter we will develop methods for working with random variables whose possible values are an interval of numbers.

The interval of possible values might be bounded or unbounded, but even a bounded interval has uncountably many numbers in it. So we will use calculus to find probabilities and expectations. You will see that almost all the results we developed for discrete distributions have continuous analogs.

It is worth noting that not all distributions fall neatly into one of the two categories "discrete" and "continuous". Some are a bit of both. We will see examples of such distributions later in the course. For now, we will focus on the continuous case.

*Source: Adhikari & Pitman, Data 140 Textbook, Continuous Distributions, rev 251e102.*

## 15.1 Density and CDF

[🎥 Introduction to Density](https://www.youtube.com/watch?v=YU3ShHl3wE8)

Let $f$ be a non-negative function on the real number line and suppose

$$
\int_{-\infty}^\infty f(x)dx ~ = 1
$$

Then $f$ is called a *probability density function* or just *density* for short.

In the next section we will discuss the reason behind the name. For now, imagine the graph of $f$ as a kind of continuous probability histogram. We will soon make that precise, but notice that by definition the total area under a density curve has to be 1.

> [!quiz] Quick Check
> Consider the function $f(x) = \frac{1}{2}x$ for $0 < x < 2$ and $f(x) = 0$ elsewhere. Explain why $f$ is a probability density. [It is quicker to use geometry than calculus.]
>
> > [!answer]- Answer
> > Non-negative, total area under the graph is 1

As an example, the function $f$ defined by

$$
f(x) =
\begin{cases}
0 ~~~~~~~~~~~~~~~~~~ \text{if } x \le 0 \\
6x(1-x) ~~~~~ \text{if } 0 < x < 1 \\
0 ~~~~~~~~~~~~~~~~~~ \text{if } x \ge 1 \\
\end{cases}
$$

is a density. It is easy to check by calculus that it integrates to 1.

**Note:** The calculus used in this text is very straightforward. You should be able to do it easily by hand. Later in this chapter we will give you some Python tools for calculus. We will also show how understanding probability can help us do calculus quickly.

Here is a graph of the function $f$. The density puts all the probability on the unit interval.

![Density f(x) = 6x(1 − x) on (0, 1) and zero outside that interval](/source-figures/d140-ch15-s01-fig1.png)

### Density is Not the Same as Probability
In the example above, $f(0.5) = 6/4 = 1.5 > 1$. Indeed, there are many values of $x$ for which $f(x) > 1$. So the values of $f$ are clearly not probabilities.

Then what are they? We'll study that in the next section. In this section we will see that we can work with densities just as we did with the normal curve.

First, a labor-saving device: If $f$ is positive only on a subinterval of the line, then usually we will just write its definition on the interval where it is positive. It will be assumed to be 0 elsewhere.

$$
f(x) ~ = ~ 6x(1-x), ~~~ 0 < x < 1
$$

And we will draw the graph of $f$ only over the region where it is positive:

![The positive part of the density f(x) = 6x(1 − x)](/source-figures/d140-ch15-s01-fig2.png)

### Areas are Probabilities
A random variable $X$ is said to *have density $f$* if for every pair $a < b$,

$$
P(a < X \le b) ~ = ~ \int_a^b f(x)dx
$$

This integral is the area between $a$ and $b$ under the density curve. The graph below shows the area corresponding to $P(0.6 < X \le 0.8)$ for a random variable $X$ that has the density in our example.

![Gold Area = P(0.6 < X ≤ 0.8)](/source-figures/d140-ch15-s01-fig3.png)

The area is

$$
P(0.6 < X \le 0.8) ~ = ~ \int_{0.6}^{0.8} 6x(1-x)dx ~ = ~ 0.248
$$

> [!quiz] Quick Check
> Let $X$ have density $f$ given by $f(x) = \frac{1}{2}x$ for $0 < x < 2$ and $f(x) = 0$ elsewhere. Find $P(X > 1)$.
>
> > [!answer]- Answer
> > $0.75$

[🎥 CDF](https://www.youtube.com/watch?v=heahvMpBU_E)

### Cumulative Distribution Function (CDF)
The cdf of $X$ is the function $F$ defined by

$$
F(x) ~ = ~ P(X \le x) ~ = ~ \int_{-\infty}^x f(s)ds
$$

You are already familiar with the definition $F(x) = P(X \le x)$. What's new is that we can compute the probability by integrating the density function.

In our example, the only possible values of the random variable $X$ are between 0 and 1, so $F(x) = 0$ for $x \le 0$ and $F(x) = 1$ for $x \ge 1$.
For $x$ between 0 and 1,

$$
F(x) ~ = ~ \int_0^x 6s(1-s)ds ~ = ~ 3x^2 - 2x^3
$$

![CDF of X: F(x) = P(X ≤ x)](/source-figures/d140-ch15-s01-fig4.png)

In terms of the graph of the density, $F(x)$ is all the area to the left of $x$ under the density curve. The graph below shows the area corresponding to $F(0.8)$.

![Gold Area = P(X ≤ 0.8) = F(0.8)](/source-figures/d140-ch15-s01-fig5.png)

$$
P(X \le 0.8) ~ = ~  F(0.8) ~ = ~ 3\cdot0.8^2 - 2\cdot0.8^3 ~ = ~ 0.896
$$

As before, the cdf can be used to find probabilities of intervals. For every pair $a < b$,

$$
P(a < X \le b) ~ = ~ F(b) - F(a)
$$

![Gold Area = P(0.6 < X ≤ 0.8) = F(0.8) - F(0.6)](/source-figures/d140-ch15-s01-fig6.png)

$$
\begin{align*}
F(0.6) ~ &= ~ 3\cdot0.6^2 - 2\cdot0.6^3 ~ = ~ 0.648 \\
F(0.8) - F(0.6) ~ &= ~ 0.896 - 0.648 ~ = ~ 0.248
\end{align*}
$$

That's the same as the answer we got earlier in the section by integrating the density between 0.6 and 0.8.

By the Fundamental Theorem of Calculus, the density and cdf can be derived from each other:

$$
F(x) = \int_{-\infty}^x f(s)ds ~~~~~~~~~~~~~~~~~~ f(x) = \frac{d}{dx}F(x)
$$

You can use whichever of the two functions is more convenient in a particular application.

Also keep in mind that every cdf $F$ satisfies some basic properties:

- $F(x) \to 0$ as $x \to -\infty$
- $F$ is non-decreasing
- $F(x) \to 1$ as $x \to \infty$

*Source: Adhikari & Pitman, Data 140 Textbook, §15.1 Density and CDF, rev 251e102.*

## 15.2 The Meaning of Density

When we work with a discrete random variable $X$, a natural component of our calculations is the chance that $X$ has a particular value $k$. That's the probability we denote by $P(X = k)$.

What is the analog of $P(X = k)$ when $X$ has a density? If your answer is $P(X = x)$ for any number $x$, prepare to be disconcerted by the next paragraph.

#### If $X$ Has a Density, Each Individual Value Has Probability 0
If $X$ has a density, then probabilities are defined as areas under the density curve. The area of a line is zero. So if $X$ has a density, then for every $x$,

$$
P(X = x) ~ = ~ 0
$$

"But $X$ has to be *some* value!" is a natural reaction to this. Take a moment now to reflect on the wonders of adding uncountably many zeros. On the real line, each point has length zero but intervals have positive length. On the plane, each line has area zero but rectangles have positive area. Calculus is powerful.

The fact that the chance of any single value is 0 actually reduces some bookkeeping. When we are calculating probabilities involving random variables that have densities, we don't have to worry about whether we should or should not include endpoints of intervals. The chance of each endpoint is 0, so for example,

$$
F(x) ~ = ~ P(X \le x) ~ = ~ P(X < x) ~~~ \text{for all } x
$$

Being able to drop the equal sign like this is a major departure from calculations involving discrete random variables; $P(X = k)$ has disappeared. But it does have an analog if we think in terms of infinitesimals.

[🎥 Meaning of Density](https://www.youtube.com/watch?v=7A7MqighkTA)

### An Infinitesimal Calculation
In the theory of Riemann integration, the area under a curve is calculated by discrete approximation. The interval on the horizontal axis is divided into tiny little segments. Each segment becomes the base of a very narrow rectangle with a height determined by the curve. The total area of all these rectangular slivers is an approximation to the integral. As you make the slivers narrower, the sum approaches the area under the curve.

Let's examine this in the case of the density we used as our example in the previous section:

$$
f(x) ~ = ~ 6x(1-x), ~~~ 0 < x < 1
$$

Here is one of those narrow slivers.

![Gold Area = P(X ∈ dx) ≈ f(x)dx](/source-figures/d140-ch15-s02-fig1.png)

We will now set up some notation that will be used repeatedly in the course.

- $x$ is a point on the horizontal axis
- $dx$ stands for two things (this considerably simplifies writing):
    - a tiny interval around $x$
    - the length of the tiny interval

Now $\{X \in dx \}$ is notation for "$X$ is in a tiny interval of length $dx$ around the point $x$". Don't worry about exactly what "around" means. It won't matter as we'll be taking limits as $dx$ goes to 0.

In this notation, the area of the gold sliver is essentially that of a rectangle with height $f(x)$ and width $dx$. We write

$$
P(X \in dx) ~ \sim ~ f(x)dx
$$

where as usual $\sim$ means that the ratio of the two sides goes to 1 as $dx$ goes to 0.

We have seen that $f(x)$ is not a probability. But for a tiny $dx$, the product $f(x)dx$ is essentially the probability that "$X$ is just around $x$".

This gives us an important analogy. When $X$ is discrete, then

$$
P(a \le X \le b) ~ = ~ \sum_{k=a}^b P(X = k)
$$

When $X$ has density $f$, then

$$
P(a \le X \le b) ~ = ~ \int_a^b f(x)dx
$$

The calculus notation is clever as well as powerful. It involves two analogies:

- $f(x)dx$ is the chance the chance that $X$ is just around $x$
- the integral is a continuous version of the sum

> [!quiz] Quick Check
> A random variable $X$ has density $f$ that is positive on the entire real number line. True or false:
>
> (a) For all $x$, $P(X=x) = f(x)$.
>
> (b) For all $x$, $0 \le f(x) \le 1$.
>
> (c) For all $x$, $P(X = x) = 0$.
>
> (d) For all $x$, $P(X \in dx) \sim f(x)dx$.
>
> > [!answer]- Answer
> > False, False, True, True

> [!quiz] Quick Check
> A random variable $X$ has density $f$. Arrange the following from largest to smallest. If two entries are the same, put an $=$ sign between them; it doesn't matter in which order you write them.
>
> $P(a \le X < b)$, $P(a < X < b)$, $P(a \le X \le b)$
>
> > [!answer]- Answer
> > All three are equal

### Probability Density
We can rewrite $P(X \in dx) \sim f(x)dx$ as

$$
f(x) ~ \sim ~ \frac{P(X \in dx)}{dx}
$$

**The function $f$ represents probability per unit length**. That is why $f$ is called a *probability density function*.

Let's take another look at the graph of $f$.

![Graph of the density f(x) on the unit interval](/source-figures/d140-ch15-s02-fig2.png)

If you simulate multiple independent copies of a random variable that has this density (exactly how to do that will be the subject of the next lab), then for example the simulated values will be more crowded around 0.5 than around 0.2.

The function `simulate_f` takes the number of copies as its argument and displays a histogram of the simulated values overlaid with the graph of $f$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\nrng = np.random.default_rng(140)\nsim_x = rng.beta(2, 2, size=10000)\nx = np.linspace(0, 1, 101)\nplt.hist(sim_x, bins=np.linspace(0,1,21), density=True, alpha=0.6)\nplt.plot(x, 6*x*(1-x))\n_ = plt.title(\"$f$ and Empirical Distribution of 10000 Simulated Values\")", "output": "", "figure": "/source-figures/d140-ch15-s02-cell1.png", "page": "d140-ch15-continuous-distributions/15.2"}
```

The distribution of 10,000 simulated values follows $f$ pretty closely.

Compare the vertical scale of the histogram above with the vertical scale of the graph of $f$ that we drew earlier. You can see that they are the same apart from a conversion of proportions to percents.

Now you have a better understanding of why all histograms in Data 8 are drawn *to the density scale*, with heights calculated as

$$
\text{height of bar} ~ = ~ \frac{\text{percent in bin}}{\text{width of bin}}
$$

so that the units of height are "percent per unit on the horizontal axis".

Not only does this way of drawing histograms allow you to account for bins of different widths, as discussed in Data 8, it also leads directly to probability densities of random variables. You can think of the density curve as what the empirical histogram of the simulated values would look like if you had infinitely many simulations and infinitely narrow bins.

*Source: Adhikari & Pitman, Data 140 Textbook, §15.2 The Meaning of Density, rev 251e102.*

## 15.3 Expectation

[🎥 Definition of Expectation](https://www.youtube.com/watch?v=gJkb-5YXly4)

Let $X$ have density $f$. Let $g$ be a real valued function on the real line, and suppose you want to find $E(g(X))$. Then you can follow a procedure analogous to the non-linear function rule we developed for finding expectations of functions of discrete random variables.

- Write a generic value of $X$: that's $x$.
- Apply the function $g$ to get $g(x)$.
- Weight $g(x)$ by the chance that $X$ is *just around $x$*, resulting in the product $g(x) \cdot f(x)dx$.
- "Sum" over all $x$, that is, integrate.

The expectation is

$$
E(g(X)) ~ = ~ \int_{-\infty}^{\infty} g(x)\cdot f(x)dx
$$

**Technical Note:** We must be careful here as $g$ is an arbitrary function and the integral above need not exist. If $g$ is non-negative, then the integral is either finite or diverges to $+\infty$, but it doesn't oscillate. So if $g$ is non-negative, define

$$
E(g(X)) ~ = ~ \int_{-\infty}^{\infty} g(x)\cdot f(x)dx ~~~
\text{provided the integral is finite.}
$$

For a general $g$, first check whether $E(\lvert g(X) \rvert )$ is finite, that is, whether

$$
\int_{-\infty}^{\infty} \lvert g(x) \rvert \cdot f(x)dx ~ < ~ \infty
$$

If it is finite then there is a theorem that says $\int_{-\infty}^{\infty} g(x)\cdot f(x)dx$ exists, so it makes sense to define

$$
E(g(X)) ~ = ~ \int_{-\infty}^{\infty} g(x)\cdot f(x)dx
$$

**Non-technical Note:** In almost all of our examples, we will not be faced with questions about the existence of integrals. For example, if the set of possible values of $g(X)$ is bounded, then its expectation exists. But we will see a few examples of random variables that don't have expectations. Such random variables have "heavy tails" and are important in many applications.

All the properties of means, variances, and covariances that we proved for discrete variables are still true. The proofs need to be rewritten for random variables with densities, but we won't take the time to do that. Just use the properties as you did before. The Central Limit Theorem holds as well.

> [!quiz] Quick Check
> $X$ is a non-negative random variable that has density $f(x) = \frac{1}{120}x^5e^{-x}$ for $x \ge 0$. Write a math expression for $E(\sqrt{X})$. You don't have to simplify it. [You can assume that $f$ is a density and that $E(\sqrt{X})$ is finite. We'll check these facts later in the course.]
>
> > [!answer]- Answer
> > $E(\sqrt{X}) = \int_0^\infty x^{1/2} \cdot \frac{1}{120}x^5e^{-x} dx$

### Uniform $(0, 1)$
The random variable $U$ is *uniform on the unit interval* if its density is flat over that interval and zero everywhere else:

$$
f_U(u) =
\begin{cases}
1 ~~~~~~ \text{if } 0 < u < 1 \\
0 ~~~~~~ \text{otherwise}
\end{cases}
$$

![Uniform density on the unit interval](/source-figures/d140-ch15-s03-fig1.png)

The area under $f_U$ over an interval is a rectangle. So it follows easily that the probability of an interval is its length relative to the total length of the unit interval, which is 1. For example, for every pair $u_1$ and $u_2$ with $u_1 < u_2$,

$$
P(u_1 < U < u_2) ~ = ~ u_2 - u_1
$$

Equivalently, the cdf of $U$ is

$$
F_U(u) =
\begin{cases}
0 ~~~ \text{if } u \le 0 \\
u ~~~ \text{if } 0 < u < 1 \\
1 ~~~ \text{if } u \ge 1
\end{cases}
$$

![CDF of U](/source-figures/d140-ch15-s03-fig2.png)

The expectation $E(U)$ doesn't require an integral either. It's the balance point of the density "curve", which is 1/2. But if you insist, you can integrate:

$$
E(U) ~ = ~ \int_0^1 u\cdot 1du ~ = ~ \frac{1}{2}
$$

For the variance, you do have to integrate. By the formula for expectation given at the start of this section,

$$
E(U^2) ~ = ~ \int_0^1 u^2\cdot 1du ~ = ~ \frac{1}{3}
\ \ \ \ \ \ \ \ \ \ \ \ \ \ \
Var(U) ~ = ~ \frac{1}{3} - \big(\frac{1}{2}\big)^2 ~ = ~ \frac{1}{12}
$$

### Uniform $(a, b)$
Fix $a < b$. The uniform distribution on $(a, b)$ is flat over the interval $(a, b)$ and 0 elsewhere. Since its graph is a rectangle and the total area must be 1, the height of the rectangle is $\frac{1}{b-a}$.

So if $X$ has the uniform $(a, b)$ distribution, then the density of $X$ is

$$
f_X(x) ~ = ~ \frac{1}{b-a}, ~~~~ a < x < b
$$

and 0 elsewhere. Probabilities are still relative lengths, so the cdf of $X$ is

$$
F_X(x) ~ = ~ \frac{x - a}{b - a}, ~~~~ a < x < b
$$

The expectation and variance of $X$ can be derived with little calculation once you notice that $X$ can be created by starting with a uniform $(0, 1)$ random variabe $U$.

- **Step 1:** $U$ is uniform on $(0, 1)$
- **Step 2:** $(b-a)U$ is uniform on $(0, (b-a))$
- **Step 3:** $X = a + (b-a)U$ is uniform on $(a, b)$.

Now $X$ is a linear transformation of $U$, so

$$
E(X) ~ = ~ a + (b-a)E(U) ~ = ~ a + \frac{b-a}{2} ~ = ~ \frac{a+b}{2}
$$

which is the midpoint of $(a, b)$. Also,

$$
Var(X) ~ = ~ \frac{(b-a)^2}{12}
$$

> [!quiz] Quick Check
> (a) Let $U$ be uniform on $(0, 1)$. Find $c_0$ and $c_1$ such that $Y = c_0 + c_1U$ is uniform on $(15, 20)$.
>
> (b) Let $X$ be uniform on $(-2, 2)$. Find $c_0$ and $c_1$ such that $V = c_0 + c_1X$ is uniform on $(0, 1)$.
>
> > [!answer]- Answer
> > (a) $c_0 = 15$, $c_1 = 5$
> >
> > (b) $c_0 = 0.5$, $c_1 = 0.25$

### Example: Random Discs
A screen saver chooses a random radius uniformly in the interval $(0, 2)$ centimeters and draws a disc with that radius. Then it chooses another radius in the same way, independently of the first, and draws another disc. And so on.

**Question 1.** Let $S$ be the area of the first disc. Find $E(S)$.

**Answer.** Let $R$ be the radius of the first disc. Then $S = \pi R^2$. So

$$
E(S) ~ = ~ \pi E(R^2) ~ = ~ \pi\big(Var(R) + (E(R))^2\big) ~ = ~
\pi\big( \frac{4}{12} + 1^2\big) ~ = ~ 4.19 ~ cm^2
$$

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\ndef plot_normal(interval, mean=0, sd=1, *, left=None, right=None):\n    x = np.linspace(*interval, 501)\n    density = stats.norm.pdf(x, loc=mean, scale=sd)\n    plt.plot(x, density)\n    if left is not None or right is not None:\n        selected = (x >= (-np.inf if left is None else left)) & (x <= (np.inf if right is None else right))\n        plt.fill_between(x, density, where=selected, alpha=0.35)\n    plt.ylabel(\"Density\")\n\nnp.pi * (4/12 + 1)", "output": "4.1887902047863905", "figure": null, "page": "d140-ch15-continuous-distributions/15.3"}
```

**Question 2.** Let $\bar{R}$ be the average radius of the first 100 discs. Find a number $c$ so that $P(\lvert \bar{R} - 1 \rvert < c) \approx 99\%$.

**Answer.** Let $R_1, R_2, \ldots , R_{100}$ be the first 100 radii. These are i.i.d. random variables, each with mean 1 and variance $4/12$. So $E(\bar{R}) = 1$ and

$$
SD(\bar{R}) = \frac{\sqrt{4/12}}{\sqrt{100}} ~ = ~ 0.0577 ~ \text{cm}
$$

```py-cell
{"n": 2, "code": "sd_rbar = ((4/12)**0.5)/(100**0.5)\nsd_rbar", "output": "0.057735026918962574", "figure": null, "page": "d140-ch15-continuous-distributions/15.3"}
```

By the Central Limit Theorem, the distribution of $\bar{R}$ is approximately normal.

```py-cell
{"n": 3, "code": "plot_normal((0.8, 1.2), 1, sd_rbar)\nplt.xlabel(\"Radius in Centimeters\")\n_ = plt.title(\"Approximate Distribution of Sample Mean Radius\")", "output": "", "figure": "/source-figures/d140-ch15-s03-cell3.png", "page": "d140-ch15-continuous-distributions/15.3"}
```

We are looking for $c$ such that there is about 99% chance that $\bar{R}$ is in the interval $(1-c, 1+c)$. Therefore $1 + c$ is the 99.5th (not 99th) percent point of the curve above, from which you can find $c$.

```py-cell
{"n": 4, "code": "z = stats.norm.ppf(0.995)\nz", "output": "2.5758293035489004", "figure": null, "page": "d140-ch15-continuous-distributions/15.3"}
```

```py-cell
{"n": 5, "code": "c = z*sd_rbar\nc", "output": "0.14871557417904838", "figure": null, "page": "d140-ch15-continuous-distributions/15.3"}
```

We can now get the endpoints of the interval. The graph below shows the corresponding area of 99%.

```py-cell
{"n": 6, "code": "1-c, 1+c", "output": "(np.float64(0.8512844258209517), np.float64(1.1487155741790485))", "figure": null, "page": "d140-ch15-continuous-distributions/15.3"}
```

```py-cell
{"n": 7, "code": "plot_normal((0.8, 1.2), 1, sd_rbar, left=1-c, right=1+c)\nplt.xticks([1-c, 1, 1+c])\nplt.xlabel(\"Radius in Centimeters\")\n_ = plt.title(\"Gold Area is Approximately 99%\")", "output": "", "figure": "/source-figures/d140-ch15-s03-cell7.png", "page": "d140-ch15-continuous-distributions/15.3"}
```

> [!quiz] Quick Check
> Let $X_1, X_2, \ldots, X_{100}$ be i.i.d. uniform on $(0, 1)$, and let $A_n = \frac{1}{n}\sum_{i=1}^n X_i$. Find or approximate the distribution of $A_n$. If it's a famous one, provide its name and parameters.
>
> > [!answer]- Answer
> > Roughly normal, mean $1/2$, variance $1/1200$

*Source: Adhikari & Pitman, Data 140 Textbook, §15.3 Expectation, rev 251e102.*

## 15.4 Exponential Distribution

A random variable $T$ has the *exponential distribution with parameter $\lambda$* if the density of $T$ is given by

$$
f_T(t) ~ = \lambda e^{-\lambda t}, ~~~ t \ge 0
$$

The graph below shows the density $f_T$ for $\lambda = 5$.

![Density of T](/source-figures/d140-ch15-s04-fig1.png)

[🎥 Exponential Distribution](https://www.youtube.com/watch?v=D8DAKgt-NUk)

### CDF and Survival Function
The exponential distribution is often used as a model for random lifetimes, in settings that we will study in greater detail below. For now, just think of $T$ as the lifetime of an object like a lightbulb, and note that the cdf at time $t$ can be thought of as the chance that the object dies before time $t$:

$$
P(T \le t) ~ = ~ F_T(t) ~ = ~ 1 - e^{-\lambda t}
$$

The complementary event is that the object survives past time $t$, and therefore its probability defines the *survival function* $S_T$:

$$
S_T(t) ~ = ~ P(T > t) ~ = ~ 1 - F_T(t) ~ = ~ e^{-\lambda t}
$$

> [!quiz] Quick Check
> Let $X$ have the exponential distribution with rate $1/10$. Find $P(X > 10)$.
>
> > [!answer]- Answer
> > $e^{-1}$

> [!quiz] Quick Check
> Let $T$ have the exponential $(\lambda)$ distribution, and $t > 0$. Which of the following is the density of $T$ at the point $t$? Which is the survival function of $T$ at the point $t$?
>
> $e^{-\lambda t}$, $1 - e^{-\lambda t}$, $\lambda e^{-\lambda t}$
>
> > [!answer]- Answer
> > Density at $t$ is $\lambda e^{-\lambda t}$, survival function at $t$ is $e^{-\lambda t}$

### Mean and SD
To find $E(T)$, you have two options:

$$
E(T) ~ = ~ \int_0^{\infty} t\lambda e^{-\lambda t} dt ~ = ~ \frac{1}{\lambda}
$$

either by integration by parts or by recognizing the indefinite integral of $\lambda te^{-\lambda t}$ . Since $T$ is a non-negative variable, an easier way is to use the *tail integral*, analogous to the tail sum formula for the expectation of a non-negative integer valued random variable.

$$
E(T) ~ = ~ \int_0^\infty S(t)dt ~ = ~ \int_0^\infty e^{-\lambda t}dt ~ = ~ \frac{1}{\lambda}
$$

To find $E(T^2)$, you can use integration by parts, or you can accept for now that $E(T^2) = 2/\lambda^2$ and therefore

$$
Var(T) ~ = ~ \frac{1}{\lambda^2} ~~~~ \text{and } ~~~~ SD(T) = \frac{1}{\lambda}
$$

Later in the course we will see how to find $E(T^2)$ without integration.

The graph below shows the density $f_T$ with the labeled points on the horizontal axis corresponding to standard units of -1, 0, 1, 2, and 3. The random variable $T$ can't be negative, and the density doesn't go further than 1 SD below the mean. The spread comes from the long right hand tail.

![Exponential (λ) Density of T](/source-figures/d140-ch15-s04-fig2.png)

> [!quiz] Quick Check
> Let $X$ have the exponential distribution with rate $1/10$. Which of the following is $E(X)$? Which is $SD(X)$?
>
> $100$, $10$, $0.1$ $0.01$
>
> > [!answer]- Answer
> > $E(X) = 10$, $Var(X) = 100$, $SD(X) = 10$

### Median
Here are graphs of the cdf and the survival function.

![CDF and Survival Function of T](/source-figures/d140-ch15-s04-fig3.png)

Notice that the two curves intersect at the vertical level 0.5. If $t_{0.5}$ is the value of $t$ at which the curves intersect, then

$$
S_T(t_{0.5}) = 1 - F_T(t_{0.5}) ~~~~ \text{and} ~~~~ S_T(t_{0.5}) = F_T(t_{0.5})
$$

and therefore

$$
P(T > t_{0.5}) = S_T(t_{0.5}) = 0.5 = F_T(t_{0.5}) = P(T \le t_{0.5})
$$

The point $t_{0.5}$ is called the *median* of the distribution. We can find $t_{0.5}$ in terms of $\lambda$ by using the formula for the survival function.

$$
e^{-\lambda t_{0.5}} = 0.5 ~ \iff ~ -\lambda t_{0.5} = \log(0.5) ~ \iff ~ \lambda t_{0.5} =  \log(2) ~ \iff ~ t_{0.5}  = \log(2)E(T)
$$

Because $\log(2) < 1$, the median lifetime $t_{0.5}$ is less than the mean lifetime $E(T) = 1/\lambda$ as you can see on the graph. This is consistent with an observation you made in Data 8: if a distribution has a right hand tail, the median is less than the mean.

The exponential distribution is often used to model lifetimes of objects like radioactive atoms that undergo *exponential decay*. The *half life* of a radioactive isotope is defined as the time by which half of the atoms of the isotope will have decayed. That is, the half life is the median of the exponential lifetime of the atom. The parameter $\lambda$ is called the *decay rate* of the atom. By the property of the median $t_{0.5}$ derived above, the relation between $\lambda$ and the half life is

$$
\text{half life} = \frac{\log(2)}{\lambda}
$$

> [!quiz] Quick Check
> Let $T$ have the exponential $(\lambda)$ distribution. If the median of the distribution of $T$ is 1000, what is the value of $\lambda$?
>
> > [!answer]- Answer
> > $\log(2)/1000$

[🎥 Memoryless Property](https://www.youtube.com/watch?v=x9ECxtFPrKE)

### Memoryless Property
Let $s$ and $t$ be positive, and let's find the conditional probability that the object survives a further $s$ units of time given that it has already survived $t$.

$$
P(T > t+s \mid T > t) = \frac{P(T > t+s, T > t)}{P(T > t)}
= \frac{P(T > t+s)}{P(T > t)} = \frac{e^{-\lambda(t+s)}}{e^{-\lambda t}}
= e^{-\lambda s} = P(T > s)
$$

Notice that $t$ does not appear in the answer. So for example the chance that the object survives an additional year given that it has been alive for 50 years is the same as the chance that is survives a year when it starts out brand new. It *forgets* that it has already lived 50 years.

This is called the *memoryless property* of the exponential distribution. It can be shown that the exponential and the geometric are the only two distributions that have the memoryless property. As you can see, the graph of the exponential density resembles the geometric probability histogram. It can be thought of as a continuous limit of the geometric, as we will see later.

The memoryless property is an excellent reason *not* to use the exponential distribution to model the lifetimes of people or of anything that ages. For lifetimes of things like lightbulbs or radioactive atoms, the exponential distribution often does fine.

### The Rate
If $\lambda$ is large, then $E(T) = 1/\lambda$ is small. If you think of $T$ as a lifetime then large $\lambda$ implies that an early death is expected. To formalize the notion of $\lambda$ as a rate, let $\Delta_t$ be a tiny increment of time and use the memoryless property:

$$
\begin{align*}
P(T \le t + \Delta_t \mid T > t) ~ &= ~ 1 - e^{-\lambda \Delta_t} \\
&= ~ \lambda \Delta_t + \frac{\lambda^2\Delta_t^2}{2!} + \cdots \\
&\sim ~ \lambda \Delta_t ~~~~~ \text{because } \Delta_t \text{ is small}
\end{align*}
$$

The left hand side is the chance that the object dies immediately after time $t$, given that it was still alive at time $t$. We say that $\lambda$ is the *instantaneous death rate*, because

$$
\lambda ~ \sim ~ \frac{P(T \le t+\Delta_t \mid T > t)}{\Delta_t}
$$

*Source: Adhikari & Pitman, Data 140 Textbook, §15.4 Exponential Distribution, rev 251e102.*

## 15.5 Calculus in SymPy

Working with densities involves calculus which can sometimes be time-consuming. This course gives you two ways of reducing the amount of calculus involved.

- Probabilistic methods can help reduce algebra and calculus. You've seen this with algebra in the discrete case. You'll see it with calculus as we learn more about densities.
- Python has a symbolic math module called `SymPy` that does algebra, calculus, and much other symbolic math. In this section we will show you how to do calculus using `SymPy`.

We will demonstrate the methods in the context of an example. Suppose $X$ has density given by

$$
f(x) =
\begin{cases}
105x^2(1-x)^4 ~~~ \text{if } 0 \le x \le 1 \\
0 ~~~~~~~~~ \text{otherwise}
\end{cases}
$$

As you can see from its graph below, $f$ could be used to model the distribution of a random proportion that you think is likely to be somewhere between 0.2 and 0.4.

![Density f(x) = 105x²(1 − x)⁴ on the unit interval](/source-figures/d140-ch15-s05-fig1.png)

The density $f$ is a polynomial on the unit interval, and in principle the algebra and calculus involved in integrating it are straightforward. But they are tedious. So let's get `SymPy` to do the work.

First, we will import all the functions in `SymPy` and set up some printing methods that make the output look nicer than the retro typewritten pgf output you saw in a previous section. In future sections of this text, you can assume that this importing and initialization will have been done at the start.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\n\nfrom sympy import Integral, Symbol, exp, oo", "output": "", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Next, we have to create tell Python that an object is symbolic. In our example, the variable $x$ is the natural candidate to be a symbol. You can use `Symbol` for this, by using the argument `'x'`. We have assinged the symbol to the name `x`.

```py-cell
{"n": 2, "code": "x = Symbol('x')", "output": "", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Now we will assign the name `density` to the expression that defines $f$. The expression looks just like a numerical calculation, but the output is algebraic!

```py-cell
{"n": 3, "code": "density = 105 * x**2 * (1-x)**4\ndensity", "output": "105*x**2*(1 - x)**4", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

That's the expression for $f(x)$ defined by the equation at the start of the section. Notice that what we naturally think of as $1 - x$ is expressed as $-x + 1$. That's because `SymPy` is writing the polynomial leading with the term of highest degree.

Let's not simply accept that this function is a density. Let's check that it is a density by integrating it from 0 to 1. To display this, we use the method `Integral` that takes the name of a function and a *tuple* (a sequence in parentheses) consisting of the variable of integration and the lower and upper limits of integration. We have assigned this integral to the name `total_area`.

```py-cell
{"n": 4, "code": "total_area = Integral(density, (x, 0, 1))\ntotal_area", "output": "Integral(105*x**2*(1 - x)**4, (x, 0, 1))", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

The output of displays the integral, which is nice, but what we really want is its numerical value. In `SymPy`, this is achieved by abruptly instructing the method to `doit()`.

```py-cell
{"n": 5, "code": "total_area.doit()", "output": "1", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

This confirms that the function $f$ is a density.

We can use `Integral` to find the chance that $X$ is in any interval. Here is $P(0.2 < X < 0.4)$.

```py-cell
{"n": 6, "code": "prob_02_04 = Integral(density, (x, 0.2, 0.4)).doit()\nprob_02_04", "output": "0.432064000000001", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

For $x$ in the unit interval, the cdf of $X$ is

$$
F(x) ~ = ~ P(X \le x) ~ = ~ \int_0^x f(s)ds ~ = ~ I(s)~ \Big\rvert_0^x ~ = ~ I(x) - I(0)
$$

where $I$ is the indefinite integral of $f$.

To get the indefinite integral, simply ask `SymPy` to integrate the density; there are no limits of integration.

```py-cell
{"n": 7, "code": "indefinite = Integral(density).doit()\nindefinite", "output": "15*x**7 - 70*x**6 + 126*x**5 - 105*x**4 + 35*x**3", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Now $F(x) = I(x) - I(0)$. You can see at a glance that $I(0) = 0$ but here is how `SymPy` would figure that out.

To evaluate $I(0)$, `SymPy` must substitute $x$ with 0 in the expression for $I$. This is achieved by the method `subs` that takes the variable as its first argument and the specified value as the second.

```py-cell
{"n": 8, "code": "I_0 = indefinite.subs(x, 0)\nI_0", "output": "0", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

```py-cell
{"n": 9, "code": "cdf = indefinite - I_0\ncdf", "output": "15*x**7 - 70*x**6 + 126*x**5 - 105*x**4 + 35*x**3", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

To find the value of the cdf at a specified point, say 0.4, we have to substitute $x$ with 0.4 in the formula for the cdf.

```py-cell
{"n": 10, "code": "cdf_at_04 = cdf.subs(x, 0.4)\ncdf_at_04", "output": "0.580096000000001", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Thus $P(X \le 0.4)$ is roughly 58%. Earlier we calulated $P(0.2 < X < 0.4) = 43.2\%$, which we can confirm by using the cdf:

```py-cell
{"n": 11, "code": "cdf_at_02 = cdf.subs(x, 0.2)\ncdf_at_04 - cdf_at_02", "output": "0.432064000000001", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

The expectation $E(X)$ is a definite integral from 0 to 1:

```py-cell
{"n": 12, "code": "expectation = Integral(x*density, (x, 0, 1)).doit()\nexpectation", "output": "3/8", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Notice how simple the answer is. Later in the course, you will see why.

Here is $E(X^2)$, which turns out to be another simple fraction. Clearly, the density $f$ has interesting properties. We will study them later. For now, let's just get the numerical answers.

```py-cell
{"n": 13, "code": "expected_square = Integral((x**2)*density, (x, 0, 1)).doit()\nexpected_square", "output": "1/6", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Now you can find $SD(X)$.

```py-cell
{"n": 14, "code": "sd = (expected_square - expectation**2)**0.5\nsd", "output": "0.161374306091976", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

### SymPy and the Exponential Density
One of the primary distributions in probability theory, the exponential distribution has a positive parameter $\lambda$ known as the "rate", and density given by

$$
f(t) ~ = \lambda e^{-\lambda t}, ~~~ t \ge 0
$$

The density is 0 on the negative numbers. Here is its graph when $\lambda = 3$.

![Exponential Density, Rate λ = 3](/source-figures/d140-ch15-s05-fig2.png)

To check that $f$ is a density, we have to confirm that its integral is 1. We will start by constructing two symbols, `t` and `lamda`. Notice the incorrectly spelled `lamda` instead of `lambda`. That is because `lambda` has another meaning in Python, as some of you might know.

Note the use of `positive=True` to specify that the symbol can take on only positive values.

```py-cell
{"n": 15, "code": "t = Symbol('t', positive=True)\nlamda = Symbol('lamda', positive=True)", "output": "", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Next we construct the expression for the density. Notice the use of `exp` for the exponential function.

```py-cell
{"n": 16, "code": "expon_density = lamda * exp(-lamda * t)\nexpon_density", "output": "lamda*exp(-lamda*t)", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

To see that the function is a density, we can check that its integral from 0 to $\infty$ is 1. The symbol that `SymPy` uses for $\infty$ is `oo`, a double lower case o. It looks very much like $\infty$.

```py-cell
{"n": 17, "code": "Integral(expon_density, (t, 0, oo)).doit()", "output": "1", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Suppose $T$ has the exponential $(\lambda)$ density. Then for $t \ge 0$ the cdf of $T$ is

$$
F_T(t) ~ = ~ P(T \le t) ~ = ~ \int_0^t \lambda e^{-\lambda s}ds
$$

This is a straightforward integral that you can probably do in your head. However, let's get some more practice using `SymPy` to find cdf's.
We will use the same method that we used to find the cdf in the previous example.

$$
\int_0^t \lambda e^{-\lambda s}ds ~ = ~ I(t) - I(0)
$$

where $I$ is the indefinite integral of the density. To get this indefinite integral we will use `Integral` as before, except that this time we must specify `t` as the variable of integration. That is because `SymPy` sees two symbols `t` and `lamda` in the density, and doesn't know which one is the variable unless we tell it.

```py-cell
{"n": 18, "code": "indefinite = Integral(expon_density, t).doit()\nindefinite", "output": "-exp(-lamda*t)", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Now use $F_T(t) = I(t) - I(0)$:

```py-cell
{"n": 19, "code": "I_0 = indefinite.subs(t, 0)\nI_0", "output": "-1", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

```py-cell
{"n": 20, "code": "cdf = indefinite - I_0\ncdf", "output": "1 - exp(-lamda*t)", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Thus the cdf of $T$ is

$$
F_T(t) ~ = ~ 1 - e^{-\lambda t}
$$

The expectation of $T$ is

$$
E(T) ~ = ~ \int_0^\infty t \lambda e^{-\lambda t} dt ~ = ~ \frac{1}{\lambda}
$$

which you can check by integration by parts. But `SymPy` is faster:

```py-cell
{"n": 21, "code": "expectation = Integral(t*expon_density, (t, 0, oo)).doit()\nexpectation", "output": "1/lamda", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

Calculating $E(T^2)$ is just as easy.

```py-cell
{"n": 22, "code": "expected_square = Integral(t**2 * expon_density, (t, 0, oo)).doit()\nexpected_square", "output": "2/lamda**2", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

The variance and SD follow directly.

```py-cell
{"n": 23, "code": "variance = expected_square - (expectation ** 2)\nvariance", "output": "lamda**(-2)", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

```py-cell
{"n": 24, "code": "sd = variance ** 0.5\nsd", "output": "lamda**(-1.0)", "figure": null, "page": "d140-ch15-continuous-distributions/15.5"}
```

That's a pretty funny way of writing $\frac{1}{\lambda}$ but we'll take it. It's a small price to pay for not having to do all the integrals by hand.

*Source: Adhikari & Pitman, Data 140 Textbook, §15.5 Calculus in SymPy, rev 251e102.*

## 15.6 Exercises

> [!quiz] Exercise 1
> Let $X$ have density given by
>
> $$
> f(x) ~ = ~
> \begin{cases}
> c(1 - x^2), ~~ -1 < x < 1 \\
> 0 ~~~~~ \text{otherwise}
> \end{cases}
> $$
>
> Find
>
> (a) $c$
>
> (b) the cdf of $X$
>
> (c) $P(\vert X \vert > 0.5)$
>
> (d) $E(X)$
>
> (e) $SD(X)$

> [!quiz] Exercise 2
> A Zoom call starts at 10:00. Suppose I join the call at a time uniformly distributed over the interval 10:00 to 10:05, and you join the call at an independent time normally distributed with mean 10:03 and SD $0.5$ minutes. What is the chance that we both miss the first two minutes of the call?

> [!quiz] Exercise 3
> Let $U_1, U_2, \ldots, U_n$ be i.i.d. uniform on the interval $(-1, 1)$. Assume $n$ is large.
>
> (a) Let $M_n = \min(U_1, U_2, \ldots, U_n)$. For $-1 < x < 1$, find or approximate $P(M_n > x)$.
>
> (b) Let $A_n = \frac{1}{n}\sum_{i=1}^n U_i$. For $-1 < x < 1$, find or approximate $P(A_n > x)$.

> [!quiz] Exercise 4
> In each of Parts (a) and (b), find $P(X > 4E(X))$ if you can. If you can’t, then approximate it if you can, and if you can’t approximate it, then provide the best upper and lower bounds that you can find.
>
> (a) $X$ is a non-negative random variable
>
> (b) $X$ has the exponential $(\lambda)$ distribution

> [!quiz] Exercise 5
> Let $X$ have the exponential $(\lambda)$ distribution and let $c$ be a positive constant. Let $Y=cX$. Find the survival function of $Y$ and hence identify the distribution of $Y$.

> [!quiz] Exercise 6
> For $i = 1, 2, \ldots, n$, let $X_i$ have the exponential $(\lambda_i)$ distribution, and assume that $X_1, X_2, \ldots, X_n$ are independent.
>
> Let $M = \min(X_1, X_2, \ldots, X_n)$. Find the distribution of $M$. Recognize it as one of the famous ones and provide its name and parameters.

> [!quiz] Exercise 7
> For fixed $\alpha > 2$, a random variable $T$ has the *Pareto* distribution with shape parameter $\alpha$ and possible values $(1, \infty)$ if the density of $T$ is given by
>
> $$
> f_T(t) ~ = ~ c t^{-(\alpha + 1)}, ~~~ t > 1.
> $$
>
> (a) Find $c$.
>
> (b) Find the cdf of $T$.
>
> (c) Find $E(T)$.
>
> (d) Find $Var(T)$.

> [!quiz] Exercise 8
> Let $X$ be a random variable describing the relative change of Bitcoin in a year: a $1$ dollar investment in bitcoin will be worth $X$ dollars at the end of the year. Jason buys $100$ dollars worth of bitcoin. Let $Y$ be the profit made on this investment at the end of the year. For example, if $X=0.9$, then the profit is $-10$ dollars, and if $X=1.1$, the profit is $10$ dollars.
>
> Assume that $X$ has the density, expectation, and variance given below. (This is a *lognormal* distribution, which you will encounter later in the course.)
>
> $$
> f_X(x) = \frac{1}{x\sqrt{2\pi}} e^{-\frac{(\ln x)^2}{2}}, ~~ x > 0 ~~~~~~~~~~~E(X) = 1 ~~~~~~~~~~~ Var(X) = e^2-e.
> $$
>
> (a) Let $F_X$ be the cdf of $X$ and $F_Y$ the cdf of $Y$. Without doing any integrals, write $F_Y$ in terms of $F_X$.
>
> (b) Use Part (a) to find $f_Y$, the density of $Y$.
>
> (c) Without doing any integrals, find $E(Y)$ and $SD(Y)$.

> [!quiz] Exercise 9
> Let $X$ have the *bilateral exponential* density given by
>
> $$
> f_X(x) ~ = ~  \frac{1}{2}e^{-|x|}, ~~~~ -\infty < x < \infty.
> $$
>
> Use what you know about the exponential density to find, *without integration*,
>
> (a) the cdf of $X$
>
> (b) $E(X)$
>
> (c) $Var(X)$

> [!quiz] Exercise 10
> Let $T$ have the exponential $(\lambda)$ distribution and let $X$ be the integer part of $T$. Find the distribution of $X$. Identify it as one of the famous ones and find its name and parameters.

> [!quiz] Exercise 11
> Let $T$ be a non-negative random variable that has density $f$. For each $t > 0$, let $S(t) = P(T > t)$. Show that $E(T) = \int_0^\infty S(t)dt$.
>
> [Write $S(t)$ as an integral of $f$, then switch the order of integration.]

*Source: Adhikari & Pitman, Data 140 Textbook, §15.6 Exercises, rev 251e102.*
