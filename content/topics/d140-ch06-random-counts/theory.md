# Chapter 6: Random Counts

## Random Counts

These form a class of random variables that are of fundamental importance in probability theory. You have seen some examples already: the number of matches (fixed points) in a random permutation of $n$ elements is an example of a "random count", as is the number of good elements in a simple random sample.

The general setting is that there are a number of trials, each of which can be a success or a failure. The random count is the number of successes among all the trials.

The distribution of the number of successes depends on the underlying assumptions of randomness. In this chapter we will study independent, identically distributed trials. Neither the matching problem nor simple random sampling fits this framework. However, we will see that both of these settings can be closely approximated by independent trials under some conditions on the parameters.

Finally, we will discover some remarkable properties of random counts when the number of trials is itself random. Data science includes many powerful methods that are based on randomizing parameters.

Let's start off with the simplest random count, that is a count that can only be either 0 or 1.

**Indicators and the Bernoulli $(p)$ Distribution**

Consider a trial that can only result in one success or one failure. The number of successes $X$ is thus a zero-one valued random variable and is said to have the *Bernoulli $(p)$ distribution* where $p = P(X = 1)$ is the probability of success.

This very simple random count $X$ is called the *indicator of success* on the trial.

Here is the probability histogram of a random variable $X$ that has the Bernoulli $(1/3)$ distribution.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nk = [0, 1]\nprobabilities = np.array([2/3, 1/3])\nplot_pmf(k, probabilities)\nplt.xlabel(\"Value of $X$\")\n_ = plt.title(\"Bernoulli (1/3)\")", "output": "", "figure": "/source-figures/d140-ch06-s00-cell1.png", "page": "d140-ch06-random-counts/6.0"}
```

**Counting is the Same as Adding Zeros and Ones**

Consider a sequence of $n$ trials and for $1 \le i \le n$ let $X_i$ be the indicator of success on Trial $i$.

The sum $S_n = X_1 + X_2 + \cdots + X_n$ is then the total number of successes in the $n$ trials. For example, if $n=3$ and $X_1 = 0$, $X_2 = 0$, and $X_3 = 1$, then there is one success in the three trials and $S_3 = 1$. As you increase the number of trials, the count stays level at every $i$ for which $X_i = 0$, and increases by 1 at each $i$ for which $X_i = 1$.

We will start out by assuming that all the $X_i$'s are i.i.d. That is, trials are mutually independent and the chance of success in a fixed trial is the same for all trials.

To fix such an example in your mind, think of the trials as being 7 rolls of a die, and let $X_i$ be the indicator of getting a six on roll $i$. Each $X_i$ has the Bernoulli $(1/6)$ distribution and all the $X_i$'s are independent. Their sum $S_7$ is the number of sixes in the 7 rolls.

*Source: Adhikari & Pitman, Data 140 Textbook, Random Counts, rev 251e102.*

## 6.1 The Binomial Distribution

Let $X_1, X_2, \ldots , X_n$ be i.i.d. Bernoulli $(p)$ random variables and let $S_n = X_1 + X_2 \ldots + X_n$. That's a formal way of saying:
- Suppose you have a fixed number $n$ of success/failure trials; and
- the trials are independent; and
- on each trial, the probability of success is $p$.
- Let $S_n$ be the total number of successes.

The first goal of this section is to find the distribution of $S_n$.

In our [earlier example](study-material:d140-ch06-random-counts/theory#random-counts), we were counting the number of sixes in 7 rolls of a die. The 7 rolls are independent of each other, the chance of "success" (getting a six) is $1/6$ on each trial, and $S_7$ is the number of sixes.

The first step in finding the distribution of any random variable is to identify the possible values of the variable. In $n$ trials, the smallest number of successes you can have is 0 and the largest is $n$. So the set of possible values of $S_n$ is $\{0, 1, 2, \ldots , n\}$.

Thus the number of sixes in 7 rolls can be any integer in the 0 through 7 range. Let's find $P(S_7 = 3)$.

Partition the event $\{S_7 = 3\}$ into the different ways it can happen. One way can be denoted SSSFFFF, where S denotes "success" (or "six"), and F denotes failure. Another is SFFSSFF. And so on.

Now notice that

$$
P(\text{SSSFFFF}) =
\big(\frac{1}{6}\big)^3 \big(\frac{5}{6}\big)^4
= P(\text{SFFSSFF})
$$

by independence. Indeed, any sequence of three S's and four F's has the same probability. So by the addition rule,

$$
\begin{align*}
P(S_7 = 3) &= \text{(number of sequences that have three S and four F)} \cdot \big(\frac{1}{6}\big)^3 \big(\frac{5}{6}\big)^4 \\ \\
&= \binom{7}{3} \big(\frac{1}{6}\big)^3 \big(\frac{5}{6}\big)^4
\end{align*}
$$

because $\binom{7}{3}$ counts the number of ways you can choose 3 places out of 7 in which to put the symbol S, with the remaining 4 places being filled with F.

An analogous argument leads us to one of the most important distributions in probability theory.

### The Binomial $(n, p)$ Distribution
Let $S_n$ be the number of successes in $n$ independent Bernoulli $(p)$ trials. Then $S_n$ has the *binomial distribution with parameters $n$ and $p$*, defined by

$$
P(S_n = k) = \binom{n}{k} p^k (1-p)^{n-k}, ~~~ k = 0, 1, \ldots, n
$$

Parameters of a distribution are constants associated with it. The Bernoulli $(p)$ distribution has parameter $p$. The binomial distribution defined above has parameters $n$ and $p$ and is referred to as the binomial $(n, p)$ distribution for short. You should check that the Bernoulli $(p)$ distribution is the same as the binomial $(1, p)$ distribution.

[🎥 Binomial Distribution](https://www.youtube.com/watch?v=K2Rsnx8YbJQ)

Before we get going on calculations with the binomial distribution, let's make a few observations.

- The functional form of the probabilities is symmetric in successes and failures, because

$$
P(S_n = k) = \frac{n!}{k!(n-k)!} p^k (1-p)^{n-k}, ~~~ k = 0, 1, \ldots, n
$$

That's "number of trials factorial; divided by number of successes factorial times number of failures factorial; times the probability of success to the power number of successes; times the probability of failure to the power number of failures."

- The formula makes sense for the edge cases $k=0$ and $k=n$. We can calculate $P(S_n = 0)$ without any of the machinery developed above. It's the chance of no successes, which is the chance of all failures, which is $(1-p)^n$. Our formula says

$$
P(S_n = 0) = \frac{n!}{0!(n-0)!} p^0 (1-p)^{n-0} = (1-p)^n
$$

after all the dust clears in the formula; the first two factors are both 1. You can check that $P(S_n = n) = p^n$, the
chance that all the trials are successes.

Remember that $0! = 1$ by definition. In part, it is defined that way to make the formula for $\binom{n}{k}$ work out correctly when $k=0$.

- The probabilities in the distribution sum to 1. To see this, recall that for any two numbers $a$ and $b$,

$$
\begin{align*}
(a+b)^2 &= a^2 + 2ab + b^2 \\
(a+b)^3 &= a^3 + 3a^2b + 3ab^2 + b^3 \\
\ldots \\
(a+b)^n &= \sum_{k=0}^n \binom{n}{k} a^k b^{n-k}
\end{align*}
$$

by the *binomial expansion* of $(a+b)^n$. The numbers $\binom{n}{k}$ are the elements of Pascal's triangle, as you will have seen in a math class, and are called *binomial coefficients*.

Plug in $a = p$ and $b = 1-p$ and notice that the terms in the sum are exactly the binomial probabilities we defined above. So the sum of the probabilities is

$$
\sum_{k=0}^n \binom{n}{k} p^k (1-p)^{n-k}
~ = ~ \big( p + (1-p) \big)^n ~ = ~ 1^n ~ = ~ 1
$$

### Applying the Formula

To use the binomial formula, you first have to recognize that it can be used, and then use it as you would use any distribution.

- Check the conditions: a known number of independent, repeated, success/failure trials, and you are counting the number of successes
- Identify the two parameters $n$ and $p$
- Identify each $k$ for which the event occurs
- Add up the binomial $(n, p)$ probabilities for all $k$ in the set you identified (or, if the set is very large, add up the probabilities in the complement and then subtract from 1)

> [!quiz] Quick Check
> Every time I throw a dart, I have chance 25% of hitting the bullseye, independent of all other throws. Suppose I throw the dart 10 times. Find the chance that
>
> (a) I hit the bullseye two times
>
> (b) I hit the bullseye more than two times
>
> (c) I hit the bullseye more than six times
>
> > [!answer]- Answer
> > (a) $\binom{10}{2} 0.25^2 0.75^8$
> >
> > (b) $1 - \sum_{k=0}^{2} \binom{10}{k} 0.25^k 0.75^{10-k}$
> >
> > (c) $\sum_{k=7}^{10} \binom{10}{k} 0.25^k 0.75^{10-k}$

### Binomial Probabilities in Python
`SciPy` is a system for scientific computing, based on Python. The `stats` submodule of `scipy` does numerous calculations in probability and statistics. We will be importing it at the start of every notebook from now on.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nfrom scipy import stats", "output": "", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

The function `stats.binom.pmf` takes three arguments: $k$, $n$, and $p$, in that order. It returns the numerical value of $P(S_n = k)$ For short, we will say that the function returns the binomial $(n, p)$ probability of $k$.

The acronym "pmf" stands for *probability mass function* which as we have noted earlier is sometimes used as another name for the distribution of a variable that has finitely many values.

The chance of 3 sixes in 7 rolls of a die is
$\binom{7}{3}(1/6)^3(5/6)^4$ by the binomial formula, which works out to about 8% by the calculation below.

```py-cell
{"n": 2, "code": "stats.binom.pmf(3, 7, 1/6)", "output": "0.07814286122542301", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

You can also specify an array or list of values of $k$, and `stats.binom.pmf` will return an array consisting of all their probabilities.

```py-cell
{"n": 3, "code": "stats.binom.pmf([2, 3, 4], 7, 1/6)", "output": "array([0.2344286, 0.0781429, 0.0156286])", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

Thus to find $P(2 \le S_7 \le 4)$, you can use

```py-cell
{"n": 4, "code": "sum(stats.binom.pmf([2, 3, 4], 7, 1/6))", "output": "0.32820001714677643", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

[🎥 CDF](https://www.youtube.com/watch?v=MoBXF8icYkM)

### Cumulative Distribution Function (cdf)

 The cell below plots the distribution of $S_7$ above. Notice how we start by specifying all the possible values of $S_7$ in the array `k`.

```py-cell
{"n": 5, "code": "k7 = np.arange(8)\npmf7 = stats.binom.pmf(k7, 7, 1/6)\nplot_pmf(k7, pmf7)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell5.png", "page": "d140-ch06-random-counts/6.1"}
```

Very often, we need probabilities of the form $P(X > x)$ or $P(X \le x)$. For example, for $X$ with the binomial $(7, 1/6)$ distribution above, here is the event $\{ X \le 2 \}$.

```py-cell
{"n": 6, "code": "plot_pmf(k7, pmf7, event=range(3))", "output": "", "figure": "/source-figures/d140-ch06-s01-cell6.png", "page": "d140-ch06-random-counts/6.1"}
```

The *cumulative distribution function* or c.d.f. of any random variable is a function that calculates this "area to the left" of any point. If you denote the c.d.f. by $F$, then

$$
F(x) = P(X \le x)
$$

for any x.

We will get to know this function better later in the course. For now, note that `stats` lets you calculate it directly without having to use `pmf` and then summing. The function is called `stats.distribution_name.cdf` where `distribution_name` could be `binom` or `hypergeom` or any other distribution name that `stats` recognizes. The first argument is $x$, followed by the parameters of the distribution in a specified order.

For $X$ a binomial $(7, 1/6)$ random variable, the gold area above is $F(2)$ which is about 90.4%.

To find $P(X > 2)$, we can use the cdf again:

$$
P(X > 2) ~ = ~ 1 - P(X \le 2) ~ = ~ 1 - F(2)
$$

```py-cell
{"n": 7, "code": "1 - stats.binom.cdf(2, 7, 1/6)", "output": "0.09577546296296302", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

```py-cell
{"n": 8, "code": "stats.binom.cdf(2, 7, 1/6)", "output": "0.904224537037037", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

Here is the event $P(5 < Y \le 10)$ for a random variable $Y$ that has the binomial $(20, 0.4)$ distribution.

```py-cell
{"n": 9, "code": "k20 = np.arange(21)\npmf20 = stats.binom.pmf(k20, 20, 0.4)\nplot_pmf(k20, pmf20, event=range(6, 11))", "output": "", "figure": "/source-figures/d140-ch06-s01-cell9.png", "page": "d140-ch06-random-counts/6.1"}
```

To find $P(5 < Y \le 10)$ we can sum the areas of the gold bars. But we can also use the cdf:

$$
P(5 < Y \le 10) ~ = ~ P(Y \le 10) - P(Y \le 5)
$$

That's about 74.7%.

```py-cell
{"n": 10, "code": "stats.binom.cdf(10, 20, 0.4) - stats.binom.cdf(5, 20, 0.4)", "output": "0.7468797811297458", "figure": null, "page": "d140-ch06-random-counts/6.1"}
```

### Binomial Histograms

Here is the histogram of the binomial $(7, 1/6)$ distribution again. Not surprisingly, the graph shows that in 7 rolls of a die you are most likely to get around 1 six.

```py-cell
{"n": 11, "code": "plot_pmf(k7, pmf7)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell11.png", "page": "d140-ch06-random-counts/6.1"}
```

This distribution is not symmetric, as you would expect. But something interesting happens to the distribution of the number of sixes when you increase the number of rolls.

```py-cell
{"n": 12, "code": "k600 = np.arange(601)\npmf600 = stats.binom.pmf(k600, 600, 1/6)\nplot_pmf(k600, pmf600)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell12.png", "page": "d140-ch06-random-counts/6.1"}
```

This distribution is close to symmetric, even though the die has only a 1/6 chance of showing a six.

Also notice that while the the *possible* values of the number of sixes range from 0 to 600, the *probable* values are in a much smaller range. The `plt.xlim` function allows us to zoom in on the probable values. The semicolon is just to prevent Python giving us a message that clutters up the graph.

```py-cell
{"n": 13, "code": "plot_pmf(k600, pmf600)\n_ = plt.xlim(70, 130)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell13.png", "page": "d140-ch06-random-counts/6.1"}
```

But the binomial $(n, p)$ distribution doesn't always look bell shaped if $n$ is large.

Something quite different happens if for example your random variable is the number of successes in 600 independent trials that have probability 1/600 of success on each trial. Then the distribution of the number of successes is binomial $(600, 1/600)$, which looks like this:

```py-cell
{"n": 14, "code": "rare_pmf = stats.binom.pmf(k600, 600, 1/600)\nplot_pmf(k600, rare_pmf)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell14.png", "page": "d140-ch06-random-counts/6.1"}
```

We really can't see that at all! Let's zoom in. When we set the limits on the horizontal axis, we have to account for the bar at 0 being centered at the 0 and hence starting at -0.5.

```py-cell
{"n": 15, "code": "plot_pmf(k600, rare_pmf)\n_ = plt.xlim(-1, 10)", "output": "", "figure": "/source-figures/d140-ch06-s01-cell15.png", "page": "d140-ch06-random-counts/6.1"}
```

Now you can see that in 600 independent trials with probability 1/600 of success on each trial, you are most likely to get no successes or 1 success. There is some chance that you get 2 through 4 successes, but the chance of any number of successes greater than 4 is barely visible on the scale of the graph.

Clearly, the shape of the histogram is determined by both $n$ and $p$. We will study the shape carefully in an upcoming section. But first let's see some numerical examples of using the binomial distribution.

*Source: Adhikari & Pitman, Data 140 Textbook, §6.1 The Binomial Distribution, rev 251e102.*

## 6.2 Examples

In this section we will work with the binomial distribution in a variety of settings. The formula and code are straightforward enough. What you have to keep in mind are the conditions under which the binomial distribution is valid. It is the distribution of:

- the number of successes
- in a known number of independent trials
- with the same probability of success on each trial.

So don't use it for the number of aces in a hand of cards dealt without replacement.

### Random Number Generator
A random number generator draws repeatedly at random with replacement from the 10 digits $\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\}$.

**Question 1.** The generator is run 20 times. Find the chance that 0 appears more than two times.

**Answer 1.**
- Are we looking at a number of successes? Yes, when 0 is "success".
- Known number of independent trials? Yes, $n = 20$, and the draws are with replacement.
- Same probability of success on each trial? Yes, $p = 0.1$.

The answer can be written in two equivalent ways:

$$
\sum_{k=3}^{20} \binom{20}{k} 0.1^k 0.9^{20-k}
= 1 - \sum_{k=0}^2 \binom{20}{k} 0.1^k 0.9^{20-k}
$$

The second form would be quicker if you were going to complete the numerical calculations by hand. But you are not going to be doing that. Rather, you will do:

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\n\nsum(stats.binom.pmf(np.arange(3, 21), 20, 0.1))", "output": "0.3230731948105342", "figure": null, "page": "d140-ch06-random-counts/6.2"}
```

or, equivalently,

```py-cell
{"n": 2, "code": "1 - sum(stats.binom.pmf(np.arange(3), 20, 0.1))", "output": "0.32307319481053365", "figure": null, "page": "d140-ch06-random-counts/6.2"}
```

**Question 2.** A class has seven GSIs and Tutors. Each  of them runs the random number generator 20 times, independently of the others. What is the chance that at most three of them get two 0's?

**Answer 2.** You can't think of this just as one set of $7 \times 20 = 140$ runs of the generator, because you have to keep track of each of the 7 sets of 20 runs separately.

So now what's a "trial"? It's a course staff member: GSI or tutor. There are 7 of them, and their results are independent of each other. "Success" means "gets two 0's in 20 runs". We want the chance of at most three successes.

We're all set to use the binomial: $n = 7$, $k = 0, 1, 2, 3$, and $p$ is the probability of getting two 0's in 20 runs. Hence

```py-cell
{"n": 3, "code": "p = stats.binom.pmf(2, 20, 0.1)\n\nsum(stats.binom.pmf(np.arange(4), 7, p))", "output": "0.8923613061483981", "figure": null, "page": "d140-ch06-random-counts/6.2"}
```

As a math formula, this is

$$
\sum_{k=0}^3 \binom{7}{k}p^k(1-p)^{7-k} ~~ \text{where }
p = \binom{20}{2} 0.1^2 0.9^{18}
$$

### Both Heads and Tails
Toss a coin 10 times.

**Question.** What is the chance that you get at least 3 heads and at least 3 tails?

**Answer.** Here is a great first step in working with any distribution: identify the set of possible values that make your event occur.

Those are 3, 4, 5, 6, and 7 heads, and now the answer is clear:

$$
\sum_{k=3}^7 \binom{10}{k} 0.5^k 0.5^{10-k}
$$

which is

```py-cell
{"n": 4, "code": "sum(stats.binom.pmf(np.arange(3, 8), 10, 1/2))", "output": "0.8906250000000002", "figure": null, "page": "d140-ch06-random-counts/6.2"}
```

Resist the impulse to start off by calculating $P(H \ge 3)$, the chance of at least three heads, with $H$ denoting the number of heads. It's not very helpful here. To see why, let $T$ be the number of tails in the 10 tosses. Then

$$
P(H \ge 3, T \ge 3) = P(H \ge 3)P(T \ge 3 \mid H \ge 3)
$$

The first factor is easily found, but the second isn't clear at all. It's not $P(T \ge 3)$ because $H$ and $T$ are far from independent: $T = 10 - H$.

### Conditional Distribution of the Trial that Results in the First Success
I have rolled a die 24 times.

**Question.** Find the conditional distribution of the roll in which I saw "six", given that I saw 1 six in the 24 rolls.

**Answer.** Let $R$ be the roll in which the six appeared, and let $S$ be the total number of sixes in the 24 rolls. We want the conditional distribution of $R$ given $S = 1$.

When you are trying to find a distribution, always start with its possible values. I got 1 six, so its position $R$ can be any roll in the range 1 through 24.

For $k = 1, 2, \ldots 24$,

$$
\begin{align*}
P(R = k \mid S = 1) &= \frac{P(R = k, S = 1)}{P(S=1)} \\ \\
&= \frac{P(k-1 \text{ non-sixes, then six, then } 24-k \text{ non-sixes})}{P(S = 1)} \\ \\
&= \frac{(5/6)^{k-1} (1/6) (5/6)^{24-k}}
{\binom{24}{1}(1/6)^1(5/6)^{23}} \\ \\
&= \frac{1}{24}
\end{align*}
$$

Note the absence of $k$ in the answer. Given that I got 1 six, the position in which that six appeared is uniformly distributed across all the rolls.

*Source: Adhikari & Pitman, Data 140 Textbook, §6.2 Examples, rev 251e102.*

## 6.3 Multinomial Distribution

Bernoulli trials come out in one of two ways. But many trials come out in multiple different ways, all of which we might want to track. A die can land six different ways. A jury member can have one of several different educational levels. In general, an individual might belong to one of several classes.

The *multinomial distribution* is a joint distribution that extends the binomial to the case where each repeated trial has more than two possible outcomes. Let's look at it first in an example, and then we will define it in general.

A box contains 2 blue tickets, 5 green tickets, and 3 red tickets. Fifteen draws are made at random with replacement. To find the chance that there are 4 blue, 9 green, and 2 red tickets drawn, we could start by writing all possible sequences of 4 B's, 9 G's, and 2 R's.

Each such sequence has chance $0.2^4 0.5^9 0.3^2$, so all we need for completing the probability calculation is the number of sequences we could write.

- There are $\binom{15}{4}$ ways of choosing places to write the B's.
- For each of these ways, there are $\binom{11}{9}$ ways of choosing 9 of the remaining 11 places to write the G's.
- The remaining 2 places get filled with R's.

So

$$
\begin{align*}
P(\text{4 blue, 9 green, 2 red})
&= \binom{15}{4} \cdot \binom{11}{9} 0.2^4 0.5^9 0.3^2 \\ \\
&= \frac{15!}{4!11!} \cdot \frac{11!}{9!2!} 0.2^4 0.5^9 0.3^2 \\ \\
&= \frac{15!}{4!9!2!} 0.2^4 0.5^9 0.3^2
\end{align*}
$$

Notice how this simply extends the binomial probability formula by including a third category.

Analogously, or formally by induction, you can extend the formula to any finite number of categories or classes.

### Multinomial Distribution

Fix a positive integer $n$. Suppose we are running $n$ i.i.d. trials where each trial can result in one of $k$ classes. For each $i = 1, 2, \ldots, k$, let the chance of getting Class $i$ on a single trial be $p_i$, so that $\sum_{i=1}^k p_i = 1$.

For each $i = 1, 2, \ldots , k$, let $N_i$ be the number of trials that result in Class $i$, so that $\sum_{i=1}^k N_i = n$.

Then the *joint* distribution of $N_1, N_2, \ldots , N_k$ is
given by

$$
P(N_1 = n_1, N_2 = n_2, \ldots , N_k = n_k)
~ = ~ \frac{n!}{n_1!n_2! \ldots n_k!}p_1^{n_1}p_2^{n_2} \cdots p_k^{n_k}
$$

where $n_i \ge 0$ for $1 \le i \le k$ and $\sum_{i=1}^k n_i = n$.

This is called the *multinomial distribution* with parameters $n$ and $p_1, p_2, \ldots, p_k$.

When there are just two classes, then $k = 2$ and the formula reduces to the familiar binomial formula written as the joint distribution of the number of successes and the number of failures:

$$
P(N_1 = n_1, N_2 = n_2) = \frac{n!}{n_1!n_2!} p_1^{n_1}p_2^{n_2} ~~ \text{where } p_1+p_2=1 \text{ and }
n_1+n_2=n
$$

> [!quiz] Quick Check
> In a population, 20% of the individuals are in Class A, 50% in Class B, and 30% in Class C. If 20 individuals are drawn at random with replacement, what is the chance that the sample contains 3 individuals in Class A, 13 in Class B, and 4 in Class C?
>
> > [!answer]- Answer
> > $ \frac{20!}{3!13!4!}0.2^3 0.5^{13} 0.3^4$

### Binomial Marginals

No matter how many classes there are, the marginal distribution of each $N_i$ is binomial $(n, p_i)$.

You don't have to sum terms in the joint distribution to work this out.

- $N_i$ is the number of Class $i$ individuals in the sample
- Each sampled individual is in Class $i$ with probability $p_i$
- There are $n$ independent draws.

That's the binomial setting.

### A Roulette Example

A Nevada roulette wheel has 18 red pockets, 18 black pockets, and 2 green pockets. Each time the wheel is spun, all 38 pockets are equally likely to win, independent of all other spins.

**Question:** If the wheel is spun 10 times, what is the chance that red and black win an equal number of times?

**Answer:** Let $N_r$ be the number of times red wins, $N_b$ the number of times black wins, and $N_g$ the number of times green wins.

$$
\begin{align*}
P(N_r = N_b) ~ &= ~ \sum_{i=0}^5 P(N_r = i, N_b = i, N_g = 10-2i) \\ \\
&= ~ \sum_{i=0}^5 \frac{10!}{i!i!(10-2i)!} \big(\frac{18}{38}\big)^i \big(\frac{18}{38}\big)^i \big(\frac{2}{38}\big)^{10-2i}
\end{align*}
$$

*Source: Adhikari & Pitman, Data 140 Textbook, §6.3 Multinomial Distribution, rev 251e102.*

## 6.4 The Hypergeometric, Revisited

You have seen the hypergeometric probabilities earlier. In this section we will use them to define the distribution of a random count, and study the relation with the binomial distribution.

As a review of the hypergeometric setting, suppose you have a population of a fixed size $N$, and suppose you are interested in a particular group of those $N$ individuals. Let's call them "successes" or "good elements". For example, you might be interested in:
- a population of voters, and among them the group who will vote for a particular candidate
- a population of households, and among them the group that have annual incomes below $50,000
- a deck of cards, and the suit of diamonds

Let $N = G+B$ where $G$ is the number of good elements and $B$ the remaining number of elements which we will unkindly describe as "bad".

Now suppose you take a simple random sample (SRS) of $n$ elements from the population.

### Number of Good Elements in a SRS
Let $X$ be the number of good elements in the sample. What is the distribution of $X$?

The largest $X$ can be is $\min(G, n)$. We'll say the smallest $X$ can be is 0, though if we are very careful we will see that in fact $X$ can't be any smaller than $\max(0, n-B)$.

Let $g$ be a possible value of $X$. Then, since all $\binom{N}{n}$ samples are equally likely,

$$
P(X = g) ~ = ~ \frac{\binom{G}{g} \binom{B}{b}}{\binom{N}{n}}, ~~~
g+b=n
$$

This is called the *hypergeometric distribution* with population size $N$, number of good elements or "successes" $G$, and sample size $n$. The name comes from the fact that the terms are the coefficients in a [*hypergeometric series*](https://en.wikipedia.org/wiki/Hypergeometric_function#The_hypergeometric_series), which is a piece of mathematics that we won't go into in this course.

### Example: Aces in a Five-Card Poker Hand
The number of aces $N_a$ in a five-card poker hand has the hypergeometric distribution with population size 52, four good elements in the population, and a simple random sample size of 5.

$$
P(N_a = k) = \frac{\binom{4}{k} \binom{48}{5-k}}{\binom{52}{5}}, ~~ k = 0, 1, 2, 3, 4
$$

The `stats.hypergeom.pmf` function allows us to calculate hypergeometric probabilities. The first argument is the set of possible values for which we want the probabilities. Then come the parameters, in the order population size, number of good elements, sample size.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nk = np.arange(5)\nN = 52 # population size\nG = 4  # number of good elements in population\nn = 5  # simple random sample size\nstats.hypergeom.pmf(k, N, G, n)", "output": "array([6.5884200e-01, 2.9947364e-01, 3.9929818e-02, 1.7360790e-03,\n       1.8468926e-05])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

Those are the chances of all the different possible numbers of aces in a poker hand. They are rather hard to read, so let's try rounding them.

```py-cell
{"n": 2, "code": "np.round(stats.hypergeom.pmf(k, N, G, n), 3)", "output": "array([0.659, 0.299, 0.04 , 0.002, 0.   ])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

The number of aces among 5 cards is overwhelmingly likely to be 0 or 1.

```py-cell
{"n": 3, "code": "ace_probs = stats.hypergeom.pmf(k, N, G, n)\nplot_pmf(k, ace_probs)\n_ = plt.title(\"Number of Aces in a 5-Card Hand\")", "output": "", "figure": "/source-figures/d140-ch06-s04-cell3.png", "page": "d140-ch06-random-counts/6.4"}
```

### Red Cards in a Bridge Hand
Here is the distribution of the number of red cards in a bridge hand of 13 cards:

```py-cell
{"n": 4, "code": "k = np.arange(14)\nbridge_probs = stats.hypergeom.pmf(k, 52, 26, 13)\nplot_pmf(k, bridge_probs)\n_ = plt.title(\"Number of Red Cards in a 13-Card Hand\")", "output": "", "figure": "/source-figures/d140-ch06-s04-cell4.png", "page": "d140-ch06-random-counts/6.4"}
```

This one looks rather binomial. And indeed, there is a close relation between the binomial and the hypergeometric distributions.

### Relation with the Binomial
Suppose you have a population of $N = G+B$ elements as above, and suppose you sample $n$ times *with* replacement. Then the number of good elements in the sample has the binomial distribution with parameters $n$ and $G/N$.

If you sample *without* replacement, then the distribution of the number of good elements is hypergeometric $(N, G, n)$.

The only difference between the two settings is the randomization: sampling with or without replacement.

If the population size $N$ is large relative to the sample size $n$, then it doesn't make much difference whether you are sampling with or without replacement. If you only take out a very small proportion of the population as you sample, you make no noticeable difference to the proportions in the population.

To see whether this intuition can be confirmed by calculation, let's visualize some hypergeometric distributions and the corresponding binomial approximations. You can change the parameters in the code below. Just make sure that $n$ is small relative to $N$.

```py-cell
{"n": 5, "code": "k = np.arange(11)\nhyp = stats.hypergeom.pmf(k, 100, 30, 10)\nbinomial = stats.binom.pmf(k, 10, 0.3)\nplt.bar(k - 0.2, hyp, width=0.4, label=\"Hypergeometric (100, 30, 10)\")\nplt.bar(k + 0.2, binomial, width=0.4, label=\"Binomial (10, 0.3)\")\n_ = plt.legend()", "output": "", "figure": "/source-figures/d140-ch06-s04-cell5.png", "page": "d140-ch06-random-counts/6.4"}
```

They are pretty close, though you can see that the hypergeometric distribution is a bit taller and narrower. In a later chapter we will quantify this difference in spread.

### Fisher's Exact Test
Recall a [randomized controlled experiment](https://www.ncbi.nlm.nih.gov/pubmed/11376175) that was analyzed in Data 8. The treatment was the botulinum toxin A, a very potent toxin, used as medication for patients who had chronic back pain.

A total of 31 patients participated in the study. Of these, 15 were randomly assigned to the treatment group and the remaining 16 to the control group. Eight weeks after treatment, 11 of the 15 in the treatment group had pain relief compared to 2 out of 16 in the control group.

In other words, of the 13 patients who had pain relief, 11 were in the treatment group and 2 in the control group. Is this evidence in favor of the treatment?

The null hypothesis says that the treatment does nothing; any difference between the two groups is due to the random assignment of patients to treatment and control.

The alternative hypothesis says that the treatment was beneficial.

Under the null hypothesis, the treatment did nothing different from the control, so among the 31 patients in the study, *13 would have had pain relief anyway*, regardless of the assignment to groups.

To see which of the hypotheses is better supported by the data, we can find a P-value. This is the chance, under the null hypothesis, of getting data like the data that were observed or even more in the direction of the alternative. That is, the P-value is the chance of getting 11 or more of the "pain relief" patients in the treatment group, just by chance.

To find the chance that 11 or more of the "pain relief" group would have ended up in the treatment group, we just need a hypergeometric probability:
- N = 31, the population size
- G = 13, the total number of "pain relief" patients
- n = 15, the size of the treatment group
- g = 11 or more

```py-cell
{"n": 6, "code": "sum(stats.hypergeom.pmf([11, 12, 13], 31, 13, 15))", "output": "0.0008299755046076283", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

That's a very small P-value, which implies that the data support the alternative hypothesis more than they support the null. The treatment helped. This is consistent with the conclusion of the researchers and also with our own analysis in Data 8 – but all three analyses are different.

In Data 8 we simulated the difference between the two group proportions under the null hypothesis, by pooling the two groups and randomly permuting the pooled sample. Our conclusion was based on an empirical, approximate P-value.

The calculation here does not require simulation and produces an exact P-value.

This method is called Fisher's exact test. That's the same Sir Ronald Fisher who formalized tests of hypotheses, suggested cutoffs for P-values, and so on. The method can be used for any sample size and any randomized controlled experiment with a binary response.

### Joint, Marginal, and Conditional Distributions
The calculations above extend easily to samples that can come out in more than two categories. Consider a five-card poker hand dealt from a well-shuffled deck. Let $H$ be the number of hearts and $S$ the number of spades in the hand. Let us find the joint distribution of $H$ and $S$.

The hand can have cards other than hearts and spades, of course. Let $X$ be the number of those cards, which must be diamonds or clubs. Then

$$
P(H = h, S = s) ~ = ~ P(H = h, S = s, X = 5 - (h+s)) ~ = ~
\frac{\binom{13}{h}\binom{13}{s}\binom{26}{5-h-s}}{\binom{52}{5}}, ~~ h, s \ge 0, ~ h+s \le 5
$$

The SciPy module `special` allows you to calculate binomial coefficients, so let's import it.

```py-cell
{"n": 7, "code": "from scipy import special", "output": "", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

The expression `special.comb(n, k)` evaluates to $\binom{n}{k}$. This allows us to calculate the joint distribution of $H$ and $S$.

```py-cell
{"n": 8, "code": "k = np.arange(6)\njoint = np.array([\n    [comb(13, h) * comb(13, s) * comb(26, 5-h-s) / comb(52, 5)\n     if h+s <= 5 else 0 for h in k]\n    for s in k[::-1]\n])\nprint(\"Rows: S = 5, …, 0; columns: H = 0, …, 5\")\njoint", "output": "Rows: S = 5, …, 0; columns: H = 0, …, 5\narray([[0.0004952, 0.       , 0.       , 0.       , 0.       , 0.       ],\n       [0.0071529, 0.0035764, 0.       , 0.       , 0.       , 0.       ],\n       [0.0357643, 0.0371949, 0.0085834, 0.       , 0.       , 0.       ],\n       [0.0780312, 0.1268007, 0.0608643, 0.0085834, 0.       , 0.       ],\n       [0.0747799, 0.1690676, 0.1268007, 0.0371949, 0.0035764, 0.       ],\n       [0.0253101, 0.0747799, 0.0780312, 0.0357643, 0.0071529, 0.0004952]])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

The distribution of $H$ can be obtained by summing along the columns:

```py-cell
{"n": 9, "code": "with_marginal = np.vstack([joint, joint.sum(axis=0)])\nwith_marginal", "output": "array([[0.0004952, 0.       , 0.       , 0.       , 0.       , 0.       ],\n       [0.0071529, 0.0035764, 0.       , 0.       , 0.       , 0.       ],\n       [0.0357643, 0.0371949, 0.0085834, 0.       , 0.       , 0.       ],\n       [0.0780312, 0.1268007, 0.0608643, 0.0085834, 0.       , 0.       ],\n       [0.0747799, 0.1690676, 0.1268007, 0.0371949, 0.0035764, 0.       ],\n       [0.0253101, 0.0747799, 0.0780312, 0.0357643, 0.0071529, 0.0004952],\n       [0.2215336, 0.4114196, 0.2742797, 0.0815426, 0.0107293, 0.0004952]])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

But $H$ is the number of hearts in a five-card hand, so we already know that $H$ has the hypergeometric $(52, 13, 5)$ distribution. Let's confirm that this is the same as the marginal distribution above.

```py-cell
{"n": 10, "code": "stats.hypergeom.pmf(k, 52, 13, 5)", "output": "array([0.2215336, 0.4114196, 0.2742797, 0.0815426, 0.0107293, 0.0004952])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

If you know how many spades are in the hand, then what is the conditional distribution of $H$?

```py-cell
{"n": 11, "code": "conditional = joint / joint.sum(axis=1, keepdims=True)\nsummary = np.vstack([conditional, joint.sum(axis=0)])\nsummary = np.column_stack([summary, summary.sum(axis=1)])\nsummary", "output": "array([[1.0000000e+00, 0.0000000e+00, 0.0000000e+00, 0.0000000e+00,\n        0.0000000e+00, 0.0000000e+00, 1.0000000e+00],\n       [6.6666667e-01, 3.3333333e-01, 0.0000000e+00, 0.0000000e+00,\n        0.0000000e+00, 0.0000000e+00, 1.0000000e+00],\n       [4.3859649e-01, 4.5614035e-01, 1.0526316e-01, 0.0000000e+00,\n        0.0000000e+00, 0.0000000e+00, 1.0000000e+00],\n       [2.8449502e-01, 4.6230441e-01, 2.2190612e-01, 3.1294452e-02,\n        0.0000000e+00, 0.0000000e+00, 1.0000000e+00],\n       [1.8176071e-01, 4.1093725e-01, 3.0820294e-01, 9.0406196e-02,\n        8.6929034e-03, 0.0000000e+00, 1.0000000e+00],\n       [1.1424959e-01, 3.3755560e-01, 3.5223193e-01, 1.6143964e-01,\n        3.2287927e-02, 2.2353180e-03, 1.0000000e+00],\n       [2.2153361e-01, 4.1141957e-01, 2.7427971e-01, 8.1542617e-02,\n        1.0729292e-02, 4.9519808e-04, 1.0000000e+00]])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

Let's see if we recognize these numbers. Remember that the $(h, s)$ cell of the table contains $P(H = h \mid S =s )$.

For an extreme case, look at the top row. Given that there are five spades in the hand, there can't be any hearts. That is why the table says $P(H = 0 \mid S = 5) = 1$.

Now suppose we are given that $S = 1$. Then $H$ can have values 0 through 4, and for any integer $h$ in this range we have

$$
P(H = h \mid S = 1) ~ = ~ \frac{P(H = h, S = 1)}{P(S = 1)} ~ = ~
\frac{\binom{13}{h}\binom{13}{1}\binom{26}{5 - h - 1}}{\binom{13}{1}\binom{39}{4}}
$$

by canceling factors of $1/\binom{52}{5}$ in the numerator and denominator. After canceling $\binom{13}{1}$ as well, we have

$$
P(H = h \mid S = 1) ~ = ~ \frac{\binom{13}{h}\binom{26}{4 - h}}{\binom{39}{4}}, ~~ 0 \le h \le 4
$$

This is the hypergeometric $(39, 13, 4)$ distribution: given that there is one spade in the hand, the other four cards are like a simple random sample drawn from the 39 hearts, diamonds, and clubs.

```py-cell
{"n": 12, "code": "stats.hypergeom.pmf(np.arange(5), 39, 13, 4)", "output": "array([0.1817607, 0.4109373, 0.3082029, 0.0904062, 0.0086929])", "figure": null, "page": "d140-ch06-random-counts/6.4"}
```

These are the probabilities in the row corresponding to the given condition $S=1$ in the table of conditional distributions above.

*Source: Adhikari & Pitman, Data 140 Textbook, §6.4 The Hypergeometric, Revisited, rev 251e102.*

## 6.5 Odds Ratios

Binomial $(n, p)$ probabilities involve powers and factorials, both of which are difficult to compute when $n$ is large. This section is about simplifying the computation of the entire distribution. The result also helps us understand the shape of binomial histograms.

[🎥 Consecutive Odds](https://www.youtube.com/watch?v=-5suvosCTCE)

### Consecutive Odds Ratios
Fix $n$ and $p$, and let $P(k)$ be the binomial $(n, p)$ probability of $k$. That is, let $P(k)$ be the chance of getting $k$ successes in $n$ independent trials with probability $p$ of success on each trial.

The idea is to start at the left end of the distribution, with the term

$$
P(0) ~ = ~ (1-p)^n
$$

Then we will build up the distribution recursively from left to right, one possible value at a time.

To do this, we have to know how the probabilities of consecutive values are related to each other. For $k \ge 1$, define the *$k$th consecutive odds ratio*

$$
R(k) = \frac{P(k)}{P(k-1)}
$$

These ratios help us calculate $P(k)$ recursively.

$$
\begin{align*}
P(0) &= (1-p)^n \\ \\
P(1) &= P(0) \cdot \frac{P(1)}{P(0)} = P(0)R(1) \\ \\
P(2) &= P(1)R(2)
\end{align*}
$$

and so on.

Even though we already have a formula for the binomial probabilities, building the distribution using consecutive ratios is better computationally and also helps us understand the shape of the distribution.

[🎥 Binomial Consecutive Odds](https://www.youtube.com/watch?v=F8lx8OmLsXE)

### Binomial Consecutive Odds Ratios

How is this more illuminating than plugging into the binomial formula? To see this, fix $k \ge 1$ and calculate the ratio $R(k)$.

$$
\begin{align*}
R(k) &= \frac{\binom{n}{k}p^k(1-p)^{n-k}}
{\binom{n}{k-1}p^{k-1}(1-p)^{n-k+1}} \\ \\
&= \frac{n-k+1}{k} \cdot \frac{p}{1-p} ~~~
\text{(after cancellation)}
\end{align*}
$$

Notice that the formulas for $R(k)$ are simple. This makes it easy to compute $P(k)$ recursively. For example, if $n \ge 3$, we can compute $P(3)$ as

$$
P(3) = (1-p)^n \big( \frac{n - 1 + 1}{1} \cdot \frac{p}{1-p} \big)
\big( \frac{n - 2 + 1}{2} \cdot \frac{p}{1-p} \big)
\big( \frac{n - 3 + 1}{3} \cdot \frac{p}{1-p} \big)
$$

> [!quiz] Quick Check
> In the binomial $(60, 2/3)$ distribution, $P(35) = 0.04207955004383654$. Use this (but no `scipy` or combinatorics) to find $P(36)$.
>
> > [!answer]- Answer
> > Multiply by $\frac{61-36}{36}\cdot 2$ to get $0.05844381950532852$.

### Shapes of Binomial Histograms
Now observe that comparing $R(k)$ to 1 tells us whether the histogram is going up, staying level, or going down at $k$.

$$
\begin{align*}
R(k) > 1 &\iff P(k) > P(k-1) \\
R(k) = 1 &\iff P(k) = P(k-1) \\
R(k) < 1 &\iff P(k) < P(k-1)
\end{align*}
$$

Note also that the form

$$
R(k) = \big( \frac{n+1}{k} - 1 \big) \cdot \frac{p}{1-p}
$$

tells us the the ratios are a *decreasing function of $k$*. In the formula, $n$ and $p$ are the parameters of the distribution and hence constant. It is $k$ that varies, and $k$ appears in the denominator.

This implies that once $R(k) < 1$ for some $k$, it will remain less than 1 for all larger $k$. In other words, once the histogram starts going down, it will keep going down. It cannot come back up again.

That is why binomial histograms are either non-increasing or non-decreasing, or they go up and come down. But they can't look like waves on the seashore. They can't go up, come down, and go up again.

[🎥 Odds and the Mode](https://www.youtube.com/watch?v=--V_Z2QBc4w)

Let's visualize this for a $n = 23$ and $p = 0.7$, two parameters that have no significance other than being our choice to use in this example.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nn, p = 23, 0.7\nk = np.arange(n+1)\nprobs = stats.binom.pmf(k, n, p)\nplot_pmf(k, probs)", "output": "", "figure": "/source-figures/d140-ch06-s05-cell1.png", "page": "d140-ch06-random-counts/6.5"}
```

```py-cell
{"n": 2, "code": "# It is important to define k as an array here,\n# so you can do array operations\n# to find all the ratios at once.\nk = np.arange(1, n+1, 1)\n((n - k + 1)/k)*(p/(1-p))", "output": "array([53.6666667, 25.6666667, 16.3333333, 11.6666667,  8.8666667,\n        7.       ,  5.6666667,  4.6666667,  3.8888889,  3.2666667,\n        2.7575758,  2.3333333,  1.974359 ,  1.6666667,  1.4      ,\n        1.1666667,  0.9607843,  0.7777778,  0.6140351,  0.4666667,\n        0.3333333,  0.2121212,  0.1014493])", "figure": null, "page": "d140-ch06-random-counts/6.5"}
```

What Python is helpfully telling us is that the invisible bar at 1 is 53.666... times larger than the even more invisible bar at 0. The ratios decrease after that but they are still bigger than 1 through $k = 16$. The histogram rises till it reaches its peak at $k = 16$. You can see that $R(16) = 1.1666 > 1$. Then the ratios drop below one, so the histogram starts going down.

### Mode of the Binomial
A *mode* of a discrete distribution is a possible value that has the highest probability. There may be more than one such value, so there may be more than one mode.

We have seen that once the ratio $R(k)$ drops below 1, it stays below 1, so the histogram keeps falling. To identify the mode, therefore, we will find all values of $k$ such that $R(k) \ge 1$.

Let $q = 1-p$. Every value $k$ for which $R(k) \ge 1$ must satisfy

$$
\big( \frac{n+1}{k} - 1 \big) \frac{p}{q} ~ \ge ~ 1
$$

That is,

$$
\frac{n+1}{k} ~ \ge ~ \frac{q}{p} + 1 ~ = ~ \frac{1}{p}
$$

which is equivalent to

$$
k ~ \le ~ (n+1)p
$$

We have shown that for all $k$ in the range 0 through the integer part of $(n+1)p$, the histogram rises; for larger $k$, it falls.

Therefore the peak of the histogram is at the largest $k$ in this range. That's the integer part of $(n+1)p$.

So the integer part of $(n+1)p$ is a mode of the binomial.

Because the odds ratios are non-decreasing in $k$, the only way in which there can be more than one mode is if there is a $k$ such that $R(k) = 1$. In that case, $P(k) = P(k-1)$ and therefore both $k$ and $k-1$ will be modes. To summarize:

The **mode** of the binomial $(n, p)$ distribution is the integer part of $(n+1)p$. If $(n+1)p$ is an integer, then $(n+1)p - 1$ is also a mode.

To see that this is consistent with what we observed in our numerical example above, let's calculate $(n+1)p$ in that case.

```py-cell
{"n": 3, "code": "(n+1) * p", "output": "16.799999999999997", "figure": null, "page": "d140-ch06-random-counts/6.5"}
```

The integer part of $(n+1)p$ is 16, which is the mode that we observed.

But in fact, $np$ is a more natural quantity to calculate. For example, if you are counting the number of heads in 100 tosses of a coin, then the distribution is binomial $(100, 1/2)$ and you naturally expect $np = 50$ heads. You don't want to be worrying about $101 \times (1/2)$.

In fact you don't have to worry when $n$ is large, because then $np$ and $(n+1)p$ are pretty close. In a later section we will examine a situation in which you can use $np$ to get an approximation to the shape of the binomial distribution when $n$ is large.

*Source: Adhikari & Pitman, Data 140 Textbook, §6.5 Odds Ratios, rev 251e102.*

## 6.6 The Law of Small Numbers

The consecutive odds ratios of the binomial $(n, p)$ distribution help us derive an approximation for the distribution when $n$ is large and $p$ is small. The approximation is sometimes called the *law of small numbers* because it approximates the distribution of the number of successes when the chance of success is small: you only expect a small number of successes.

As an example, here is the binomial $(1000, 2/1000)$ distribution. Note that $1000$ is large, $2/1000$ is pretty small, and $1000 \times (2/1000) = 2$ is the natural number of successes to be thinking about.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\ndef plot_pmf(values, probabilities, event=None):\n    plt.bar(values, probabilities, width=0.92, edgecolor=\"white\", label=\"Distribution\")\n    if event is not None:\n        selected = np.isin(values, event)\n        plt.bar(np.asarray(values)[selected], probabilities[selected], width=0.92,\n                edgecolor=\"white\", label=\"Event\")\n    plt.xlabel(\"Value\")\n    plt.ylabel(\"Probability\")\n\n\ndef binomial_mass(values, n, p):\n    return [comb(n, j) * p**j * (1-p)**(n-j) if 0 <= j <= n else 0 for j in values]\n\n\ndef hypergeom_mass(values, population, good, draws):\n    bad = population - good\n    return [comb(good, j) * comb(bad, draws-j) / comb(population, draws)\n            if 0 <= j <= good and 0 <= draws-j <= bad else 0 for j in values]\n\nfrom math import exp, factorial\n\nk = np.arange(16)\nbin_probs = stats.binom.pmf(k, 1000, 0.002)\nplot_pmf(k, bin_probs)", "output": "", "figure": "/source-figures/d140-ch06-s06-cell1.png", "page": "d140-ch06-random-counts/6.6"}
```

Though the possible values of the number of successes in 1000 trials can be anywhere between 0 and 1000, the *probable* values are all rather small because $p$ is small. That is why we didn't even bother computing the probabilities beyond $k = 15$.

Since the histogram is all scrunched up near 0, only very few bars have noticeable probability. It really should be possible to find or approximate the chances of the corresponding values by a simpler calculation than the binomial formula.

To see how to do this, we will start with $P(0)$.

### Approximating $P(0)$

Remember that $np_n$ is very close to the mode of the binomial $(n, p_n)$ distribution. Now let $n \to \infty$ and $p_n \to 0$ in such a way that $np_n \to \mu > 0$.

There are two reasons for the condition that $np_n$ converges to some positive number $\mu$.

- To ensure that $p_n$ doesn't go to $0$ so fast compared to $n$ that $np_n$ goes to $0$ as well, because in that case all the probability just gets concentrated at the possible value $0$
- To ensure that $p_n$ doesn't go to $0$ so slowly compared to $n$ that $np_n$ goes off to $\infty$, because in that case all the probability drifts off the number line into the void

Let $P_n(k)$ be the binomial $(n, p_n)$ probability of $k$ successes.

Then

$$
P_n(0) = (1 - p_n)^n
\to e^{-\mu} ~~~ \text{as } n \to \infty
$$

One way to see the limit is to appeal to our familiar exponential approxmation:

$$
\log(P_n(0)) =
n \cdot \log \big( 1 - p_n \big)
\sim n(-p_n)
= -np_n
\sim -\mu
$$

when $n$ is large, because $p_n \sim 0$ and $np_n \sim \mu$.

[🎥 Recursive Formula](https://www.youtube.com/watch?v=TmKepZHdOg0)

### Approximating $P(k)$
In general, for fixed $k > 1$,

$$
\begin{align*}
P_n(k) &= P_n(k-1)R_n(k) \\ \\
&= P_n(k-1)\frac{n-k+1}{k} \cdot \frac{p_n}{1-p_n} \\ \\
&= P_n(k-1) \big( \frac{np_n}{k} - \frac{(k-1)p_n}{k} \big)
\frac{1}{1 - p_n} \\ \\
&\sim P_n(k-1) \cdot \frac{\mu}{k}
\end{align*}
$$

when $n$ is large, because $k$ is constant, $np_n \to \mu$, $p_n \to 0$, and $1-p_n \to 1$.

For large $n$, remember that $P_n(0) \sim e^{-\mu}$. So

$$
\begin{align*}
P_n(1) ~ &\sim ~ e^{-\mu}\cdot\frac{\mu}{1} \\
P_n(2) ~ &\sim ~ P_n(1)\cdot\frac{\mu}{2} ~ \sim ~ e^{-\mu}\cdot\frac{\mu}{1}\cdot\frac{\mu}{2}
\end{align*}
$$


By induction, this implies the following approximation for each fixed $k$.

$$
P_n(k) ~ \sim ~ e^{-\mu} \cdot \frac{\mu}{1} \cdot \frac{\mu}{2}
\cdots \frac{\mu}{k}
~ = ~ e^{-\mu} \frac{\mu^k}{k!}
$$

if $n$ is large, under all the additional conditions we have assumed. Here is a formal statement.

[🎥 Poisson Approximation](https://www.youtube.com/watch?v=5w1SnSOSTOo)

### Poisson Approximation to the Binomial
Let $n \to \infty$ and $p_n \to 0$ in such a way that $np_n \to \mu > 0$. Let $P_n(k)$ be the binomial $(n, p_n)$ probability of $k$ successes. Then for each $k$ such that $0 \le k \le n$,

$$
P_n(k) \sim e^{-\mu} \frac{\mu^k}{k!} ~~~
\text{for large } n
$$

This is called the Poisson approximation to the binomial. The parameter of the Poisson distribution is $\mu \sim np_n$ for large $n$.

The distribution is named after its originator, the French mathematician [Siméon Denis Poisson](https://en.wikipedia.org/wiki/Siméon_Denis_Poisson) (1781-1840).

> [!quiz] Quick Check
> Let $X$ have the binomial $(5000, 1/2000)$ distribution. What is the Poisson approximation to $P(X = 5)$?
>
> > [!answer]- Answer
> > $e^{-2.5} \frac{2.5^5}{5!}$

The terms in the approximation are proportional to the terms in the series expansion of $e^{\mu}$:

$$
\frac{\mu^k}{k!}, ~~ k \ge 0
$$

The expansion is infinite, but we are only going up to a finite (though large) number of terms $n$. You now start to see the value of being able to work with probability spaces that have an infinite number of possible outcomes.

We'll get to that in a later section. For now, let's see if the approximation we derived is any good.

### Poisson Probabilities in Python
Use `stats.poisson.pmf` just as you would use `stats.binomial.pmf`, but keep in mind that the Poisson has only one parameter.

Suppose $n = 1000$ and $p = 2/1000$. Then the exact binomial chance of 3 successes is

```py-cell
{"n": 2, "code": "stats.binom.pmf(3, 1000, 2/1000)", "output": "0.18062773231732265", "figure": null, "page": "d140-ch06-random-counts/6.6"}
```

The approximating Poisson distribution has parameter $1000 \times (2/1000) = 2$, and so the Poisson approximation to the probability above is

```py-cell
{"n": 3, "code": "stats.poisson.pmf(3, 2)", "output": "0.18044704431548356", "figure": null, "page": "d140-ch06-random-counts/6.6"}
```

Not bad. To compare the entire distributions, first create the two distribution objects:

```py-cell
{"n": 4, "code": "k = np.arange(16)\nbin_probs = stats.binom.pmf(k, 1000, 0.002)\npoi_probs = stats.poisson.pmf(k, 2)", "output": "", "figure": null, "page": "d140-ch06-random-counts/6.6"}
```

```py-cell
{"n": 5, "code": "plt.bar(k - 0.2, bin_probs, width=0.4, label=\"Binomial (1000, 2/1000)\")\nplt.bar(k + 0.2, poi_probs, width=0.4, label=\"Poisson (2)\")\n_ = plt.legend()", "output": "", "figure": "/source-figures/d140-ch06-s06-cell5.png", "page": "d140-ch06-random-counts/6.6"}
```

Does it look as though there is only one histogram? That's because the approximation is great! Here are the two histograms individually.

```py-cell
{"n": 6, "code": "plot_pmf(k, bin_probs)", "output": "", "figure": "/source-figures/d140-ch06-s06-cell6.png", "page": "d140-ch06-random-counts/6.6"}
```

```py-cell
{"n": 7, "code": "plot_pmf(k, poi_probs)", "output": "", "figure": "/source-figures/d140-ch06-s06-cell7.png", "page": "d140-ch06-random-counts/6.6"}
```

In lab, you will use total variation distance to get a bound on the error in the approximation.

A reasonable question to ask at this stage is, "Well that's all very nice, but why should I bother with approximations when I can just use Python to compute the exact binomial probabilities using `stats.binom.pmf`?"

Part of the answer is that if a function involves parameters, you can't understand how it behaves by just computing its values for some particular choices of the parameters. In the case of Poisson probabilities, we will also see shortly that they form a powerful distribution in their own right, on an infinite set of values.

*Source: Adhikari & Pitman, Data 140 Textbook, §6.6 The Law of Small Numbers, rev 251e102.*

## 6.7 Exercises

> [!quiz] Exercise 1
> A coin is tossed 12 times. Find the chance that
>
> (a) there are six heads
>
> (b) there are more than four tails
>
> (c) one of the faces appears twice as many times as the other

> [!quiz] Exercise 2
> If you bet on “red” at roulette, your chance of winning is 18/38. Successive bets are independent of each other. Suppose you keep betting on red and stop when you have won a total of six bets.
>
> (a) What is the chance that you place exactly 10 bets?
>
> (b) What is the chance that you place more than 10 bets?

> [!quiz] Exercise 3
> Each move in the game Monopoly is based on the total number of spots showing on two rolls of a die. Let $X$ be the number of times I see a total of four spots in my next 10 moves in Monopoly. Find $P(X =2)$.

> [!quiz] Exercise 4
> A class consists of 40 freshmen, 60 sophomores, 30 juniors, and 20 seniors. A simple random sample of 10 students is taken.
>
> (a) Find the distribution of the number of sophomores in the sample.
>
> (b) Find the joint distribution of the numbers of freshmen and sophomores in the sample.
>
> (c) Find the conditional distribution of the number of freshmen in the sample given that there are 4 sophomores in the sample.

> [!quiz] Exercise 5
> Suppose $X$ has the binomial $(48, 0.16)$ distribution. Define the probability histogram of $X$ to be *rising at $k$* if $P(X = k) > P(X = k-1)$.
>
> (a) Without using `scipy` or any factorials or combinatorial terms, say whether or not the probability histogram of $X$ is rising at 8.
>
> (b) Is it rising at 7? What about at 9?

> [!quiz] Exercise 6
> A die is rolled 10 times. Find the chance that the face that has six spots does not appear and every other face appears two times.

> [!quiz] Exercise 7
> If you bet a dollar on a “split” at roulette, you have a 2/38 chance of winning. If you win the bet, your net gain is \$17. If you lose the bet, you lose your dollar.
>
> Suppose you make 100 bets. Find the chance that you come out ahead, that is, the chance that you end up with more money than you had at the start.

> [!quiz] Exercise 8
> A city has one million residents, of whom 48% have some college education. A simple random sample of 200 residents is taken.
>
> (a) What is the chance that the majority (more than half) of the sampled residents have some college education?
>
> (b) Find the binomial approximation to the chance in Part (a).
>
> (c) Do you think the binomial approximation in Part (b) is justified? Why or why not?

> [!quiz] Exercise 9
> Dibya and Jason are playing tennis. The game consists of a sequence of sets. The first player to win $s$ sets wins the match. Suppose the probability that Jason wins a set is $p$ independent of the result of any other set. What is the probability that Jason wins the match?

> [!quiz] Exercise 10
> A test for a disease produces a correct result with chance 0.99. Suppose the test is run on 300 patients, independently of each other.
>
> (a)  What is the chance that for at least 295 patients the result is correct? Find the numerical value.
>
> (b)  Justify a Poisson approximation for the chance in (a) and find the value of the approximation.

> [!quiz] Exercise 11
> Seven dice are rolled. Find the probabilities of each of the following events:
>
> (a) exactly two sixes
>
> (b) two fours, two fives, and three sixes
>
> (c) three of one face and four of another
>
> (d) each face appears
>
> (e) three each of two different faces

> [!quiz] Exercise 12
> The Early Start Denver Model (EDSM) is a developmental behavioral intervention for toddlers diagnosed with Autism Spectrum Disorder. In a [randomized controlled trial](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4951085/) to evaluate the efficacy of ESDM, 48 children were assigned randomly to an ESDM group and a control group.
>
> You can assume that a simple random sample of 24 children was chosen for the ESDM group and the remainder for the control group. In this exercise you will analyze some of the data from the study using [Fisher's Exact Test](http://prob140.org/textbook/content/Chapter_06/03_Hypergeometric_Distribution.html#fisher-s-exact-test), one of the primary tools used in the paper.
>
> You will need Python to compute numerical values of the probabilities.
>
> (a) As in all RCTs, researchers studied the compositions of the treatment and control groups before the start of the interventions, to see how similar or different the two groups were just due to the random assignment.
>
> Children in the study had two levels of Autistic Spectrum Disorder, one less severe than the other. Of the 48 children in the study, 9 had the less severe kind, and 3 of them were assigned to the treatment group.
>
> What is the chance that randomization would result in 3 or fewer of the 9 children with the less severe condition being assigned to the treatment group? Find the numerical value of the chance and say what it suggests about the randomization.
>
> (b) The paper's report of the calculation in Part (a) says, "At baseline, the diagnoses in each group were not significantly different (Fisher’s exact test, P =.461)." What is the relation between the $P$-value reported in the paper and the answer you got in (a)? Explain where the difference comes from and show how the value of $0.461$ arises.
>
> (c) After two years, 7 children in the ESDM group had improved outcomes compared with 1 child in the control group. Use these data and Fisher's exact test to draw a conclusion about whether or not the treatment was beneficial.
>
> [The authors of the paper performed a more complicated test but their conclusion is consistent with the conclusion here.]

*Source: Adhikari & Pitman, Data 140 Textbook, §6.7 Exercises, rev 251e102.*
