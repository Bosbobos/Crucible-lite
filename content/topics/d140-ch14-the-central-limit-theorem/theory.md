# Chapter 14: The Central Limit Theorem

## The Central Limit Theorem

The standard deviation is one measure of spread, but you can imagine many others. Why choose the SD over all of them? The main reason is the connection between the SD and the normal curve. Why is the normal curve so important? This chapter contains an answer to that question.

We will start by looking at the exact distribution of the sum of an i.i.d. sample. We already know its mean and SD. In this chapter, we will study the shape of the distribution: the exact shape if we can calculate it, and a remarkable approximation when the sample size is large and exact calculations are not feasible.

*Source: Adhikari & Pitman, Data 140 Textbook, The Central Limit Theorem, rev 251e102.*

## 14.1 Exact Distribution of a Sum

We already know how to find the distribution of the sum of any two discrete random variables.

$$
P(X+Y = k) = \sum_j P(X=j, Y=k-j)
$$

If $X$ and $Y$ are independent, this simplifies to become the *discrete convolution formula*:

$$
P(X+Y = k) = \sum_j P(X=j)P(Y=k-j)
$$

By induction, we can extend this to the sum of any finite number of independent variables.

So in principle, we know how to find the distribution of the sum of $n$ independent random variables for $n > 1$. However, this method can be hard to put into practice for large $n$.

In this section we examine another way of approaching the problem of finding the distribution of a sum. It is an abstract mathematical approach that is also easier to automate, though it too comes up against computational barriers eventually.

> [!quiz] Quick Check
> $X_1$ and $X_2$ are i.i.d. with distribution given by $P(X_1 = i) = p_i$ for $1 \le i \le 3$ and $\sum_{i=1}^3 p_i = 1$. Find the distribution of $S = X_1+X_2$.
>
> > [!answer]- Answer
> > $P(S=2) = p_1^2$, $P(S=3) = 2p_1p_2$, $P(S=4) = p_2^2 + 2p_1p_3$, $P(S=5) = 2p_2p_3$, $P(S=6)=p_3^2$

[🎥 Probability Generating Function](https://www.youtube.com/watch?v=Z1TU6n3ZdSg)

### Probability Generating Function (PGF)

Let $X$ be a random variable with possible values $0, 1, 2, \ldots, N$ for some fixed integer $N$. For brevity, let $p_k = P(X = k)$ for $k$ in the range 0 through $N$.

Define the *probability generating function* (pgf) of $X$ as

$$
G_X(s) ~  = ~ \sum_{k=0}^N p_ks^k, ~~~ -\infty < s < \infty
$$

**Technical Note:** We have defined the probability generating function for random variables that have finitely many non-negative integer values. The definition can be extended to random variables that have infinitely many non-negative integer values. But in that case the pgf is an infinite series and we have to be careful about convergence. Typically the pgf is defined only on the domain $\vert s \vert \le 1$ so that it converges.

The definition above says that for any $s$,

$$
G_X(s) ~ = ~ p_0 + p_1s + p_2s^2 + p_3s^3 + \cdots + p_Ns^N
$$

You can see that $G_X$ is a polynomial of degree $N$, and that the coefficient of $s^k$ is $p_k = P(X=k)$.

So if you were given the pgf of a random variable, you could read off the distribution of the random variable by simply listing all the powers and the corresponding coefficients:

- The powers are the possible values.
- The coefficients are the corresponding probabilities.

Hence $G_X(1) = 1$.

### PGF of the Sum of Independent Random Variables

To see how the pgf helps us find the distribution of a sum, observe that for every $s$, the value $G_X(s)$ is an expectation:

$$
G_X(s) ~ = ~ \sum_{k=0}^N s^kP(X=k) ~ = ~ E(s^X)
$$

Therefore, if $X$ and $Y$ are independent non-negative integer valued random variables, then for every $s$,

$$
G_{X+Y}(s) ~ = ~ E(s^{X+Y}) ~ = ~ E(s^X s^Y) ~ = ~ E(s^X)E(s^Y)
~ = ~ G_X(s)G_Y(s)
$$

We have used the fact that for the independent random variables $s^X$ and $s^Y$, the expectation of the product is the product of the expectations.

The result says that the pgf of the sum of two independent random variables is the product of the two pgfs. This extends easily to more than two random variables and yields a simple formula for the pgf of the sum of i.i.d. variables.

[🎥 PGF of a Sum](https://www.youtube.com/watch?v=86C9pL8lg1U)

### PGF of the Sum of an IID Sample
Let $X_1, X_2, \ldots, X_n$ be i.i.d. random variables with possible values $0, 1, 2, \ldots, N$. Let $S_n = X_1 + X_2 + \cdots + X_n$. Then the probability generating function of $S_n$ is

$$
G_{S_n}(s) ~ = ~ \big(G_{X_1}(s)\big)^n, ~~~ -\infty < s < \infty
$$

Because $G_{X_1}$ is a polynomial of degree $N$, $G_{S_n}$ is a polynomial of degree $nN$. As with any pgf, the coefficient of $s^k$ is the chance of $k$. That is, for every $k$ in the range 0 through $nN$,

$$
P(S_n = k) = \text{coefficient of } s^k \text{ in } G_{S_n}(s)
$$

We now have an algorithm for finding the distribution of $S_n$.

- Start with the pgf of $X_1$.
- Raise it to the power $n$. That's the pgf of $S_n$.
- Read the distribution of $S_n$ off the pgf.

Wonderful! We're done! Except that actually doing this involves raising a polynomial to a power. That is a daunting task if the power is large.

Fortunately, as you will see in the next section, `NumPy` comes to our rescue with a set of polynomial methods.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.1 Exact Distribution of a Sum, rev 251e102.*

## 14.2 PGFs in NumPy

Recall our algorithm to find the distribution of $S_n$, the sum of $n$ i.i.d. copies of a random variable $X_1$ that has values in a finite set of non-negative integers.

- Start with the pgf of $X_1$.
- Raise it to the power $n$. That's the pgf of $S_n$.
- Read the distribution of $S_n$ off the pgf.

In this section we will use `NumPy` to carry out this algorithm.

[🎥 PGF in NumPy](https://www.youtube.com/watch?v=e3ItAqkAhj4)

Let's start with an example. Suppose the distribution of $X_1$ is given by $p_0 = 0.1$, $p_1 = 0.5$, $p_2 = 0.4$. Let `probs_X1` be an array containing the probabilities of the values 0, 1, and 2.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef convolution(n, p):\n    expected = [1]\n    for _ in range(n):\n        expected = np.convolve(expected, p)\n    return expected\n\nprobs_X1 = np.array([0.1, 0.5, 0.4])", "output": "", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

```py-cell
{"n": 2, "code": "k = np.arange(3)\nplot_pmf(k, probs_X1)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell2.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The pgf of $X_1$ is

$$
0.1 + 0.5s + 0.4s^2
$$

`NumPy` expresses this polynomial in the standard mathematical way, leading with the term of the highest degree:

$$
0.4s^2 + 0.5s + 0.1
$$

The method `np.flipud` reverses the array of probabilities to be consistent with this order of coefficients. The `ud` in the name is for "up down". `NumPy` is thinking of the array as a column.

```py-cell
{"n": 3, "code": "coeffs_X1 = np.flipud(probs_X1)\ncoeffs_X1", "output": "array([0.4, 0.5, 0.1])", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The method `np.poly1d` takes the array of coefficients as its argument and constructs the polynomial. The `1d` in the name stands for "one dimensional".

```py-cell
{"n": 4, "code": "pgf_X1 = np.poly1d(coeffs_X1)\nprint(pgf_X1)", "output": "     2\n0.4 x + 0.5 x + 0.1", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The call to `print` displays the polynomial in retro typewriter style, using $x$ where we have been using $s$. Keep in mind that the final term is the coefficient of $x^0$.

[🎥 PGF of a Sum of IID Random Variables](https://www.youtube.com/watch?v=dJCAW5CRJlc)

Now suppose $S_3$ is the sum of three i.i.d. copies of $X_1$. The pgf of $S_3$ is the cube of the pgf of $X_1$ and can be calculated just as you would hope.

```py-cell
{"n": 5, "code": "pgf_S3 = pgf_X1 ** 3\nprint(pgf_S3)", "output": "       6        5         4         3         2\n0.064 x + 0.24 x + 0.348 x + 0.245 x + 0.087 x + 0.015 x + 0.001", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The possible values of $S_3$ are 0 through 6 because $S_3$ is the sum of three copies of a variable that takes values 0 through 2. The coefficients are the probabilities in the distribution of $S_3$.

You can extract an array of the coefficients by using a polynomial attribute called `c` for "coefficients".

```py-cell
{"n": 6, "code": "coeffs_S3 = pgf_S3.c\ncoeffs_S3", "output": "array([0.064, 0.24 , 0.348, 0.245, 0.087, 0.015, 0.001])", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

These are the probabilities of the values 6 down to 0. In probability theory it is more natural to think of the probabilities of values in the sequence 0 through 6, so use `np.flipud` again:

```py-cell
{"n": 7, "code": "probs_S3 = np.flipud(coeffs_S3)\nprobs_S3", "output": "array([0.001, 0.015, 0.087, 0.245, 0.348, 0.24 , 0.064])", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

You now have the inputs you need for drawing the probability histogram of $S_3$.

```py-cell
{"n": 8, "code": "k = np.arange(7)\nplot_pmf(k, probs_S3)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell8.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

### A Function to Calculate the Distribution of $S_n$
We can combine the steps above to create a function `dist_sum` that takes as its arguments the number of terms $n$ and the probabilities in the distribution of $X_1$, and returns the distribution of the sum of $n$ i.i.d. copies of $X_1$.

Remember that $X_1$ must have a finite number of non-negative integer values.

```py-cell
{"n": 9, "code": "def dist_sum(n, probabilities):\n    polynomial = np.polynomial.Polynomial(probabilities)\n    return (polynomial**n).coef", "output": "", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

### The Sum of the Numbers on $n$ Rolls of a Die
In [Chapter 3](https://data140.org/textbook/content/chapter-03/distributions/#probability-histogram) we found the exact distribution of the sum of five rolls of a die by listing all $6^5$ possible outcomes and computing the sum for each of them. That method gets intractable with larger numbers of rolls. Let's see if our new method can find the distribution of the total number of spots on 10 rolls of a die.

We have to start with the distribution of the number of spots on a single roll, for which it is important to remember to include 0 as the probability of 0 spots. Otherwise the pgf will be wrong because `NumPy` won't know that it is not supposed to include a term of degree 0.

```py-cell
{"n": 10, "code": "die = np.append(0, (1/6)*np.ones(6))\ndie", "output": "array([0.       , 0.1666667, 0.1666667, 0.1666667, 0.1666667, 0.1666667,\n       0.1666667])", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

```py-cell
{"n": 11, "code": "probabilities = dist_sum(1, die)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell11.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

```py-cell
{"n": 12, "code": "probabilities = dist_sum(10, die)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell12.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

### Making Waves
The distribution of the sum of 10 rolls of a die looks beautifully normal. Do all random sample sums have roughly normal distributions?

To explore this question, let $X_1$ have the distribution given by $p_1 = p_2 = p_9 = 1/3$.

```py-cell
{"n": 13, "code": "probs_X1 = np.array([0, 1/3, 1/3, 0, 0, 0, 0, 0, 0, 1/3])", "output": "", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

Here is the distribution of $X_1$.

```py-cell
{"n": 14, "code": "probabilities = dist_sum(1, probs_X1)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell14.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The probability histogram of $S_{10}$ shows that sums don't always have smooth distributions.

```py-cell
{"n": 15, "code": "probabilities = dist_sum(10, probs_X1)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell15.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

The distribution of $S_{30}$ looks like a stegosaurus having a bad hair day.

```py-cell
{"n": 16, "code": "probabilities = dist_sum(30, probs_X1)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell16.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

And the distribution of $S_{100}$ is ...

```py-cell
{"n": 17, "code": "probabilities = dist_sum(100, probs_X1)\nk = np.arange(len(probabilities))\nplot_pmf(k, probabilities)", "output": "", "figure": "/source-figures/d140-ch14-s02-cell17.png", "page": "d140-ch14-the-central-limit-theorem/14.2"}
```

... beautifully normal.

It's begining to look as though there's a theorem here. In the rest of the chapter we will study that theorem, which about the approximate distribution of the sum of a large i.i.d. sample.

**Note:** Keep in mind that our pgf method gives the *exact* distribution of the sum of an i.i.d. sample from a distribution on finitely many non-negative integers, provided `NumPy` can handle the calculations. In the example above, the pgf of $S_{100}$ is a polynomial of degree 900. `NumPy` handled it just fine.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.2 PGFs in NumPy, rev 251e102.*

## 14.3 Central Limit Theorem

As its name implies, this theorem is central to the fields of probability, statistics, and data science. It explains the normal curve that kept appearing in the previous section.

As we have seen [earlier](https://data140.org/textbook/content/chapter-12/bounds/#standard-units), a random variable $X$ converted to *standard units* becomes

$$
Z = \frac{X - \mu_X}{\sigma_X}
$$

$Z$ measures how far $X$ is from the mean, in units of the SD. In other words $Z$ measures how many SDs above average the value of $X$ is.

By linear function rules, no matter what distribution $X$ has,

$$
E(Z) = 0 ~~~ \text{and} ~~~ SD(Z) = 1
$$

### The Standard Normal Curve
Recall from Data 8 that the standard normal curve is defined by a function often denoted by $\phi$, the lower case Greek letter phi.

$$
\phi(z) = \frac{1}{\sqrt{2\pi}}e^{-\frac{1}{2}z^2}, ~~~ -\infty < z < \infty
$$

![Standard Normal Curve](/source-figures/d140-ch14-s03-fig1.png)

The curve is symmetric about $0$. Its points of inflection are at $z=-1$ and $z=1$. You observed this in Data 8 and can prove it by calculus.

The total area under the curve is $1$. This requires some work to prove. You might have seen it in a calculus class. We will prove it later in the course using probability methods.

You can think of the curve as something resembling the probability histogram of a random variable that has been converted to standard units.

Notice that there is almost no probability outside the range $(-3, 3)$. Recall the following figures from Data 8:

- Area between $-1$ and $1$: about 68%
- Area between $-2$ and $2$: about 95%
- Area between $-3$ and $3$: about 99.73%

### Normal Curves

**Terminology:** We will say that the standard normal curve has *location parameter* $0$ and *scale parameter* $1$. In the case of normal distributions we will also use the terms *mean* for the location and *SD* for the scale, by analogy with the mean and SD of a random variable in standard units. This was the terminology you used in Data 8. Later in the course, we will show that the terminology is consistent with definitions of the mean and SD of random variables that have a continuum of possible values.

The standard normal curve is one of a *family* of normal curves, each identified by its location and scale parameters, also known as its mean and SD.

The normal curve with *mean* $\mu$ and *SD* $\sigma$ is defined by

$$
f(x) ~ = ~ \frac{1}{\sqrt{2\pi}\sigma} e^{-\frac{1}{2}(\frac{x-\mu}{\sigma})^2}, ~~~ -\infty < x < \infty
$$

![Normal Curve, mean μ, SD σ](/source-figures/d140-ch14-s03-fig2.png)

The shape looks exactly the same as the standard normal curve. The only difference is in the scales of measurement on the axes. The center is now $\mu$ instead of $0$, and the points of inflection are at a distance of $\sigma$ away from the center instead of $1$.

Now for the reason why the normal curve is important:

[🎥 Central Limit Theorem](https://www.youtube.com/watch?v=xf7-Cy4JWjE)

### The Central Limit Theorem
Let $X_1, X_2, \ldots$ be i.i.d., each with mean $\mu$ and SD $\sigma$. Let $S_n = X_1 + X_2 + \cdots + X_n$. We know that

$$
E(S_n) = n\mu ~~~~~~~~~~ SD(S_n) = \sqrt{n}\sigma
$$

What we don't yet know is the shape of the distribution of $S_n$. The *Central Limit Theorem* (CLT) tells us the rough shape when $n$ is large.

The ***Central Limit Theorem*** (CLT for short) says that when $n$ is large, the distribution of the standardized sum

$$
\frac{S_n - n\mu}{\sqrt{n}\sigma}
$$

approximately follows the standard normal curve, regardless of the common distribution of the $X_i$'s.

In other words,

- When $n$ is large, the distribution of $S_n$ is roughly normal with mean $n\mu$ and SD $\sqrt{n}\sigma$, regardless of the distribution of the $X_i$'s.

The Central Limit Theorem is the primary reason for using the SD as the measure of the spread of a distribution.

Exactly how large $n$ has to be for the approximation to be good does depend on the distribution of $X_i$. We will say more about that later. For now, assume that the sample sizes we are using are large enough for the normal approximation to be reasonable.

A complete proof of this theorem is beyond the scope of this course. A calculation in a later chapter will bring you closer to a proof. For now, just accept it. You have seen plenty of evidence for it in the simulations done in Data 8 and in the exact distributions of sums computed in the previous section.

![Large n: Approximate Distribution of S_n](/source-figures/d140-ch14-s03-fig3.png)

> [!quiz] Quick Check
> True or false: The CLT says that the distribution of a large i.i.d. sample is approximately normal.
>
> > [!answer]- Answer
> > False

> [!quiz] Quick Check
> $X_1, X_2, \ldots, X_{100}$ are i.i.d with mean $60$ and SD $2$. Sketch the approximate distribution of $S_{100} = X_1 + X_2 + \cdots + X_{100}$. Find the numerical values of $E(S_{100})$ and $SD(S_{100})$, and show them appropriately on your sketch.
>
> > [!answer]- Answer
> > Approximately normal, mean $6000$, SD $20$. One way to show the SD is to label $6020$, one of the points of inflection.

[🎥 Probabilities and the Standard Normal Curve](https://www.youtube.com/watch?v=ufuTZYneoJc)

### The Standard Normal CDF $\Phi$

There is really only one normal curve that matters – the standard normal curve. All the others are obtained by linear transformations of the horizontal axis. Therefore areas under normal curves can be found by converting to standard units and using the standard normal curve.

The *standard normal cdf* is a function whose value at $x$ is all the area to the left of $x$ under the standard normal curve $\phi$.

A common notation for the standard normal cdf is the upper case letter $\Phi$, because it is the integral of $\phi$.

$$
\Phi(x) = \int_{-\infty}^x \phi(z)dz ~, ~~~~ -\infty < x < \infty
$$

Note that at this stage of the course, the term *standard normal cdf* is being used only by analogy with the concept of a discrete cdf. In the next chapter we will show that the standard normal cdf is the cdf of a random variable that has values on the entire real line.

![Gold Area = Φ(1) = ∫_{-∞}^1 φ(z)dz](/source-figures/d140-ch14-s03-fig4.png)

For each $x$, the integral that defines $\Phi(x)$ is finite. But it does not have a closed form formula that can be written in terms of arithmetic operations, powers, trigonometric functions, exponential and logarithmic functions, composition, and other mathematical operations. It has to be approximated by numerical integration. That is why every statistical system has a built-in function that provides excellent approximations. In the next section we will use the function provided in `SciPy`.

Standardizing and the standard normal cdf $\Phi$ together provide a compact notation for areas under all normal curves. We don't have to use different functions for different values of the parameters.

For example, under the assumptions of the CLT, for large $n$ we have the approximation

$$
P(S_n \le x) ~ \approx ~ \Phi \big( \frac{x - n\mu}{\sqrt{n}\sigma} \big) ~~~ \text{for all } x
$$

As you saw in Data 8, approximations often don't do well in the tails of distributions. If you use the CLT to approximate probabilities of regions that are in the tails, be aware that the approximations might be very rough.

### Approximating the Binomial $(n, p)$ Distribution

A binomial $(n, p)$ random variable is the sum of $n$ i.i.d. indicators. If $n$ is large, the CLT says the distribution should be roughly normal, no matter what $p$ is. But we said in Chapter 6 that if $n$ is large and $p$ is small, then the binomial distribution is roughly Poisson.

So which is it: normal or Poisson?

Here are two binomial histograms, both of which have large $n$ but rather different shapes.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\ndef plot_normal(interval, mean=0, sd=1, *, left=None, right=None):\n    x = np.linspace(*interval, 501)\n    density = stats.norm.pdf(x, loc=mean, scale=sd)\n    plt.plot(x, density)\n    if left is not None or right is not None:\n        selected = (x >= (-np.inf if left is None else left)) & (x <= (np.inf if right is None else right))\n        plt.fill_between(x, density, where=selected, alpha=0.35)\n    plt.ylabel(\"Density\")\n\nk1 = np.arange(25,76)\np1 = stats.binom.pmf(k1,100,0.5)\nplot_pmf(k1,p1)\n_ = plt.title(\"Binomial (100, 0.5)\")", "output": "", "figure": "/source-figures/d140-ch14-s03-cell1.png", "page": "d140-ch14-the-central-limit-theorem/14.3"}
```

```py-cell
{"n": 2, "code": "k2 = np.arange(11)\np2 = stats.binom.pmf(k2,100,0.01)\nplot_pmf(k2,p2)\n_ = plt.title(\"Binomial (100, 0.01)\")", "output": "", "figure": "/source-figures/d140-ch14-s03-cell2.png", "page": "d140-ch14-the-central-limit-theorem/14.3"}
```

The difference arises due to the spread of the distributions. The Poisson approximation applies when $p$ is small and the binomial distribution is scrunched up near $0$. When the spread is larger so that there are a substantial number of possible values on either side of the mean, then the normal approximation is the one to try.

To quantify this, many texts give a *rough threshold* depending on $n$ and $p$ so that if $n$ larger than the threshold then the binomial $(n, p)$ distribution is roughly normal. If $n$ is large and the binomial distribution resembles a Poisson, that means $n$ hasn't yet crossed the threshold for the normal approximation to be good.

The threshold is variously stated as "the SD $\sqrt{npq}$ is greater than 3" or "both $np$ and $nq$ are greater than 10", which are not exactly the same but pretty close.

You can see what you think of these guidelines, by comparing the total variation distance between the binomial and the corresponding Poisson and the total variation distance between the binomial and the corresponding normal. However, in this course the choice of the normal versus the Poisson approximation to the binomial is rarely going to be a problem, because when the values of $n$ and $p$ are such that you have a doubt about which to use, then you are just going to use the exact binomial probabilities.

Here is the binomial $(100, 0.5)$ distribution and the approximating normal curve. The parameters of the curve are $np = 50$ and $\sqrt{npq} = 5$.

```py-cell
{"n": 3, "code": "plot_pmf(k1,p1)\nplot_normal((25,75),50,5)\nplt.xticks(np.arange(25,76,5))\n_ = plt.title(\"Binomial (100, 0.5) and its Normal Approximation\")", "output": "", "figure": "/source-figures/d140-ch14-s03-cell3.png", "page": "d140-ch14-the-central-limit-theorem/14.3"}
```

Notice how the points $\text{mean } \pm \text{ SD}$ $= 50 \pm 5$ are the points of inflection of the curve.

> [!quiz] Quick Check
> Answer yes or no to each question below.
>
> (a) Is the binomial $(100, 0.01)$ distribution approximately normal?
>
> (b) Is the binomial $(10000, 0.01)$ distribution approximately normal?
>
> > [!answer]- Answer
> > (a) No
> >
> > (b) Yes

*Source: Adhikari & Pitman, Data 140 Textbook, §14.3 Central Limit Theorem, rev 251e102.*

## 14.4 SciPy and Normal Curves

### Plotting Normal Curves

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\ndef plot_normal(interval, mean=0, sd=1, *, left=None, right=None):\n    x = np.linspace(*interval, 501)\n    density = stats.norm.pdf(x, loc=mean, scale=sd)\n    plt.plot(x, density)\n    if left is not None or right is not None:\n        selected = (x >= (-np.inf if left is None else left)) & (x <= (np.inf if right is None else right))\n        plt.fill_between(x, density, where=selected, alpha=0.35)\n    plt.ylabel(\"Density\")\n\nplot_normal((-4,4))", "output": "", "figure": "/source-figures/d140-ch14-s04-cell1.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

You can shade all the area to the left of a point $x$.

```py-cell
{"n": 2, "code": "plot_normal((-4,4), right=1.5)", "output": "", "figure": "/source-figures/d140-ch14-s04-cell2.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

All the area to the right of a point:

```py-cell
{"n": 3, "code": "plot_normal((-4,4), left=1.5)", "output": "", "figure": "/source-figures/d140-ch14-s04-cell3.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

The area between two points:

```py-cell
{"n": 4, "code": "plot_normal((-4,4), right=-1)\nplot_normal((-4,4), left=1.5)\nplt.gca().lines[-1].remove()", "output": "", "figure": "/source-figures/d140-ch14-s04-cell4.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

### $\Phi$ and $\Phi^{-1}$

All the areas displayed above can be expressed in terms of the standard normal cdf $\Phi$.

Recall that the standard normal cdf $\Phi$ is the function defined by

$$
\Phi(x) = \int_{-\infty}^x \phi(z)dz ~, ~~~~ -\infty < x < \infty
$$

where $\phi$ is the standard normal curve.

For each $x$, the value of $\Phi(x)$ is an area under the standard normal curve. The function $\Phi$ takes a real number $x$ as its argument and returns a proportion $p$ which is all the area to the left of $x$ under the standard normal curve.

![Normal CDF: area under the standard normal curve to the left of x](/source-figures/d140-ch14-s04-fig1.png)

It will also be helpful to go the other way, and identify the $x$ such that $\Phi(x)$ is a specified value $p$. In other words, we will need $\Phi^{-1}$, the inverse of $\Phi$, which is determined by

$$
\Phi(z) ~ = ~ p ~~ \iff ~~ \Phi^{-1}(p) = z
$$

For each $p$ in the interval $(0, 1)$, the value of $\Phi^{-1}(p)$ is a point on the horizontal axis of the graph of the standard normal curve.

![Normal quantile: x cuts off an area p to its left](/source-figures/d140-ch14-s04-fig2.png)

### $\Phi$ and $\Phi^{-1}$ in `SciPy`

As we noted in the previous section, there is no closed form formula for $\Phi$. So there also isn't one for $\Phi^{-1}$. But most computational systems provide excellent numerical approximations.

In `SciPy` the approximations are in the familiar `stats` module. For the standard normal cdf, use `stats.norm.cdf` just as you used `stats.binom.cdf` and so on. By default, `stats.norm.cdf` is based on the standard normal curve.

The area to the left of $1$ under the standard normal curve:

```py-cell
{"n": 5, "code": "stats.norm.cdf(1)", "output": "0.8413447460685429", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

The area between $-1$ and $1$ under the standard normal curve can be found by using the cdf and subtraction in a familiar way:

```py-cell
{"n": 6, "code": "stats.norm.cdf(1) - stats.norm.cdf(-1)", "output": "0.6826894921370859", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

In both examples above, we started with a point or points on the horizontal axis and used the cdf $\Phi$ to find a related area. We can also go backwards, by specfiying an area and using $\Phi^{-1}$ to find a related point on the horizontal axis.

For example, if you want $x$ such that $\Phi(x) = 0.9$, you can use the *percent point function* `stats.norm.ppf`. The name comes from the expression "90% point" of the distribution, or equivalently, the 90th percentile.

```py-cell
{"n": 7, "code": "stats.norm.ppf(0.9)", "output": "1.2815515655446004", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

![The 90th percentile cuts off a left-tail area of 90 percent](/source-figures/d140-ch14-s04-fig3.png)

By the definition of an inverse, we should have $\Phi(\Phi^{-1}(0.9)) = 0.9$. Let's check that.

```py-cell
{"n": 8, "code": "stats.norm.cdf(stats.norm.ppf(0.9))", "output": "0.8999999999999999", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

### Example
Suppose the weights of a sample of 100 people are i.i.d. with a mean of 150 pounds and an SD of 20 pounds. Then the total weight of the sampled people is roughly normal with mean $100 \times 150 = 15,000$ pounds and SD $\sqrt{100} \times 20 = 200$ pounds.

Who cares about the total weight of a random group of people? Ask those who construct stadiums, elevators, and airplanes.

```py-cell
{"n": 9, "code": "n, mu, sigma = 100, 150, 20\nmean = n*mu\nsd = np.sqrt(n)*sigma\nplot_interval = (mean-4*sd, mean+4*sd)\nplot_normal(plot_interval, mean, sd)", "output": "", "figure": "/source-figures/d140-ch14-s04-cell9.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

The chance that the total weight of the sampled people is less than 15,100 pounds is approximately the gold area below. The CLT allows us to use the normal curve as an approximation to the unknown exact distribution of the total weight.

```py-cell
{"n": 10, "code": "plot_normal(plot_interval, mean, sd, right=15100)", "output": "", "figure": "/source-figures/d140-ch14-s04-cell10.png", "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

The function `stats.norm.cdf` takes the mean and SD as optional arguments. Remember that the names `mean` and `sd` were assigned in an earlier cell. Also remember that the answer below is not exact but an approximation based on the CLT.

```py-cell
{"n": 11, "code": "stats.norm.cdf(15100, mean, sd)", "output": "0.6914624612740131", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

To find the approximate 90th percentile of the distribution of weights, you can use `stats.norm.ppf` with the mean and SD as arguments.

```py-cell
{"n": 12, "code": "stats.norm.ppf(0.9, mean, sd)", "output": "15256.31031310892", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

The conclusion is $P(S \le 15256) \approx 0.9$ where $S$ denotes the total weight.

### Using Standard Units

While it convenient to be able to enter the mean and SD as arguments to `stats.norm.cdf` and `stats.norm.ppf`, the fundamental curve is the standard normal curve. All the others are obtained by linear transformations.

Therefore all the calculations above can be done in terms of the standard normal cdf by standardizing, and therefore all normal approximations can (and will) be written in terms of the standard normal cdf $\Phi$. We don't need to use a different cdf for each mean and SD.

For example, we can redo the two calculations above as follows.

To find the approximate chance that the total weight is less than 15100 pounds, first standardize 15100 and then use the standard normal cdf:

$$
P(S < 15100) ~ \approx ~ \Phi \big( \frac{15100 - 15000}{200} \big)
$$

The calculation gives the same answer as before.

```py-cell
{"n": 13, "code": "z = (15100 - mean)/sd\n\nstats.norm.cdf(z)", "output": "0.6914624612740131", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

To find 90th percentile of the approximate distribution of the $S$, first find the 90th percentile of the standard normal curve. This value is the 90th percentile of any normal curve, measured in standard units.

```py-cell
{"n": 14, "code": "z = stats.norm.ppf(0.9)\nz", "output": "1.2815515655446004", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

Now convert the standard units back to pounds. The 90th percentile of the distribution of $S$ is approximately $\Phi^{-1}(0.9)\cdot200 + 15000$. The numerical answer is the same as before.

```py-cell
{"n": 15, "code": "x = z*sd + mean\nx", "output": "15256.31031310892", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.4"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §14.4 SciPy and Normal Curves, rev 251e102.*

## 14.5 The Sample Mean

What's central about the Central Limit Theorem? One answer is that it allows us to make inferences based on random samples when we don't know much about the distribution of the population. For data scientists, that's very valuable.

In Data 8 you saw that if we want estimate the mean of a population, we can construct confidence intervals for the parameter based on the mean of a large random sample. In that course you used the bootstrap to generate an empirical distribution of the sample mean, and then used the empirical distribution to create the confidence interval. You will recall that those empirical distributions were invariably bell shaped.

In this section we will study the probability distribution of the sample mean and show that you can use it to construct confidence intervals for the population mean without any resampling.

Let's start with the sample sum, which we now understand well. Recall our assumptions and notation:

Let $X_1, X_2, \ldots, X_n$ be an i.i.d. sample, and let each $X_i$ have mean $\mu$ and $SD$ $\sigma$. Let $S_n$ be the sample sum, that is, $S_n = \sum_{i=1}^n X_i$. We know that

$$
E(S_n) = n\mu ~~~~~~~~~~  SD(S_n) = \sqrt{n}\sigma
$$

These results imply that as the sample size increases, the distribution of the sample sum moves to the right and becomes more spread out.

You can see this in the graph below. The graph shows the distributions of the sum of 5 rolls and the sum of 20 rolls of a die. The distributions are exact, calculated using the function `dist_sum` defined using pgf methods earlier in this chapter.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef compare_pmfs(x, first, label1, z, second, label2):\n    plt.bar(x, first, width=0.85, alpha=0.65, label=label1)\n    plt.bar(z, second, width=0.85, alpha=0.55, label=label2)\n    plt.legend()\n    plt.ylabel(\"Probability\")\n\n\ndef dist_sum(n, probabilities):\n    polynomial = np.polynomial.Polynomial(probabilities)\n    return (polynomial**n).coef\n\n\ndef convolution(n, p):\n    expected = [1]\n    for _ in range(n):\n        expected = np.convolve(expected, p)\n    return expected\n\ndie = np.r_[0, np.full(6, 1/6)]\nsum5 = dist_sum(5, die)\nsum20 = dist_sum(20, die)\ncompare_pmfs(np.arange(len(sum5)), sum5, \"Sum of 5 dice\",\n             np.arange(len(sum20)), sum20, \"Sum of 20 dice\")", "output": "", "figure": "/source-figures/d140-ch14-s05-cell1.png", "page": "d140-ch14-the-central-limit-theorem/14.5"}
```

You can see the normal distribution appearing already for the sum of 5 and 20 dice.

The gold histogram is more spread out than the blue. Because both are probability histograms, both have 1 as their total area. So the gold histogram has to be lower than the blue.

Now let's look at the spread more carefully.

You can see also that the gold distribution isn't four times as spread out as the blue, though the sample size in the gold distribution is four times that of the blue. The gold distribution is twice as spread out (and therefore half as tall) as the blue. That is because the SD of the sum is proportional to $\sqrt{n}$. It grows slower than $n$. Because the sample size is larger by a factor of 4, the SD of the gold distribution is $\sqrt{4} = 2$ times the SD of the blue.

The *average* of the sample behaves differently.

[🎥 IID Sample Mean](https://www.youtube.com/watch?v=UjxM2o6nlbc)

### The Mean of an IID Sample
Let $\bar{X}_n$ be the sample mean, that is,

$$
\bar{X}_n = \frac{S_n}{n}
$$

Then $\bar{X}_n$ is just a linear transformation of $S_n$. So

$$
E(\bar{X}_n) = \frac{E(S_n)}{n} = \frac{n\mu}{n} = \mu ~~~~ \text{for all }n
$$

The expectation of the sample mean is always the underlying population mean $\mu$, no matter what the sample size. Therefore, no matter what the sample size, the sample mean is an unbiased estimator of the population mean.

The SD of the sample mean is

$$
SD(\bar{X}_n) = \frac{SD(S_n)}{n} = \frac{\sqrt{n}\sigma}{n} = \frac{\sigma}{\sqrt{n}}
$$

The variability of the sample mean decreases as the sample size increases. So, as the sample size increases, the sample mean becomes a more accurate estimator of the population mean.

The graph below shows the distributions of the means of 5 rolls of a die and of 20 rolls. Both are centered at 3.5 but the distribution of the mean of the larger sample is narrower. You saw this frequently in Data 8: as the sample size increases, the distribution of the sample mean gets more concentrated around the population mean.

![Exact distributions of the sample mean on 5 and 20 die rolls](/source-figures/d140-ch14-s05-fig1.png)

### Square Root Law
Accuracy doesn't come cheap. The SD of the i.i.d. sample mean decreases according to the square root of the sample size. Therefore if you want to decrease the SD of the sample mean by a factor of 3, you have to increase the sample size by a factor of $3^2 = 9$.

The general result is usually stated in the reverse.

**Square Root Law:**
If you multiply the sample size by a factor, then the SD of the i.i.d. sample mean decreases by the square root of the factor.

[🎥 Weak Law of Large Numbers](https://www.youtube.com/watch?v=WowLqZku3X8)

### Weak Law of Large Numbers
The sample mean is an unbiased estimator of the population mean and has a small SD when the sample size is large. So the mean of a large sample is close to the population mean with high probability.

The formal result is called the *Weak Law of Large Numbers*.

Let $X_1, X_2, \ldots, X_n$ be i.i.d., each with mean $\mu$ and SD $\sigma$, and let $\bar{X}_n$ be the sample mean. Fix any number $\epsilon > 0$; it is best to imagine $\epsilon$ to be very small. Then

$$
P(\vert \bar{X}_n - \mu \vert < \epsilon) \to 1 ~~~ \text{as } n \to \infty
$$

That is, for large $n$ it is almost certain that the sample average is in the range $\mu \pm \epsilon$.

To prove the law, we will show that $P(\vert \bar{X}_n - \mu \vert \ge \epsilon) \to 0$. This is straightforward by Chebyshev's Inequality.

$$
P(\vert \bar{X}_n - \mu \vert \ge \epsilon)~ \le ~ \frac{\sigma_{\bar{X}_n}^2}{\epsilon^2}
~ = ~ \frac{\sigma^2}{n\epsilon^2} ~ \to ~ 0 ~~~ \text{as } n \to \infty
$$

In the terminology of probability theory, the result above is the same as saying that the i.i.d. sample mean *converges in probability* to the population mean. In the terminology of statistical inference, the result says that the i.i.d. sample mean is a *consistent* estimator of the population mean.

> [!quiz] Quick Check
> $X_1, X_2, \ldots$ are i.i.d. Poisson $(5)$ random variables. When $n$ is large, the value of $\frac{1}{n}\sum_{i=1}^n X_i$ is highly likely to be close to one number. What's that number, and why?
>
> > [!answer]- Answer
> > 5 by the Weak Law

### Related Laws
- **Strong Law of Large Numbers.** This says that if you have a large iid then sample, then with probability 1 the running sample averages converge to a limit, and that limit is the constant $\mu$. See [this blog post by Fields Medalist Terence Tao](https://terrytao.wordpress.com/2008/06/18/the-strong-law-of-large-numbers/). He states the laws in the case where the underlying SDs may not exist. Note that our proof of the Weak Law is not valid in that case; the result is still true but the proof needs more care.
- **Law of Small Numbers.** This is the title of a book by [Ladislaus Bortkiewicz](https://en.wikipedia.org/wiki/Ladislaus_Bortkiewicz) (1868-1931) in which he described the Poisson approximation to distributions of rare events. That's why Section 6.4 of these notes is called the Law of Small Numbers.
- **Law of Averages.** This is a common name for the Weak Law in the case where the population is binary and the sample mean is just the proportion of successes in the sample. In common usage, people sometimes forget that the law is a limit statement. If you are tossing a fair coin and have seen 10 heads in a row, the chance that the next toss is a head is still 1/2. The law of averages does not say that you are "due for a tail". It doesn't apply to finite sets of tosses.

### The Shape of the Distribution
The Central Limit Theorem tells us that for large samples, the distribution of the sample mean is roughly normal. The sample mean is a linear transformation of the the sample sum. So if the distribution of the sample sum is roughly normal, the distribution of the sample mean is roughly normal as well, though with different parameters. Specifically, for large $n$,

$$
P(\bar{X}_n \le x) ~ \approx ~ \Phi \big( \frac{x - \mu}{\sigma/\sqrt{n}} \big) ~~~~ \text{for all } x
$$

![Approximate Distribution of Sample Mean](/source-figures/d140-ch14-s05-fig2.png)

The expectation stays the same no matter what $n$ is. But as $n$ gets large, the SD of the sample mean gets smaller. So the curve above starts looking like a spike at $\mu$.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.5 The Sample Mean, rev 251e102.*

## 14.6 Confidence Intervals

Suppose you have a large i.i.d. sample $X_1, X_2, \ldots, X_n$, and let $\bar{X}_n$ be the sample mean. The CLT implies that with chance about 95%, the sample mean is within 2 SDs of the population mean:

$$
P\big(\bar{X}_n \in (\mu - 2\frac{\sigma}{\sqrt{n}}, ~~~ \mu + 2\frac{\sigma}{\sqrt{n}}) \big) ~ \approx ~~ 0.95
$$

where $\mu = E(X_1)$ and $\sigma = SD(X_1)$ are fixed but possibly unknown parameters.

[🎥 95% Confidence Interval for Population Mean](https://www.youtube.com/watch?v=-t8E1SW0wsg)

![Gold Area: Approximately 95%](/source-figures/d140-ch14-s06-fig1.png)

This can be expressed in a different way:

$$
P\big(\vert \bar{X}_n - \mu \vert < 2\frac{\sigma}{\sqrt{n}}\big) ~ \approx ~~ 0.95
$$

Distance is symmetric, so this is the same as saying:

$$
P\big(\mu \in (\bar{X}_n - 2\frac{\sigma}{\sqrt{n}}, ~~~ \bar{X}_n + 2\frac{\sigma}{\sqrt{n}})\big) ~ \approx ~~ 0.95
$$

That is why the interval "sample mean $\pm$ 2 measures of spread" is used as an interval of estimates of $\mu$.

The interval $\bar{X}_n \pm ~ 2 \sigma/\sqrt{n}$ is called *an approximate 95% confidence interval for the parameter $\mu$*, the population mean. The interval has a *confidence level* of 95%. The level determines the use of $z = 2$ as the multiplier of the SD of the sample mean.

> [!quiz] Quick Check
> True or false: Under the assumptions and notation used above, the interval $\bar{X}_n \pm 2\frac{\sigma}{\sqrt{n}}$ is an approximate 95% confidence interval for the sample mean.
>
> > [!answer]- Answer
> > False

### Changing the Confidence Level
You could choose a different confidence level, say 80%. With that choice you would expect the interval to be narrower. To find out exactly how many SDs you have to go on either side of the center to pick up a central area of about 80%, you have to find the corresponding $z$ on the standard normal curve, as shown below.

![Gold Area: Approximately 80%](/source-figures/d140-ch14-s06-fig2.png)

As you know from Data 8 and can see in the figure, the interval runs from the 10th percentile to the 90th percentile of the distribution. So $z$ is the 90th percentile of the standard normal curve.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\nstats.norm.ppf(.9)", "output": "1.2815515655446004", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

Therefore an approximate 80% confidence interval for the population mean $\mu$ is given by "sample mean $\pm ~ 1.28\sigma/\sqrt{n}$".

Let's double check that $2$ is a good choice of $z$ for a 95% interval. The $z$ that we need is the 97.5 percent point:

```py-cell
{"n": 2, "code": "stats.norm.ppf(.975)", "output": "1.959963984540054", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

That's $z = 1.96$, which we have been calling $2$. It's good enough, but $z = 1.96$ is also commonly used for constructing 95% confidence intervals.

[🎥 Confidence Interval for Population Mean](https://www.youtube.com/watch?v=K7juQV1jezw)

### Confidence Interval for Population Mean
Let $\lambda$% be any confidence level. Let $z_\lambda$ be the point such that the interval $(-z_\lambda, ~ z_\lambda)$ contains $\lambda$% of the area under the standard normal curve. In our example above, $\lambda$ was 80 and $z_\lambda$ was 1.28.

Let $p = \lambda/100$ be the value of $\lambda$ converted into a proportion. For example if $\lambda = 80$ then $p = 0.8$. Then

$$
z_\lambda ~ = ~ \Phi^{-1}(p + 0.5(1-p))
$$

because all of the area to the left of $z_\lambda$ is the area $p$ between $z_\lambda$ and $-z_\lambda$ plus the tail to the left of $-z_\lambda$.

If $n$ is large,

$$
p ~ \approx ~
P\big(\mu \in (\bar{X}_{n} - z_{\lambda} \frac{\sigma}{\sqrt{n}}, ~~~ \bar{X}_n + z_\lambda \frac{\sigma}{\sqrt{n}})\big)
$$

The random interval $\bar{X}\_{n} ~ \pm ~ z_{\lambda} \sigma/\sqrt{n}$ is called *an approximate $\lambda$% confidence interval for the population mean $\mu$*. There is about a $\lambda$% chance that this random interval contains the parameter $\mu$.

The only difference between confidence intervals of different levels is the choice of $z_\lambda$ which depends on the level $\lambda$. The other two components are the sample mean and its SD.

### A Data 8 Example Revisited
Let's return to an example very familiar from Data 8: a random sample of 1,174 pairs of mothers and their newborns.

```py-cell
{"n": 3, "code": "# The exact baby.csv from the pinned Data 140 source, packed to fit the cell.\nimport base64\nimport csv\nfrom io import StringIO\nimport zlib\n\npacked = \"\"\"\nc${rrxejHyas2}QgD~+6NEX-7hG9D~V88|(4~&K+SeAg%IMCmlwO8>?FhSpWeHXHpQ>RX`fBMHi{qpM{fB#=U{\n`7}G{`%ABr+@kJw_kt$^-q8O%g=xQ{XhNu_rKjs|Mv5*KYqbK|HB`C#6SM4{vEsW@4x)`!(V>>%YXmf?`Qw-Km\nPZx|MTOQpMF<c`Lx|XZGC3@)KWhG{PUmx_TzW8!oA);0H4`E6^34K`~LRa|3}yB`26QD|93B!O+Rn<=j&6OUWR\n!u-~R^Q{ea#C?yq~No8O17ZP)J|`k=dvPwn<H^pZzzgLjwf{l4TmA1I$WKlm_y>ivr_Dt*)b;9u6CcmAeE@7}u\npyz(dAr@{w6kS|w!X#L!~&ic7ek*l~?K##mX9^KaKzV;rU`(=0?^qJ>=(HQjRBdiPl`rZ{6poGi#f^zx3`0~xb\n1>c|hx%i#E>7w7e+#j{}88fUd-hA<v-o0417wg_+(W~H1d`Isqu1Q~XA9~kEH{&kL>AD%st{0$}#M|HNRbQs#R\n^OMIpK)(fro9b*)BS&ier|7bU!xt~ixIb!*0+;=;g;&%=_Tpz_tE&_vb^_QuK7Tx%iSId_|vV1(I775VgoDTHf\n-(pn>xRZEj-|x0Io1DrR{1hi%q7}Zr721zr~bJeEGR_#Y)x7_XdYe>Aw8*-7fS|VvlRt^~!6o==b+i_&V-szu(\nGtzju@U0J8#oMZJv1cy|@o{jSW&4{c-}<#S3hjzQ~=Mq}@SUV18B2YMH`>%0AUxux~mw2s%L$g$PMO5>=p`HM>\nQ>l-%k=jf=mt!QI+A#ueP8Hc`Q=eKOMt^QcLPOo#<4c}Ro2H$d#o24*wjTU_yU+4b3>SM`ZI25M0BqIPaf*T-a\nd??xg+f3bYDbYb7hk{Zq=0VuL#w*r1p7^gNgiUrnxqQ$BCYb=lO+}YS8@RtdAN-Tt1UQCOHZZdo2?Sd&2WP_Qy\nVxb|`VBhh!fFE^#eq`_2O4{I4C44QorAbVNU`cpi{90en!I|YU;CmDHVt`b(NAiX-~Ht9%MV@Z1!hU-u(eCp16\n={}NRHOkxAfT7U3)AR^x^Od3<{m_1~K4lXy%S-Z!e8X9)a<?_#{5ooQxu{ZELqEcAp1@%pJ}8%xE%{J;q75=@b\nmnlo|!>_?8^VOZciiEd124HZa&%Ie8jTpo}uqg-h}94%fSZ7kGN|K-as^Jq#;W+NY!M(lkU;yzYuZT5`R+A?gM\nz{#-p0gO0p9(9MAj*!`W}o8!Pt>nm}9_ru+(A=ChR$sTi-y4m61_q0zO-eQhJi@%S)FH2EOw(ksHfu_bGpR~!a\nWx=Z5n?TFfcQ5KTXfhZ!2Hv}QVnY9z7WUor3VI%p-;59n=r-FH((~tL*XDEpc6~JZJ&Y$$;$!dcF+X3E9PS{C-\nL>*{&qBjqztVMCgvMUXq0@o^q7z9698n~^v2z2*AKwl{myJ!8y)wScR&?nfi;-E7%L*A3U*>Rl>oL4Zz~(sSKw\n1Iw&<rYfS(GU?#U;eCc;!#R-HTVAZK+29bbr`5u@;52nzk7e%(UJ2Pq^JJM9=$H6!!#-LG;RV6us62q}Ngq+*b\n5%gk6m@Wvl|whS^r#3eY!ZQxxU?bQcitP0#0sCx?s(((t1?McZznW^zg-#MpwjP7ZH}f4-xQ;R+vm$>!G&uW(W\n1srSK5xoL^-PK}m)fde83e-AbU$uz3UWsDC+A<Dg3tV#IpXk>Psz#b6fM<lgFOu;n+_CN<}7@p6xErDoHo5M<4\n<2vp7An+M5DKFYdz!`BW<Gn?|+2h2qf~`T!#=JC*f>Q_wxFwt~>ysA+eFro>QzjbGESHykwq|7Y<Wu+IXlK6k)\n6%Zv8vGv2>Lb5=l~~rEViUv1DdzVjzUAgMXk@LSrtqMp#lR7(<cwAmYQ$d?fN6erTKK6rC_}r!K?_o{2Tt}3N<\nEe>s<`ic?_WClYkZkW5pkSg!d=#J<g%K!W2h-vG$43<6p>j~jY#!y<uKxAFbdTA*+O|S_qdnmj!uT5qvhy{KG}\n+14qv~>e5D?&X{*uX7#=zT=n^M+PtE6#xHi4yv4=`A$VlCB6y}><zs+<MHjJh(;~-@-Y~CTq0b3(HV1Zs8ed*|\nec`)pgzKG*PfXzj7nJ@3XJd3=da~aFZuO9tw$Y#|1DrDq_Y9VDf3}H*FtdI@vk7Y9;C3%EPEf=h4qWDyXsgR(H\ngnf9R;pXgoUw-@D7yq2E_Y?%Wt~$*4b3rbHsFm=N0-9&a5`_V*kVPe!H7+H)X$edeeJcN2FJscarG{WPw_XCq?\nbDl<AAu?<wADRi+rxPY5yVXE#b61fpd2BxBPJ9N%V~0k4+>R4*JSHC8*%Y5{wqNOXqHconQ1p{HA2qDFWtt77=\n{|MTnr-})-%?X#dX)9S6>QhTdK5?p%Pb0n0Yt-rg>5n=wCPlk<TPxLG@Jhylo5S?%t1?K#DyT-*9Vnkno~Jyq;\n)+!MA6)0rrxW0fb~R-#;jpeiC~*3G*nAW<HGBmtjH=m1*<+Xd%4|Nhh1?6d*dmY=&t|e0OJ39s6*7+sjio;ksj\nWa2~{^2u)ZzqdS{L$d!V4F+iS*6)O9t<ts-a9B3rH1#m3XBbO6~UWGI4%;yaC$_oSu5uLY41cQ+y1c=U@OFfUb\nUiXDtsP>{b%xx9$$wfcby?8l=(4tKeDnwKDrKwC%2+?kU3p3U+o3Rp~$fcsZd7m*ev0=~1#-SA)(DdQxVQVRm=\nzZI=6aNglFk=P(pzF+Xl!()*dKT{0ymGS@2n^E|fXTIaQM8|Uq5GxyGQ)n|*l9+_14pXlsWqHiz@aJ@SGUA`h~\naQ5nJlX)2yf=J4{YpG$eS+_Wv(5PnD!;T^;~7v%5ac5;9@RAosjmGvI(=DVg>t%d$)(?6mM5-Vn*9hs?WMRL^y\nS&`~x<*c2qfKYp%tQM;?kxof_fOX<Co18JBAsm`{++t8!~I6ejebYQM@&_XczrneDF2$i)>*6fe(ZA=!NNSgF2\n}kB&rWLRv&H$H-+4vl|I0b+NjxxH<$Lta(8pi#~UAO~=0vH9@m{2<f_%@rP^7$cOA^{6=(Zw7mU%Emc=w6kYLz\nLQ5$OYfI6$d~q{MGHZUb09GtT<TXCL1}%de3a6uojzSJq!pJ71z#Xv@Q-NY4P6cDdZ>ri)=sgEniG%h`U>}2$8\n(&o@=JCK>>dwut-q8W$>PJG+jl8C}9Fu|Zmez|AZ=M+nAX^roQjfkr^z5cq#<EGi8O#`y*Cd+nzIxq?De_(`b7\n?Ce1ao`n@yad1&Ixt6e+bjkpSpuyXDV%A37Dv_YR$IhQ3kpijD8Z;A^kg=(CSWI#!#b7N-~m`y}t$0&i#r?%i?\nLO0oySOzXcwZ5NcPxEdZ#=yE-34L^0B=y+sa6OUzWg+z)}ueBL4k+mX_uiY$e_&~OZe*YOg&MrKMog4_-BysV7\n?j;RJXHC`8mkbz>DN&~bEw%Ei<;ID~~K6-O!QMELBTPICIo`hNt8<Wermo^cyP^idcV(TcqrDO%Ij5Y7g;oCCG\nF5B2)wv-9M9wDBh=qNiNKyb|TGSgcWi(6rUI)@4dLM$u~D+_wSiJdR&CMC+Xd-%0?nf&VK^~h=*XX5+SQ%Bxx3\nLLW<B<kUtpqO3z@1Z5vUhy@@Hi{q#K9Kp7#BD^zwh$a!i(D~GU3rJaNU;fqJh8@tW?r1gxhfci86M{vfSC{3!j\n}4i>lg<C>HbD&nze4>Vb)VNq22sOw_CXeHrB|ADSt9!N*pnkhq8293pAy9r&Th^!=;^ue%}#kNE^5BFEh=d0-0\nW7D<HJ9kXEVE?r#2;^m}Xq@JhCrxX>Zk861pEg9SDE6mhy>^h_)RBxd!%t&z-taMXxkQkp6vlnGVuHYrPr2UTE\n1f2g8i!Fk5M1cncAbeNcWDYIIP!-Rx~ZeUej3>d;ol^hxeV6L2S2bGRnX^WPk*)EFtdt8L=fn~*DR<(_hm0Q;i\ndU^WtwZ~#GQ2vE)|CY&ABu=AxtZ~JNS^!L7dRV39G1MdXbOD&(eHd%Hh!J2c!D5#F<d(xdY4J0^H&W7ImYTr2v\n%{8&2rq#(WKYQ4n`wd(zO!&+TR~&g&&;Kw9m)R3HBQwlM=GVJl{^rQ_hK;#VP-{TaXBrekVmj-%t4QMNwfb-1h\nbmxc-C7ww7qJFHt^A8L_{Q4hjfEW+Y%%%yk)}MLQLeR1}6&KvU3mi>&f=8(yuA)Zw<%l{s?5cHEwbtVm-|6DL^\nzf#=<)KmmQ1bthS>1(~6S3CauTpB}aYMHACa0%A-gH5^AqzQ;B91G(VDlrx-X*t;E``^v=6EtQ^fEjjBOfM2<1\n(Pt6U+;Gm-n-i#h3BbY@{eO0xj3pGbKAYR-HwX%m`&RTJl%xg##s%)P%rcA_Clr2sqo<vsAQ?<X1zgmeNJIn(y\nJ!W0(Aq`()#2v9>rdV3kd;Fj>-OBMDiNL+Jbyt$8$03jP5UR)37M81Uw@|ipMA`&FiA85mEkY!ujc(JdH#O<Hw\nK@~Ptu6{l(k^f{AU-?3V=r1k1oh5lHf6tB!x{<n8Z(qLVOel0p<(*^k}hgd-a2nG-pzV3N#MBH$6`4{m~88cRf\nwB+RM-`eod=V&GL>(G$fJY`qDhDOi#uLM67SUN5q6|JLYFoy2PDi#Y0(tJP6LQzUyHrAXTnF);#RFLbLtuj5L>\n?aG?IV5(Z^)R;ae4^IH^p0Xi)^Gim&7H+#Z{w&E$Hi7HyqxLg4fG<->0{-vX_xC1tW*L}`t8sYHw-L|E=#9d@!\n8>JYZ5WE?B0Wd@VeyuMC1Lsa6Hq>0_bvRF^I86+%8%`sqgjY#TDD~fV-X5ld>8?ixmG5+nW=m*GRab{meCZKHd\nECanGK2<arUp->PjT{YUOz*>_?L8_V7e6(E0it;aIq?p~ZUbw|W{i0(efGd^bq-eo?3~!ByaF>vR6^_476J&Dh\ncW1(9%7k~R-7%^H4#TbNSM7-VQel5sqhx{*?9SmW4-nk5RT}pW4ljPf3F0gdV(*JCM?2A5!-qUZY+}uWr7o^(<\nN{t@Xez6ldiYBHgor2m8hZHxm6qXr5u!Qc#910WUJ0p`R3YsWGxvz4-CrqvUe*GvaV!vnJX>BRDU41vp9W(cOR\nC5tmq+e1}G*h#tJaP70rr^rAllfv>9w&#5s{WEr;E=D@z(ugxn?RaM7=~%ac+IL@@Ct#w3snAaqizvHEwZdyhd\nw<mmM!_ZCmuoS;Rk!WG!M1cqW5m$aibo@RKUB|9?I5)@YgqJf|4jD~z_f5dA=;0*2c31uHCi*^nJgndk4UQ<;q\n^AurxiYk^Z#X>7dS#<M}=qcT0$m}Rm;jE1@;_MnQRsHNSmK+kE1*@1$&KJ?h(bRN1Pr~vdWd`$wuKr%roX|4mn\nqlt6bVlVipmS-|!R(*jv%r-rIxhcWGX|6Gn1X*@ZsK@0O|wz|<JdHTZr<>QTn!A(kh1kWuOfOxsQ_vePpqSQf>\n0Q+5}<C4?ZJMxO5?L?<r;#hB!X7DQPcooTr|cI+$y2Ab|zOu3=plFG+oU)4t5tWqtcikcBqQYg5*BO>Kep-lu3\njlE9>!_&@lBGlTsnh%Gae=0Fc`ju#E?uA*D7~uQ8P!0R5=uV#Y-<0{N<5mCb)@o$4R~0<b)++`7f+vKSy}6HNc\n-sYirpsU1Kmd08P6iB|;MJC~?rMDW{zB*=`Dnqqi+F}2Ny67wOhS0l5cNq6y=m91rWtFB7`%GKu_GHou&gy|{Y\nAQ>XqX)5b*m!zI2>QtVfl%{q~53N2Jkp|gN39ui9M3thbKboatfFf!Ej;rNbcy(Pa8EYxQ=}t8TQsQZj^~AEs9\n~=AQQAjY1)mNDz9PO!$t_h5>#ufDxj&2x<Ch5yMlt%x-Qge2iie&afqiajHTU4m+O1a8({Fj`BBnF%^Qdx{%G<\nY+5jCCMB@Ir8f!*A*lm8ML?g+`9_t!Ad=(J`83w!ndlQVg`9H7apio##MH>Nd&jih55mCK@t!29n88N*<BCSSE\n|~2}IW0fyk1q*}wR6x`Mb+%Pp&NoxvmNc{MjpLEu;=lL>%%6bXcCiwPWHVdU{`^4dKi1Ywh;?cAb8_NK4tS_Oz\n~lBFby3|(JlBn7*R5?ZE*jKk~s`qDt){S=+bT6u_cOSWdhHVja3$b*t0JI@^pS5+c$c(&#q$NkOc)lN{(&t-kW\n)aGnG_GEm03s=8BlrMo`XmbDqXJ~d0LpMpFN3$Y^z*?e-LCdxntx-#$6@)F!a>BC4`S2{G474)XR8O9<9>#;j1\nP7vMe582Xk~f&2^TBG8$=p<FWO!&F9AY42I+Ui;M_5Tu*)7E%VSckixx71!wC?o@S~PF)VLP;FFoek1N;_~zrM\nVVMB^BeRS_V$8*QF6AsKN)bWzMIl$SZ((5iO-Jf<@}_`lin!_j$&bqz@}mFGLQX%u6a}*q<<_Yhz7EnBw&WPv)\nwC`}Ypz+Kg3d>Z!?q7%hAaPlXBwL$j2{<esi^$Ls{wEQkYs+p>13nYZQPM61?AZzB=K!O|q5*US9|d;%dO1Yt^\nU!w&8`5UJ?SiqUEqf`;TZ+qwmQMnI1>aGE(;TV2w*zy?O4N9sie?b!63Vkx%Ospis#GZ%W(Za%pE^Q9zcp5w<m\nD=H(7Jr0NqIW6?*iQxqFsZYbX*tA3spJd^^rAeO?3`3n`*=9tsjZAt8%CQ3bu<NN3+yL6KzQu?hi8r5A7sjHV0\nsT<YB#Av$lbg!L-i=pZK_Y_&BPU`&s0*4{z~+QyL1_-#yv%*e=-tkR0q2zRO3PUDZIyIb$YOh)2DQ6Z25C|qe>\nrU-UB$k6*z1c>1Y?6^Baug@mkf%A>ok&9Oq%bAK=fQP|C{wUHZ2=a5wO)zU*Kr)q3CF*d1(I<Kd1SCb(rbF!yv\nSjOcTvR`$c}_%COonlDl~8u3!UV1m7-8f5puzA*|_ZmNKV-9h#=p>9IT9g^!Rau*4>XreW-+PE+@{SiTYQAZkQ\n6NI`!Onq$5_+D3e=q03Mn@-$g}EpJ&MNaZvQOuK4dH)MJ`Ok?)7g|aae9#rrx?OXVX8-t66kpXj^M*F4HXxg;W\nE_G{bbTUXk-#+}|-*n7xdi++YVx@O;+!Btpl&>Z1*m#;tG0}+3r?gAbX%k~u&tWEkcZ<*}_dK_sJd>2XGIcSNQ\ncPr0^4uB?1UtDkt1pX8@z)%%?)|D)RFGzg9A3_po+aO=mdWg&pjYbYK4&RM`v`wc_cP+x(!57|lPgbBE9OXo8%\nt2SC#RSOH)mW{G*qr)jOpG!5ts(nz|wyV2wQOa&LFCBaBgplyLseK^XPO|M%9MQ_U+p|qRay?L5#xehqOWRnJF\nGu{98vgBaT6SGuJIeWledjYwxLMcxCcgpBrMw6ftv)h#xE2`gC%2U{)COc<{=w^9@Gqafd3urVj72qgMj$)?y>\nXql&O`ThBdUVyLkpG41Bc^5)9i*bdhACVS<8xG>8~e|QWpjU69BXp6@xBXFVFg;$^fJ3<Sizfk^x@l){645@P3\nv~Y<a^+o|1mk$1WK0)i{1Ql^^JhJ#T>%9Cdq_0s%ftOK9<ocQ*nc{Y>6g(vnF5A7v>(5~YOpU|zta9fh*W3xFA\nd#WTGW2(?`D7m@2t^g6BL;F%Hr^LlxTyJXRH{W3M5CMC4R*#(Gj84?K$Dq_D)abEN7_7tW}vB<Bl7M#P!=e9kq\nc%jlI0U$%6C?V!Fr}2$QlW65OL6g?b<N~-eqO<tCx*x64=(CgC`o_rSq$#LNd^NC6E4Aql?p24?bfnhLVkA|A(\n#;gpl8-xpYmrL_*_<sZbL0d}V{pvPmK%>70}v=19T<Pd#kSvx#WzW}c~}r93viZ%`Mw7u@Sp)^*o6#8Z<%wD9#\nA_o0JstoHQsg`$QHF4r_S=3_%i!aa*>XtGLqnG*bAL;80IOXdf69%YqNtl&K}l4Yq9!W;pYL3EQ+FkvKE4-Og8\n#kwTsub!OL2klY3fl<}uH-6Ykv4XlryhV~XGY?l9vS)Y501ERR4z1bw0QynfJk|p{qMlB4{JEYST71yQ#=-M_)\nb^ePtkVYZP?cjSFOHWKVL+GGBof39f9ac-!;xK~@qMK1=a~~1=d#*M`n4?sJUht4>J*VQG3;^nvz{cHd*vL`RD\n&0`>dA6()O{RnO+T}^Hdq=2KrRsE9PCA$rm^yt{mTv(Q4-=vsdnDE3OOW<*LOr=5VWqCc&0P2xUaqwCocuVBiy\ncR17P)qAwN<8LDms9W)R^C{K7hmEM}+tF2k}b6dfQ^GTx4AjF8MU&j-lq1Zl}5&`ofnNXvCMNa4Q?5!;?Jmj!R\n<R}a-Nk%L!tgJw3LlLUlTn#z>PLkFprVLtUSyM_b}TbJWPpQu|Wu*Ek?C%>R?bOI0gV42SOP&@xoLPGR!(UW!b\n`ruqHLLv($42R&=M$s9CR;l)^&YfROhR%MvRX<DCGmCiGg`qrJvRMqaN8p0q4(m6D$%hqEvFUzXkrmHz1ql#Ub\n9{)_+wt$)(ABB#IO{yO^?6eff9AKmk(2>Tp-79&oeYzG4*)O4Xf;i$vkB+H%K1^zV?N+Rutj@jFQl7Lo|)-pRA\n)@Lg}VTCtE44D)b&kVffMzSg*nwqptm%XBLdR8kC9aBmVr`VQ3usGAHyOkIG(+!M^s1fbGlW`amujoSaN8-USR\nBcR%0>gqg<)j1=(mbO=3bU#@q*`9uGNbIyq_ki<S_f9lBH6ct+9sc!X3s)WF&e+h%NU^2|{@n^4dCe2;MLA}`@\n>4naU>sQY{NoQc9ylUpZf6;e1_7UhCyYF!-Ta5)V$%kYf=qM-L-4oA^nD#(w?xqE`Ba_mrIHeeY|7R7yf=s|l)\nb|psTtmH5^rtDls#wnGRtocz+I-S6`3|OVU^-*(o&l_^+n}DAh&1N|5<)11&jQR}O!$?(gI)XwPx2e%xicutqQ\nP-pV-qV6t{{+F#^sPEZ>#lf+xgJ(7L<vNT<vFA%T0~5XryMd!4F{R!iIt@M*-V6oZl1)*XCjUpg-0`Mi|ODrr7\n>EX0$7pc3qj9C@L3KxH0(cTl2eex{2w}kLfU<ue^QNtNKl6|>(aM}tN<=LR`X1~S8e~5+~6^GwMI<7r~sqJoyT\n(7kuSW!Q+-0Y1v{2%<xAiqY>u7IDi}+Kf_UWe?YHPaXX@LmssSe)rpX=S&S-kX^Gf&9!QG%gD3pn0Fe5lavnB+\n@<XV`G>3RB<m00xic$&cxT(F<Hvl7ob40(Zjy7DeHj`^Sszr)^KPJFp{?FI{Ka93PjAV`BJW@?VY1+U)Ci!;HJ\na>5yy#1vb<<~eiFCLV04y@Q!unweMe@=4xAI<aXKqTQTMce7Gh!^0BNhQvBHTenysBr&4~UQN^(HDEt{joG!4V\ni^l#c(XX-GnCS`-$MPyPq(9#)(R2-{MM*ovpTBA;Dr%GX5v#D1>@8>q4ya=zK^<^3qdn3bG^mRw15P$>nEp+CT\nioiVd&;los`Y%;ZrBcsqzs;fElTV$Qz7&+F8pxWidIcBH}g{)k%e^Ro!k8KzZX(1pW0<XCjj~Yyi0CB)%mfos{\non8hJ$yZpUdmUBtaVai{}A_Ud-dgNyYV<6c3KHAEFZu(9R|<!bX1sp2}?BQ|oLAei;wLtjNm=<<*$7{`tso*k@\n3B=<G<TTlj8nl{jFE99)N_bhsme{)}YA2%%ots)5Zbj%%GNu*97>p$!uXYTIkU3RFB39kK6lOC9k(u^`n-GCBB\nP9xBI045__amB|_LfpGBLYK6spa)LSz$(4GZ^h0yPU2+v#)0}T&79wW!o87gRsW*R^VW6enx$LrAF-{}<-Cgb#\n7lh_NTSBYGnRTPI|Pp))pq`OiO#VW93F<BTA#;YjztPumH9oNgvp?C#Emg@Gq|en`N3EpSN-))WvozCN#fr>@k\nrp*?6=W>pEe)dgau7}Il=8`OjGp1C;uxgSo8L7pKoc12Z0&1ZL=&6D;k<--23C%(3OHM62?JJ0*bl6Pw^MtHCO\n$T5=xG&O?s^_PfgX=vO}JA@BSYa$8}i\n\"\"\"\ncsv_text = zlib.decompress(base64.b85decode(\"\".join(packed.splitlines()))).decode()\n\nreader = csv.reader(StringIO(csv_text, newline=\"\"))\ncolumns = next(reader)\nbaby = [tuple(value if value in (\"True\", \"False\") else int(value) for value in row) for row in reader]", "output": "", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

```py-cell
{"n": 4, "code": "print(\", \".join(columns))\nbaby[:10]", "output": "Birth Weight, Gestational Days, Maternal Age, Maternal Height, Maternal Pregnancy Weight, Maternal Smoker\n[(120, 284, 27, 62, 100, 'False'), (113, 282, 33, 64, 135, 'False'), (128, 279, 28, 64, 115, 'True'), (108, 282, 23, 67, 125, 'True'), (136, 286, 25, 62, 93, 'False'), (138, 244, 33, 62, 178, 'False'), (132, 245, 23, 65, 140, 'False'), (120, 289, 25, 62, 125, 'False'), (143, 299, 30, 66, 136, 'True'), (140, 351, 27, 68, 120, 'False')]", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

The third column consists of the ages of the mothers. Let's construct an approximate 95% confidence interval for the mean age of mothers in the population. We did this in Data 8 using the bootstrap, so we will be able to compare results.

We can apply the methods of this section because our data come from a large random sample.

```py-cell
{"n": 5, "code": "ages = np.array([row[columns.index(\"Maternal Age\")] for row in baby])\nsamp_mean = ages.mean()\nsamp_mean", "output": "27.228279386712096", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

```py-cell
{"n": 6, "code": "n = len(ages)\nn", "output": "1174", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

The observed value of $\bar{X}_n$ in the sample is 27.23 years. We know that $n = 1174$, so all we need is the population SD $\sigma$ and then we can complete our calculation.

But of course we don't know the population SD $\sigma$. We only have a sample.

As data scientists, we are used to lifting ourselves by our own bootstraps. Notice that the SD of the sample mean is $\sigma/\sqrt{n}$. If we estimate $\sigma$ by the SD of the data, there will be some error in the estimate but the error will be divided by $\sqrt{n}$ and therefore won't have much effect.

That means we can use "sample SD divided by $\sqrt{n}$" as an estimate of $\sigma/\sqrt{n}$.

The sample SD, our estimate of $\sigma$, is about 5.82 years.

```py-cell
{"n": 7, "code": "sigma_estimate = np.std(ages)\nsigma_estimate", "output": "5.815360404190897", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

An approximate 95% confidence interval for the mean weight of mothers in the population is $(26.89, 27.57)$ years.

```py-cell
{"n": 8, "code": "sd_sample_mean = sigma_estimate / np.sqrt(n)\nci_95_pop_mean = samp_mean + 1.96*np.array([-1,1])*sd_sample_mean\nci_95_pop_mean", "output": "array([26.8956209, 27.5609379])", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

No bootstrapping required!

[🎥 Estimating the SD of the Sample Mean](https://www.youtube.com/watch?v=iPnAPZQgjkA)

Now let's compare our interval to the interval we got in Data 8 by using the bootstrap percentile method. Here is the function `bootstrap_mean` from Data 8.

```py-cell
{"n": 9, "code": "def bootstrap_mean(values, repetitions, rng):\n    draws = rng.choice(values, size=(repetitions, len(values)), replace=True)\n    means = draws.mean(axis=1)\n    return means, np.percentile(means, [2.5, 97.5])", "output": "", "figure": null, "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

Let's construct a bootstrap 95% confidence interval for the population mean. We will use 5000 bootstrap samples as we did in Data 8.

```py-cell
{"n": 10, "code": "rng = np.random.default_rng(140)\nbootstrap, interval = bootstrap_mean(ages, 5000, rng)\nplt.hist(bootstrap, bins=20, density=True)\nplt.axvspan(*interval, alpha=0.25, color=\"gold\")\nprint(f\"Approximate 95% confidence interval for population mean: {interval[0]:.2f} to {interval[1]:.2f}\")", "output": "Approximate 95% confidence interval for population mean: 26.89 to 27.56", "figure": "/source-figures/d140-ch14-s06-cell10.png", "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

The bootstrap confidence interval is essentially identical to the interval (26.89, 27.57) that we got by using the normal approximation.

As we did in Data 8, let's observe that the distribution of maternal ages in the sample is far from normal:

```py-cell
{"n": 11, "code": "plt.hist(ages, bins=10, density=True)\n_ = plt.xlabel(\"Maternal Age\")", "output": "", "figure": "/source-figures/d140-ch14-s06-cell11.png", "page": "d140-ch14-the-central-limit-theorem/14.6"}
```

But the empirical distribution of the sample mean, displayed as the output of the previous cell, is roughly bell shaped. That is because the probability distribution of the mean of the large sample *is* approximately normal by the Central Limit Theorem, even though the distribution of the population is skewed.

**Note on the bootstrap**

Why did we use the bootstrap for creating confidence intervals in Data 8, if the intervals can be calculated as simply as in this section?

The reason is that the methods of this section apply only to confidence intervals for the population mean, based on large i.i.d. samples. If you want to estimate a population median instead, as we did in Data 8, then the simple method above doesn't work. The calculation and estimation of the SD is harder. But the bootstrap takes care of that for us by using resampling to find the variability in our estimates. It allows us to construct confidence intervals in some situations where theoretical methods are intractable.

The bootstrap is a powerful process. However, if all we are doing is estimating a population mean, the methods of this section are simpler.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.6 Confidence Intervals, rev 251e102.*

## 14.7 Exercises

> [!quiz] Exercise 1
> A non-negative integer valued random variable $X$ has probability generating function given by $G(s) = 0.4s + 0.3s^3 + 0.3s^5$ for all $s$.
>
> (a) Find the distribution of $X$.
>
> (b) Find the probability generating function of $2X$.
>
> (c) Find the probability generating function of $X+Y$ where $Y$ is independent of $X$ and has the same distribution as $X$.
>
> (d) Use the result of Part (c) to find the distribution of $X+Y$.

> [!quiz] Exercise 2
> My friend and I gamble on rolls of a die. Each time the die is rolled,
>
> - my friend gives me a dollar if the number of spots is five or six,
> - I give my friend a dollar if the number of spots is one or two,
> - and no money changes hands if the number of spots is three or four.
>
> If we play this game $400$ times, approximately what is the chance that my net gain is more than $20$ dollars?

> [!quiz] Exercise 3
> Sketch the rough shape of the distribution of the proportion of heads in $400$ tosses of a coin. Find the numerical values of the expectation and the SD and mark them appropriately on your sketch.

> [!quiz] Exercise 4
> Sketch the rough shape of the Poisson $(625)$ distribution and explain your choice. Find the numerical values of the expectation and SD and mark them appropriately on your sketch.

> [!quiz] Exercise 5
> Let $A_n$ be the average of an i.i.d. random sample of size $n$ drawn from a population that has mean $100$ and SD $2$.
>
> (a) What can you say about the value of $P(A_n \text{ is in the interval } 100 \pm 2)$ if $n = 4$?
>
> (b) What can you say about the value of $P(A_n \text{ is in the interval } 100 \pm 0.2)$ if $n = 400$?

> [!quiz] Exercise 6
> In the old days, the SD of the General Math SAT scores remained quite steady at around $100$ points every year while the mean fluctuated. In such a situation, how large should an i.i.d. sample of scores be so that you can be about $95\%$ confident of estimating the population mean score in a particular year correct to within $1$ point?

> [!quiz] Exercise 7
> Ages in a large population have an average of $30$ years and a standard deviation of $20$ years. Two people are sampled randomly from the population.
>
> (a) Could the distribution of ages in the population be roughly normal? Explain.
>
> (b) Explain why the ages of the two sampled people are essentially independent of each other.
>
> (c) Find upper and lower bounds for the probability that the ages of the two sampled people differ by at least $60$ years.

> [!quiz] Exercise 8
> Use probability theory to show that as $n \to \infty$,
>
> $$
> e^{-n} \big( 1 + \frac{n}{1!} + \frac{n^2}{2!} + \cdots + \frac{n^n}{n!} \big) ~ \to ~ \frac{1}{2}
> $$

*Source: Adhikari & Pitman, Data 140 Textbook, §14.7 Exercises, rev 251e102.*
