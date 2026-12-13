# Chapter 21: The Beta and the Binomial

## The Beta and the Binomial

Connections between the beta and binomial families have acquired fundamental importance in machine learning. In the previous chapter, you began to see some of these connections. In this chapter we will generalize those observations.

The experiment that we will study has two stages.
- Pick a value of $p$ according to a beta distribution
- Toss a coin that lands heads with the chosen probability $p$

We will see how the posterior distribution of the chance of heads is affected by the prior and by the data. After observing the results of $n$ tosses, we will make predictions about the next toss. We will find the unconditional distribution of the number of heads in $n$ tosses of our random coin and examine the long run behavior of the proportion of heads.

In labs, you will apply this theory to study a model for clustering when the number of possible clusters is not known in advance.

*Source: Adhikari & Pitman, Data 140 Textbook, The Beta and the Binomial, rev 251e102.*

## 21.1 Updating and Prediction

Let $X$ be a random variable with a beta density. Given $X=p$, toss a $p$-coin $n$ times and observe the number of heads. Based on the number of heads, we are going to:
- Identify the posterior distribution of $X$
- Predict the chance of heads on the $(n+1)$st toss

### Beta Prior
For positive integers $r$ and $s$, we derived the beta $(r, s)$ density

$$
f(x) = \frac{(r+s-1)!}{(r-1)!(s-1)!} x^{r-1}(1-x)^{s-1}, ~~~ 0 < x < 1
$$

by studying order statistics of i.i.d. uniform $(0, 1)$ random variables. The beta family can be extended to include parameters $r$ and $s$ that are positive but not integers. This is possible because of two facts that you have observed in exercises:
- The Gamma function is a continuous extension of the factorial function.
- If $r$ is a positive integer then $\Gamma(r) = (r-1)!$.

For fixed positive numbers $r$ and $s$, not necessarily integers, the beta $(r, s)$ density is defined by

$$
f(x) =
\frac{\Gamma(r+s)}{\Gamma(r)\Gamma(s)} x^{r-1}(1-x)^{s-1}, ~~~ 0 < x < 1
$$

We will not prove that this function integrates to 1, but it is true and should be believable because we have seen it to be true for integer values of the parameters.

To simplify notation, we will denote the constant in the beta $(r, s)$ density by $C(r, s)$.

$$
C(r, s) ~ = ~ \frac{\Gamma(r+s)}{\Gamma(r)\Gamma(s)}
$$

so that the beta $(r, s)$ density is given by $C(r, s)x^{r-1}(1-x)^{s-1}$ for $x \in (0, 1)$.

Beta distributions are often used to model random proportions. In the previous chapter you saw the beta $(1, 1)$ distribution, better known as the uniform, used in this way to model a randomly picked coin.

You also saw that given that we know the value of $p$ for the coin we are tossing, the tosses are independent, but when we don't know $p$ then the tosses are no longer independent. For example, knowledge of how the first toss came out tells us something about $p$, which in turn affects the probabilities of how the second toss might come out.

We will now extend these results by starting with a general beta $(r, s)$ prior for the chance that the coin lands heads.

### The Experiment
Let $X$ have the beta $(r, s)$ distribution. This is the prior distribution of $X$. Denote the prior density by $f_X$. Then

$$
f_X(p) ~ = ~ C(r, s)p^{r-1}(1-p)^{s-1}, ~~~~ 0 < p < 1
$$

Given $X = p$, let $I_1, I_2, \ldots$ be i.i.d. Bernoulli $(p)$. That is, given $X = p$, toss a $p$-coin repeatedly and record the results as $I_1, I_2, \ldots$.

Let $S_n = I_1 + I_2 + \cdots + I_n$ be the number of heads in the first $n$ tosses. Then the conditional distribution of $S_n$ given $X = p$ is binomial $(n, p)$. It gives you the likelihood of the observed number of heads given a value of $p$.

[🎥 Conjugate Priors](https://www.youtube.com/watch?v=NBySphqHwvw)

### Updating: The Posterior Distribution of $X$ Given $S_n$
Before running the experiment, our prior opinion is that $X$ has the beta $(r, s)$ distribution. To update that opinion after we have tossed $n$ times and seen the number of heads, we have to find the posterior distribution of $X$ given $S_n = k$.

As we have seen, the posterior density is proportional to the prior times the likelihood. For $0 < p < 1$,

$$
\begin{align*}
f_{X \vert S_n=k} (p) ~ &\propto ~ {C(r, s) p^{r-1}(1-p)^{s-1} \cdot \binom{n}{k} p^k (1-p)^{n-k}}\\ \\
&\propto ~ p^{r+k-1}(1-p)^{s + (n-k) - 1}
\end{align*}
$$

because $C(r, s)$ and $\binom{n}{k}$ do not involve $p$.

You can see at once that this is the beta $(r+k, s+n-k)$ density:

$$
f_{X \mid S_n = k} (p) ~ = ~ C(r+k, s+n-k) p^{r+k-1}(1-p)^{s + n - k - 1}, ~~~ 0 < p < 1
$$

This beta posterior density is easy to remember. Start with the prior; update the first parameter by adding the observed number of heads; update the second parameter by adding the observed number of tails.

### Conjugate Prior
The prior distribution of the probability of heads is from the beta family. The posterior distribution of the probability of heads, given the number of heads, is another beta density. The beta prior and binomial likelihood combine to result in a beta posterior. The beta family is therefore called a *family of conjugate priors* for the binomial distribution: the posterior is another member of the same family as the prior.

### MAP Estimate: Posterior Mode
The MAP estimate of the chance of heads is the mode of the posterior distribution. If $r+k$ and $s+n-k$ are both greater than 1 then the mode of the posterior distribution of $X$ is

$$
\frac{r+k-1}{r+s+n-2}
$$

[🎥 Prediction](https://www.youtube.com/watch?v=h7FmqsTfSKY)

### Posterior Mean
The posterior mean of $X$ given $S_n = k$ is the expectation of the beta posterior distribution, which for large $n$ is not far from the mode:

$$
E(X \mid S_n = k) ~ = ~ \frac{r+k}{r+s+n}
$$

Let's examine this result in an example. Suppose the prior distribution of $X$ is beta $(5, 3)$, and thus the prior mean is $E(X) = 5/8 = 0.625$.  Now suppose we are given that $S_{100} = 70$. Then the posterior distribution of $X$ given $S_{100} = 70$ is beta $(75, 33)$ with mean $75/108 = 0.694$.

The graph below shows the two densities along with the corresponding means. The red dot is at the observed proportion of heads.

Run the cell again, keeping $r = 5$ and $s = 3$ but changing $n$ to 10 and $k$ to 7, then again changing $n$ to 1000 and $k$ to $700$. The observed proportion is 0.7 in all cases. Notice how increasing the sample size concentrates the prior around 0.7. We will soon see the reason for this.

Also try other values of the parameters as well as $n$ and $k$, including values where the observed proportion is quite different from the mean of the prior.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\n\n# Prior parameters and observed counts. Edit these four values.\nr, s, n, k = 5, 3, 10, 7\np = np.linspace(0, 1, 201)\nplt.plot(p, stats.beta.pdf(p, r, s), label=\"Prior\")\nplt.plot(p, stats.beta.pdf(p, r+k, s+n-k), label=\"Posterior\")\nplt.scatter([r/(r+s), (r+k)/(r+s+n), k/n], [0,0,0], label=\"Means and observed fraction\")\nplt.legend()\n_ = plt.xlabel(\"$p$\")", "output": "", "figure": "/source-figures/d140-ch21-s01-cell1.png", "page": "d140-ch21-the-beta-and-the-binomial/21.1"}
```

You can see how the data dominate the prior. The posterior distribution is concentrated around the posterior mean. The prior mean was 0.625, but given that we got 70 heads in 100 tosses, the posterior mean is 0.694 which is very close to the observerd proportion 0.7.

The formula for the posterior mean shows that for large $n$ it is likely to be close to the observed proportion of heads. Given $S_n = k$, the posterior mean is

$$
E(X \mid S_n = k) ~ = ~ \frac{r + k}{r + s + n}
$$

Therefore as a random variable, the posterior mean is

$$
E(X \mid S_n) ~ = ~ \frac{r + S_n}{r + s + n}
$$

As the number of tosses $n$ gets large, the number of heads $S_n$ is likely to get large too. So the value of $S_n$ is likely to dominate the numerator, and $n$ will dominate the denominator, because $r$ and $s$ are constants. Thus for large $n$, the posterior mean is likely to be close to $S_n/n$.

### Prediction: The Distribution of $S_{n+1}$ Given $S_n$
As you saw in the previous chapter, the chance that a random coin lands heads is the expected value of its random probability of heads. Apply this to our current setting to see that

$$
P(S_1 = 1) ~ = ~ P(\text{first toss is a head}) ~ = ~ E(X) ~ = ~ \frac{r}{r+s}
$$

Now suppose that we have the results of the first $n$ tosses, and that $k$ of those tosses were heads. Given that $S_n = k$, the possible values of $S_{n+1}$ are $k$ and $k+1$. We can now use our updated distribution of $X$ and the same reasoning as above to see that

$$
P(S_{n+1} = k+1 \mid S_n = k) ~ = ~ P(\text{toss } n+1 \text{ is a head} \mid S_n = k)
~ = ~ E(X \mid S_n = k) ~ = ~ \frac{r+k}{r + s + n}
$$

We can work out $P(S_{n+1} = k \mid S_n = k)$ by the complement rule. We now have a transition function. Given that $S_n = k$, the conditional distribution of $S_{n+1}$ is given by

$$
S_{n+1} =
\begin{cases}
k ~~~~~~~~ \text{ with probability } (s + n - k)/(r + s + n) \\
k+1 ~~ \text{ with probability } (r+k)/(r + s + n)
\end{cases}
$$

In other words, given the results of the first $n$ tosses, the chance that Toss $n+1$ is a tail is proportional to $s$ plus the number of failures. The chance that Toss $n+1$ is a head is proportional to $r$ plus the number of successes.

You can think of the sequence $\{ S_n: n \ge 1 \}$ as a Markov chain, but keep in mind that the transition probabilities are not time-homogenous – the formulas involve $n$.

*Source: Adhikari & Pitman, Data 140 Textbook, §21.1 Updating and Prediction, rev 251e102.*

## 21.2 The Beta-Binomial Distribution

As in the previous section, let $X$ have the beta $(r, s)$ prior, and given $X = p$ let the $S_n$ be the number of heads in the first $n$ tosses of a $p$-coin.

All the calculations we carried out in the previous section were under the condition that $S_n = k$, but we never needed to find the probability of this event. It was part of the constant that made the posterior density of $X$ integrate to 1.

We can now find $P(S_n = k)$ by writing the posterior density in two ways:

- By recalling that it is the beta $(r+k, s+n-k)$ density:

$$
f_{X \vert S_n=k} (p) ~ = ~ C(r+k, s+n-k)p^{r+k-1}(1-p)^{s+n-k-1}, ~~~~ 0 < p < 1
$$

- By using Bayes' Rule:

$$
f_{X \vert S_n=k} (p) ~ = ~ \frac{C(r, s) p^{r-1}(1-p)^{s-1} \cdot \binom{n}{k} p^k (1-p)^{n-k}}{P(S_n = k)}, ~~~~ 0 < p < 1
$$

Now equate constants:

$$
\frac{C(r, s) \binom{n}{k}}{P(S_n = k)} ~ = ~ C(r+k, s+n-k)
$$

### Beta-Binomial Probabilities

So for $k$ in the range 0 through $n$,

$$
P(S_n = k) ~ = ~  \binom{n}{k} \frac{C(r, s)}{C(r+k, s+n-k)}
$$

where $C(r,s)$ is the constant in the beta $(r, s)$ density, given by

$$
C(r, s) ~ = ~ \frac{\Gamma(r+s)}{\Gamma(r)\Gamma(s)}
$$

That's not as awful as it looks. A better way to think of the formula is

$$
P(S_n = k) ~ = ~ \binom{n}{k} \frac{\text{constant in the prior beta}}{\text{constant in the posterior beta given }k \text{ heads in } n \text{ tosses}}
$$

This discrete distribution is called the *beta-binomial* distribution with parameters $r$, $s$, and $n$. It is the distribution of the number of heads in $n$ tosses of a coin that lands heads with a probability picked according to the beta $(r, s)$ distribution.

[🎥 Number of Heads (Uniform Prior)](https://www.youtube.com/watch?v=_cc2xuBG6tY)

One $(r, s)$ pair is particularly interesting: $r = s = 1$. That's the case when $X$ has the uniform prior. The distribution of $S_n$ reduces to

$$
P(S_n = k ) ~ = ~ \frac{n!}{k!(n-k)!} \cdot \frac{1!}{0!0!} \cdot \frac{k!(n-k)!}{(n+1)!} ~ = ~ \frac{1}{n+1}
$$

There's no $k$ in the answer! The conclusion is that if you choose $p$ uniformly between 0 and 1 and toss a $p$-coin $n$ times, *the distribution of the number of heads is uniform* on $\{ 0, 1, 2, \ldots, n\}$.

If you choose $p$ uniformly between 0 and 1, then for the conditional distribution of $S_n$ given that $p$ was the selected value is binomial $(n, p)$. But the unconditional distribution of $S_n$ is uniform.

### Checking by Integration
If you prefer, you can find the distribution of $S_n$ directly, by conditioning on $X$.

$$
\begin{align*}
P(S_n = k) ~ &= \int_0^1 P(S_n = k \mid X = p)f_X(p)dp \\ \\
&= ~ \int_0^1 \binom{n}{k} p^k(1-p)^{n-k}C(r, s)p^{r-1}(1-p)^{s-1}dp \\ \\
&= ~ \binom{n}{k} C(r, s) \int_0^1 p^{r+k-1}(1-p)^{s+n-k-1} dp \\ \\
&= ~ \binom{n}{k} C(r, s) \frac{1}{C(r+k, s+n-k)}
\end{align*}
$$

### Expectation
Given $X = p$, the conditional distribution of $S_n$ is binomial $(n, p)$. Therefore

$$
E(S_n \mid X = p) ~ = ~ np
$$

or, equivalently,

$$
E(S_n \mid X) ~ = ~ nX
$$

By iteration,

$$
E(S_n) ~ = ~ E(nX) ~ = ~ nE(X) ~ = ~ n\frac{r}{r+s}
$$

The expected proportion of heads in $n$ tosses is

$$
E\big( \frac{S_n}{n} \big) ~ = ~ \frac{r}{r+s}
$$

which is the expectation of the prior distribution of $X$.

In the next section we will examine the long run behavior of this random proportion.

### Endnote
The unconditional probability $P(S_n = k)$ appeared in the denominator of our calculation of the posterior density of $X$ given $S_n$. Because of the simplifications that result from using conjugate priors, we were able to calculate the denominator in a couple of different ways. But often the calculation can be intractable, especially in high dimensional settings. Methods of dealing with this problem are covered in more advanced courses.

*Source: Adhikari & Pitman, Data 140 Textbook, §21.2 The Beta-Binomial Distribution, rev 251e102.*

## 21.3 Long Run Proportion of Heads

Fix $p$ for now, and consider a sequence of i.i.d. Bernoulli $(p)$ trials $I_1, I_2, \ldots$. By the Weak Law of Large Numbers, the proportion of successes is likely to be close to $p$ in the number of trials is large. But something even stronger is true, and is known as the Strong Law: with probability 1, the sample proportion converges to $p$.

Establishing the Strong Law is beyond the scope of this course, but we can easily visualize the result by simulation.

We will start with the function `binomial_proportion` that takes $p$ and $n$ as its arguments and returns an array consisting of the sequence $\{ \frac{S_k}{k}: k = 1, 2, \ldots, n\}$ where $S_k = I_1 + I_2 + \cdots + I_k$. That's the sequence of the proportions of heads in trials 1 through $n$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nrng = np.random.default_rng(140)\n\ndef binomial_proportions(p, n):\n    bernoulli = rng.binomial(1, p, size=n)\n    return np.cumsum(bernoulli)/np.arange(1,n+1)", "output": "", "figure": null, "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

```py-cell
{"n": 2, "code": "sample = binomial_proportions(0.5,4)\nsample", "output": "array([1.  , 1.  , 1.  , 0.75])", "figure": null, "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

The array above is the sequence of proportions of heads in 4 tosses of a fair coin. See if you can work out the corresponding sequence of heads and tails.

The function `plot_binomial_proportions` plots the proportions. Its first argument is an array of values of $p$ and its second is the number of trials. For each value of $p$ in the array, the function runs $n$ i.i.d. Bernoulli $(p)$ trials, computes the proportions of successes using `binomial_proportions`, and plots them againt the trial numbers $k = 1, 2, \ldots , n$.

We will call each of the plots a *path* of the observed proportions.

```py-cell
{"n": 3, "code": "def plot_binomial_proportions(p_array, n):\n    for p in p_array:\n        plt.plot(np.arange(1, n+1), binomial_proportions(p, n), lw=2)\n    plt.ylim(-0.05, 1.05)\n    plt.xlabel('$k$')\n    plt.title('Proportion of Successes in $k$ Trials');", "output": "", "figure": null, "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

Let's use `plot_binomial_proportions` to simulate two sets of 1000 fair coin tosses and keep track of the proportion of heads.

```py-cell
{"n": 4, "code": "probabilities = np.array([0.5, 0.5])\nplot_binomial_proportions(probabilities, 1000)", "output": "", "figure": "/source-figures/d140-ch21-s03-cell4.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

The paths fluctuate when the number of trials is low, but settle down to very near 0.5 as the number of trials increases.

If you are wondering why $p$ has to be entered as an array instead of just one number, be patient for a bit. Generate 10 paths of the proportions of sixes in 1000 rolls of a die, by first creating an array of 10 values of $p$, each of which is 1/6.

```py-cell
{"n": 5, "code": "probabilities = np.full(10, 1/6)\nplot_binomial_proportions(probabilities, 1000)", "output": "", "figure": "/source-figures/d140-ch21-s03-cell5.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

These paths level off at $1/6$.

In general, the proportions of heads converge to the fixed value of $p$.

### Randomizing $p$
Now let's choose the initial $p$ at random. We'll start with a simple prior and pick $p$ to be either 0.2 or 0.7 with chance 1/2 each.

The process then becomes:
- Choose a value of $p$ uniformly from 0.2 and 0.7.
- With that chosen value of $p$, toss a $p$-coin and keep track of the proportion of heads.

To generate paths of this process, we have to start with a random choice of $p$. This is why we have been specifying the values of $p$ as an array. The length of the array is the number of paths to plot.

Here are 10 paths. Notice how `np.random.choice` is being used to pick $p$. You have used this method in your labs.

```py-cell
{"n": 6, "code": "probabilities = rng.choice([0.2, 0.7], size=10)\nplot_binomial_proportions(probabilities, 1000)", "output": "", "figure": "/source-figures/d140-ch21-s03-cell6.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

Now you can see about half the paths settling down at 0.2 and the other half at 0.7. This makes sense: about half the time, the chosen value of $p$ will be 0.2, and those paths will settle at 0.2 as we saw in the earlier examples. The other half of the time, the chosen $p$ will be 0.7 and the corresponding paths will settle at 0.7

What you have observed is that **if $n$ is large, the distribution of the observed proportion at time $n$ is close to the prior distribution of $p$.**

### Beta Prior
Suppose we start with the uniform prior. As in the previous section, we let $X$ be uniform on $(0, 1)$, and given $X = p$ we run i.i.d. Bernoulli $(p)$ trials. Here are 10 paths of this process, consisting of 1000 trials each. Remember that the uniform $(0, 1)$ distribution is the same as beta $(1, 1)$.

```py-cell
{"n": 7, "code": "probabilities = rng.beta(1,1,size=10)\nplot_binomial_proportions(probabilities, 1000)", "output": "", "figure": "/source-figures/d140-ch21-s03-cell7.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

Look at the right edge of the graph. That's a sample of 10 points from the distribution of the sample proportion of successes in 1000 trials. Run the cell a few times and you should see that the distribution looks roughly uniform.

Indeed, from bottom to top you are essentially seeing the order statistics of 10 i.i.d. uniform $(0, 1)$ random variables.

Here are 15 paths of the proportion of successes when the probability of success is picked according to the beta $(2, 8)$ distribution.

```py-cell
{"n": 8, "code": "probabilities = rng.beta(2,8,size=15)\nplot_binomial_proportions(probabilities, 1000)", "output": "", "figure": "/source-figures/d140-ch21-s03-cell8.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

The graph below shows the beta $(2, 8)$ density. The bulk of the probability is over the interval 0 to 0.6, consistent with where the paths end up in the graph above.

```py-cell
{"n": 9, "code": "x = np.linspace(0,1,101)\ny = stats.beta.pdf(x,2,8)\nplt.plot(x,y)\nplt.xlabel(\"$x$\")\n_ = plt.title(\"Beta $(2, 8)$ Density\")", "output": "", "figure": "/source-figures/d140-ch21-s03-cell9.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

### Beta Prior, Beta Limit
What the graphs in this section demonstrate is that the distribution of the long run proportion of successes is the same as the prior distribution of the chance of success.

If the prior distribution is beta $(r, s)$, the limit distribution of the proportion of successes will be beta $(r, s)$ also.

Here is a simulation that confirms this. It consists of 10,000 repetitions of the following process:
- Pick $p$ from the beta $(2, 8)$ density.
- Toss a $p$-coin 1000 times and record the proportion of heads.

The histogram shows the distribution the 10,000 simulated proportions, with the beta $(2, 8)$ density overlaid.

```py-cell
{"n": 10, "code": "chosen_p = rng.beta(2,8,size=10000)\nproportions = rng.binomial(1000, chosen_p)/1000\nplt.hist(proportions, bins=20, density=True, alpha=0.55)\nplt.plot(x,y,label=\"Beta (2, 8) prior\")\nplt.legend()\n_ = plt.title(\"Prior and Proportion of Successes at n = 1000\")", "output": "", "figure": "/source-figures/d140-ch21-s03-cell10.png", "page": "d140-ch21-the-beta-and-the-binomial/21.3"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §21.3 Long Run Proportion of Heads, rev 251e102.*

## 21.4 Exercises

> [!quiz] Exercise 1
> Show that if $r > 1$ and $s > 1$ then the mode of the beta $(r, s)$ distribution is $(r-1)/(r+s-2)$. Remember to ignore multiplicative constants and take the log before maximizing.

> [!quiz] Exercise 2
> A coin lands heads with chance $X$ where $X$ has the beta $(2, 2)$ density. The coin is tossed five times. That is, for every $p \in (0, 1)$, conditionally given $X=p$ the tosses are i.i.d. Bernoulli $(p)$ random variables.
>
> (a) What is the chance that the first toss lands heads?
>
> (b) Given that the first toss lands heads, what is the chance that the second toss lands heads?
>
> (c) Given that four out of the first five tosses land heads, find the posterior distribution and posterior mean of $X$.
>
> (d) Find the chance that four out of the first five tosses land heads, and compare it with the chance that four out of five tosses of a fair coin land heads.

> [!quiz] Exercise 3
> The chance of heads of a random coin is picked according to the beta $(r, s)$ distribution. The coin is tossed repeatedly.
>
> (a) What is the chance that the first three tosses are heads and the next three tosses are tails?
>
> (b) Given that the first three tosses are heads and the next three tosses are tails, what is the chance that the seventh toss is a head?
>
> (c) Given that three out of the first six tosses are heads, what is the chance that the seventh toss is a head? Compare with the answer to (b).

> [!quiz] Exercise 4
> Person A creates a coin by picking its chance of heads uniformly on $(0, 1)$. In three tosses of that coin, Person A gets two heads.
>
> Independently of Person A, Person B creates a coin by picking its chance of heads uniformly on $(0, 1)$. In three tosses of that coin, Person B gets one head.
>
> (a) Given the data, what is the distribution of the chance of heads of Person A's coin?
>
> (b) Given the data, what is the distribution of the chance of heads of Person B's coin?
>
> (c) Given the data, what is the probability that Person A's coin has a higher chance of heads than Person B's coin? You should be able to do this by using beta facts, without any direct integration.

*Source: Adhikari & Pitman, Data 140 Textbook, §21.4 Exercises, rev 251e102.*
