# Chapter 7: Poissonization

## Poissonization

A binomial $(n, p)$ random variable has a finite number of values: it can only be between 0 and $n$. But now that we are studying the behavior of binomial probabilities as $n$ gets large, it is time to move from finite outcome spaces to spaces that are infinite.

Our first example of a probability distribution on infinitely many values is motivated by the approximation we have developed for the binomial $(n, p)$ distribution when $n$ is large and $p$ is small. This is the family of *Poisson* distributions, which has powerful relations with many other distribution families.

*Source: Adhikari & Pitman, Data 140 Textbook, Poissonization, rev 251e102.*

## 7.1 Poisson Distribution

We know that when $n$ is large and $p$ is small, the chance of $k$ successes in $n$ i.i.d. Bernoulli $(p)$ trials is roughly

$$
P(k) ~ \approx ~ e^{-\mu} \frac{\mu^k}{k!}, ~~ k = 0, 1, 2, \ldots, n
$$
where $\mu = np$.

The terms in the approximation are proportional to terms in the series expansion of $e^\mu$, but *that expansion is infinite*. It doesn't stop at $n$, so we won't either.

A little care is required before we go further. First, we must state the additivity axiom of probability theory in terms of countably many outcomes:

If events $A_1, A_2, \ldots$ are mutually exclusive, then

$$
P(\bigcup_{i=1}^\infty A_i) ~ = ~ \sum_{i=1}^\infty P(A_i)
$$

This is called the *countable additivity* axiom, in contrast to the finite additivity axiom we have thus far assumed. It doesn't follow from finite additivity, but of course finite additivity follows from it.

In this course, we will not go into the technical aspects of countable additivity and the existence of probability functions that satisfy the axioms on the spaces that interest us. But those technical aspects do have to be studied before you can develop a deeper understanding of probability theory. If you want to do that, a good start is to take Real Analysis and then Measure Theory.

While in this course, you don't have to worry about it. Just assume that all our work is consistent with the axioms.

Here is our first infinite valued distribution.

[🎥 Poisson Distribution](https://www.youtube.com/watch?v=mc9r6cgXaHY)

### Poisson Probabilities
A random variable $X$ has the *Poisson distribution with parameter $\mu > 0$* if

$$
P(X = k) ~ = ~ e^{-\mu} \frac{\mu^k}{k!}, ~~~~ k = 0, 1, 2, \ldots
$$

The terms are proportional to the terms in the infinte series expansion of $e^{\mu}$. These terms $\frac{\mu^k}{k!}$ for $k \ge 0$ determine the shape of the distribution.

The constant of proportionality is $e^{-\mu}$. It doesn't affect the shape of the histogram. It just ensures that the probabilities add up to 1.

$$
\sum_{k=0}^\infty P(X = k)
~ = ~ \sum_{k=0}^\infty e^{-\mu} \frac{\mu^k}{k!}
~ = ~ e^{-\mu} \sum_{k=0}^\infty \frac{\mu^k}{k!}
~ = ~ e^{-\mu} \cdot e^{\mu} ~ = ~ 1
$$

Keep in mind that the Poisson is a distribution in its own right. It does not have to arise as a limit, though it is sometimes helpful to think of it that way. Poisson distributions are often used to model counts of rare events, not necessarily arising out of a binomial setting.

> [!quiz] Quick Check
> The number of raisins in a cookie has the Poisson $(3)$ distribution. Find the chance that there are more than 4 raisins in the cookie. Don't leave infinite sums in your answer.
>
> > [!answer]- Answer
> > $1 - \sum_{k=0}^4 e^{-3}\frac{3^k}{k!}$

### An Interpretation of the Parameter
To understand the parameter $\mu$ of the Poisson distribution, a first step is to notice that mode of the distribution is just around $\mu$. Here is an example where $\mu = 3.74$. No computing system can calculate infinitely many probabilities, so we have just calculated the Poisson probabilities till the sum is close enough to 1.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy.stats import poisson\n\nmu = 3.74\nk = np.arange(20)\nprobabilities = poisson.pmf(k, mu)\nplt.bar(k, probabilities, width=1, edgecolor=\"white\")\nplt.title(f\"Poisson ({mu:g})\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.show()", "output": "<data140-cell>:13: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch07-s01-cell1.png", "page": "d140-ch07-poissonization/7.1"}
```

The mode is 3. To find a formula for the mode, follow the process we used for the binomial: calculate the consecutive odds ratios, notice that they are decreasing, and see where they cross 1. This is left to you as an exercise. Your calculations should conclude the following:

The **mode** of the Poisson distribution is the integer part of $\mu$. That is, the most likely value is $\mu$ rounded *down* to an integer. If $\mu$ is an integer, both $\mu$ and $\mu - 1$ are modes.

```py-cell
{"n": 2, "code": "mu = 4\nk = np.arange(20)\nprobabilities = poisson.pmf(k, mu)\nplt.bar(k, probabilities, width=1, edgecolor=\"white\")\nplt.title(f\"Poisson ({mu:g})\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.show()", "output": "<data140-cell>:8: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch07-s01-cell2.png", "page": "d140-ch07-poissonization/7.1"}
```

In later chapters we will learn a lot more about the parameter $\mu$ of the Poisson distribution. For now, just keep in mind that the most likely value is essentially $\mu$.

[🎥 Sum of Independent Poissons](https://www.youtube.com/watch?v=BJ-hAV1TiHk)

### Sums of Independent Poisson Variables
Let $X$ have the Poisson ($\mu$) distribution, and let $Y$ independent of $X$ have the Poisson ($\lambda$) distribution. Then the sum $S = X+Y$ has the Poisson ($\mu + \lambda$) distribution.

To prove this, first notice that the possible values of $S$ are the non-negative integers.  For a non-negative integer $s$, find $P(S = s)$ by partitioning the event according to values of $X$, keeping in mind that both $X$ and $Y$ have to be non-negative because both are Poisson.

$$
\begin{align*}
P(S = s) &= \sum_{k=0}^s P(X=k, Y=s-k) \\
&= \sum_{k=0}^s e^{-\mu} \frac{\mu^k}{k!} \cdot e^{-\lambda} \frac{\lambda^{s-k}}{(s-k)!} \\
&= e^{-(\mu+\lambda)} \frac{1}{s!} \sum_{k=0}^s
\frac{s!}{k!(s-k)!} \mu^k \lambda^{s-k} \\
&= e^{-(\mu+\lambda)} \frac{(\mu+\lambda)^s}{s!}
\end{align*}
$$

by the binomial expansion of $(\mu+\lambda)^s$. This is the Poisson $(\mu + \lambda)$ probability formula for the value $s$.

One important application of this result is that if $X_1, X_2, \ldots , X_n$ are i.i.d. Poisson $(\mu)$ variables, then their sum $X_1 + X_2 + \ldots + X_n$ has the Poisson $(n\mu)$ distribution.

> [!quiz] Quick Check
> In a grocery store line, the number of people younger than 25 has the Poisson $(4)$ distribution. Independently, the number of people aged 25 and older has the Poisson $(2)$ distribution. Find the chance that there are $10$ people in the line.
>
> > [!answer]- Answer
> > $e^{-6}\frac{6^{10}}{10!}$

*Source: Adhikari & Pitman, Data 140 Textbook, §7.1 Poisson Distribution, rev 251e102.*

## 7.2 Poissonizing the Binomial

Suppose $N_H$ is the number of heads in 100 tosses of a coin, and $N_T$ the number of tails. Then $N_H$ and $N_T$ are far from independent. They are linear functions of each other because $N_T = 100 - N_H$.

The same is true of any fixed number of tosses: if you know the number of heads, then you also know the number of tails.

In any fixed number of Bernoulli trials, the number of successes and the number of failures are as dependent as it gets. If you know one, you know the other.

However, something remarkable happens when the *number of trials is itself random and has a Poisson distribution.* After we see what happens, we will be able to understand why it matters.

[🎥 Poisson Number of Trials](https://www.youtube.com/watch?v=lnLUsr24r88)

### Randomizing the Number of Bernoulli Trials

Let $N$ have the Poisson $(\mu)$ distribution, let $S$ be the number of successes in $N$ i.i.d. Bernoulli $(p)$ trials. More formally:
- Given $N = 0$, define $S$ to be 0 with probability 1. Given that there are no trials, there are also no successes.
- For $n \ge 1$, let the conditional distribution of $S$ given $N = n$ be binomial $(n, p)$.

Then the joint distribution of $N$ and $S$ is given by:

$$
P(N=n, S=s) ~ = ~ e^{-\mu}\frac{\mu^n}{n!} \cdot
\frac{n!}{s!(n-s)!} p^s(1-p)^{n-s}, ~~ 0 \le s \le n
$$

You should check that the formula is correct when $n=0$.

We can sum the terms in this joint distribution appropriately to get the marginal distribution of $S$.

[🎥 Poisson Number of Successes](https://www.youtube.com/watch?v=JQT1NQNbxsQ)

### A Poisson Number of Successes
The possible values of $S$ are $0, 1, 2, \ldots$ with no upper limit because there is no upper limit on the possible values of $N$. For $s \ge 0$,

$$
\begin{align*}
P(S = s) &= \sum_{n=s}^\infty P(N=n, S=s) \\ \\
&= \sum_{n=s}^\infty e^{-\mu}\frac{\mu^n}{n!} \cdot
\frac{n!}{s!(n-s)!} p^sq^{n-s} ~~~~ \text{where } q = 1-p \\ \\
&= e^{-\mu} \frac{\mu^sp^s}{s!} \sum_{n=s}^\infty
\frac{\mu^{n-s}q^{n-s}}{(n-s)!} \\ \\
&= e^{-\mu} \frac{(\mu p)^s}{s!} \sum_{n=s}^\infty
\frac{(\mu q)^{n-s}}{(n-s)!} \\ \\
&= e^{-\mu} \frac{(\mu p)^s}{s!} \sum_{j=0}^\infty
\frac{(\mu q)^j}{j!} \\ \\
&= e^{-\mu} \frac{(\mu p)^s}{s!} e^{\mu q} \\ \\
&= e^{-\mu p} \frac{(\mu p)^s}{s!} ~~ \text{because } \mu p+ \mu q = \mu
\end{align*}
$$

Thus the distribution of $S$ is Poisson with parameter $\mu p$.

Notice what we have just proved.

- If the number of trials $n$ is fixed, you know that the distribution of the number of successes is binomial $(n, p)$.
- But if the the number of trials is random with a Poisson $(\mu)$ distribution, then the distribution of the number of successes is Poisson $(\mu p)$.

This is a major step in *Poissonizing* the binomial.

The best is yet to come, but let's take a moment to look at the result numerically. Suppose you run a Poisson $(12)$ number of i.i.d. Bernoulli $(1/3)$ trials. Then the number of trials is most likely to be somewhere around 12, but you can't say exactly what it will be because it's random. What we have shown is that the number of successes is Poisson with parameter $12 \times \frac{1}{3} = 4$.

The parameter 4 is not hard to understand intuitively. You're most likely to see around 12 trials, and about 1/3 of them are going to be successes, so you're most likely to see around 4 successes.

> [!quiz] Quick Check
> Each time I throw a dart, I have chance $1/4$ of hitting the bullseye, independently of all other times. Find the chance that I hit the bullseye 5 times if
>
> (a) I throw the dart 24 times
>
> (b) I pick a random number $N$ from a Poisson $(24)$ distribution, and then throw the dart $N$ times
>
> > [!answer]- Answer
> > (a) $\binom{24}{5} 0.25^5 0.75^{19}$
> >
> > (b) $e^{-6}\frac{6^5}{5!}$

[🎥 Successes and Failures](https://www.youtube.com/watch?v=2qLF6nNWPiw)

### Successes and Failures are Independent
Yes, you read that right. If you run a Poisson number of i.i.d. Bernoulli trials, then the number of successes and the number of failures are *independent*.

Randomizing parameters (in this case the number of trials) can have a dramatic effect on the relations between random variables.

Let's prove our result, and then we will see a way in which it is used.

Suppose as before that we are running $N$ i.i.d. Bernoulli $(p)$ trials, where $N$ has the Poisson $(\mu)$ distribution independent of the results of the trials. Also as before, let $S$ be the number of successes.

Now let $F$ be the number of failures. Then the distribution of $F$ is Poisson $(\mu q)$ where $q = 1-p$. This follows by redefining "success" as "failure" in our previous argument.

The joint distribution of $S$ and $F$ is

$$
\begin{align*}
P(S = s, F = f) &= P(N = s+f, S = s) \\ \\
&= e^{-\mu} \frac{\mu^{s+f}}{(s+f)!} \frac{(s+f)!}{s!f!} p^s q^f \\ \\
&= \big( e^{-\mu p} \frac{ (\mu p)^s}{s!} \big)
\big( e^{-\mu q} \frac{ (\mu q)^f}{f!} \big) \\ \\
&= P(S = s)P(F = f)
\end{align*}
$$

This shows that $S$ and $F$ are independent.

### Summary: Poissonization of the Binomial
Suppose you run $N$ i.i.d. Bernoulli $(p)$ trials, where $N$ has the Poisson $(\mu)$ distribution independent of the results of the trials. Let $S$ be the number of successes and $F$ the number of failures, and let $q = 1-p$. Then:

- $S$ has the Poisson $(\mu p)$ distribution
- $F$ has the Poisson $(\mu q)$ distribution
- $S$ and $F$ are independent

For example, suppose 90% of the individuals in a population are of Class A and 10% are of Class B. Suppose you draw $N$ times at random with replacement from the population, where $N$ has the Poisson $(20)$ distribution independent of the results of your draws. Then in your sample,

- the number of people of Class A has the Poisson $(18)$ distribution,
- the number in Class B has the Poisson $(2)$ distribution,
- and the counts in the two classes are independent.

Thus for example the chance that each class appears at least five times in your sample is

$$
\big( \sum_{i=5}^\infty e^{-{18}} \frac{18^i}{i!} \big)
\big( \sum_{j=5}^\infty e^{-{2}} \frac{2^j}{j!} \big)
~ = ~
\big(1 - \sum_{i=0}^4 e^{-{18}} \frac{18^i}{i!} \big)
\big(1- \sum_{j=0}^4 e^{-{2}} \frac{2^j}{j!} \big)
$$

This is just over 5%.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nfrom scipy import stats\n\n(1 - stats.poisson.cdf(4, 18))*(1 - stats.poisson.cdf(4, 2))", "output": "0.052648585218160585", "figure": null, "page": "d140-ch07-poissonization/7.2"}
```

> [!quiz] Quick Check
> Each time I throw a dart, I have chance $1/4$ of hitting the bullseye, independently of all other times. Suppose I pick a random number $N$ from a Poisson $(24)$ distribution, and then throw the dart $N$ times. What is the chance that I hit the bullseye 5 times and miss 10 times?
>
> > [!answer]- Answer
> > $e^{-6}\frac{6^5}{5!} \cdot e^{-18}\frac{18^{10}}{10!}$

*Source: Adhikari & Pitman, Data 140 Textbook, §7.2 Poissonizing the Binomial, rev 251e102.*

## 7.3 Poissonizing the Multinomial

This is just an extension of Poissonizing the binomial.

Suppose you have a sequence of i.i.d. multinomial trials. For example, suppose you are drawing at random with replacement from a population that has $k$ classes of indviduals in proportions $p_1, p_2, \ldots, p_k$.

If you draw a fixed number of times $n$, then the joint distribution of the counts of the classes in the sample is multinomial with parameter $n, p_1, p_2, \ldots, p_k$. For each fixed $i$, the distribution of the count in Class $i$ is binomial $(n, p_i)$.

If you replace the fixed number $n$ of trials by a Poisson $(\mu)$ random number of trials, then the multinomial gets Poissonized as follows:

- For each $i = 1, 2, \ldots , k$, the distribution of $N_i$ is Poisson $(\mu p_i)$.
- The counts $N_1, N_2, \ldots , N_k$ in the $k$ different categories are mutually independent.

We won't go through the proof which is a straightforward extension of the proof in the case $k=2$ given in an earlier section. Rather, we will look at why the result matters.

When the number of trials is fixed, $N_1, N_2, \ldots , N_k$ are all dependent on each other in complicated ways according to the multinomial distribution. But when you let the sample size be a Poisson random variable, then the independence of the counts $N_1, N_2, \ldots , N_k$ lets you quickly calculate the chance of any particular configuration of classes in the sample.

For example, suppose that in your population the distribution of classes is as follows:

- Class 1: 20%
- Class 2: 30%
- Class 3: 50%

Now suppose you draw $N$ independent times where $N$ has the Poisson $(20)$ distribution. Then in the sample,

- the number of Class A individuals has the Poisson distribution with parameter $20$% of $20$, that is Poisson $(4)$,
- the number of Class B individuals has the Poisson $(6)$ distribution,
- the number of Class C indidviduals has the Poisson $(10)$ distribution,
- and these three counts are independent.

Note that the Poisson parameters of the three Class counts must add up to the original Poisson parameter of the distribution of $N$. The independence makes it easy to find the chance of any specified configuration of the three classes in the sample: just multiply the three individual Poisson probabilities.

For example, the chance that you will get at least 3 individuals in Class A, at least 5 in Class B, and at least 8 in Class C is about 42.5%.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nfrom scipy import stats\n\n(1 - stats.poisson.cdf(2, 4))*(1-stats.poisson.cdf(4, 6))*(1-stats.poisson.cdf(7, 10))", "output": "0.4247560204252803", "figure": null, "page": "d140-ch07-poissonization/7.3"}
```

The number of factors in the answer is equal to the number of classes, unlike the inclusion-exclusion formula in which the amount of work increases much more with each additional class, as you have seen in exercises.

> [!quiz] Quick Check
> Suppose I roll a Poisson $(18)$ number of dice. What is the chance that each face appears at most twice?
>
> > [!answer]- Answer
> > $\big( \sum_{k=0}^2 e^{-3}\frac{3^k}{k!} \big)^6$

Poissonization helps data scientists tackle questions like, "How many times must I sample so that my chance of seeing at least one individual of each class exceeds a given threshold?" The answer depends on the distribution of classes in the population, of course, but allowing the sample size be a Poisson random variable can make calculations much more tractable. For applications, see for example the Abstract and References of this [paper](http://people.csail.mit.edu/jayadev/papers/psn_unv_cmp.pdf).

*Source: Adhikari & Pitman, Data 140 Textbook, §7.3 Poissonizing the Multinomial, rev 251e102.*

## 7.4 Exercises

> [!quiz] Exercise 1
> Two radioactive substances emit $\alpha$-particles independently of each other. A counter records a Poisson $(5.41)$ number of particles from one substance and a Poisson $(3.87)$ number of particles from the other. Find the chance that the counter records at most four particles.

> [!quiz] Exercise 2
> A gambler places two different kinds of bets. All her bets are independent of each other.
>
> - She has chance $1/n$ of winning the first kind of bet. She decides to place this bet $n$ times.
> - She has chance $1/m$ of winning the second kind of bet. She decides to place this bet $m$ times.
>
> Suppose $m \ne n$ and assume both $m$ and $n$ are large.
>
> Let $T$ be the total number of bets the gambler wins. Find or approximate the distribution of $T$. Your answer should be one of the famous distributions along with the appropriate parameters.

> [!quiz] Exercise 3
> In the first hour that a bank opens, the customers who enter are of three kinds: those who only require teller service, those who only want to use the ATM, and those who only require special services (neither the tellers nor the ATM). Assume that the numbers of customers of the three kinds are independent of each other and also that:
>
> - the number that only require teller service has the Poisson (6) distribution,
> - the number that only want to use the ATM has the Poisson (2) distribution, and
> - the number that only require special services has the Poisson (1) distribution.
>
> Suppose you observe the bank in the first hour that it opens. In each part below, find the chance of the event described.
>
> (a) 12 customers enter the bank
>
> (b) more than 12 customers enter the bank
>
> (c) customers do enter but none requires special services

> [!quiz] Exercise 4
> On every page of a book, the number of misprints has the Poisson $(\mu)$ distribution, and misprints on different pages are independent of each other.
>
> (a) What is the distribution of the number of misprints on the first 20 pages?
>
> (b) A proof-reader reads the book starting at Page 1. Assume that the proof-reader finds every misprint. What is the chance that he finds the fifth misprint on Page 21?
>
> (c) I also read the book starting at Page 1. Assume that I notice each misprint with chance $3/4$ independently of all other misprints. What is the chance that I notice at least one misprint on the first 20 pages and also miss at least one misprint on those pages?

> [!quiz] Exercise 5
> Let $X_1, X_2, \ldots, X_n$ be i.i.d. Poisson $(\lambda)$ random variables, and let $S_n = X_1 + X_2 + \cdots + X_n$.
>
> Let $A_n = S_n/n$ be the *sample average*. For a non-negative integer $k$, find $P(A_n \le k)$.

> [!quiz] Exercise 6
> Use consecutive odds ratios to find the mode of the Poisson($\mu$) distribution. Be careful about the case where $\mu$ is an integer.

> [!quiz] Exercise 7
> Each car that I see has chance 0.2 of being a hybrid and chance 0.1 of being electric, independently of all other cars.
>
> (a) Suppose I see $15$ cars. Find the chance that I see 3 hybrid cars, 2 electric cars,
> and 10 cars of other types.
>
> (b) Suppose the number of cars I see has the Poisson $(15)$ distribution. Find the chance that I see 3 hybrid cars, 2 electric cars,
> and 10 cars of other types.

> [!quiz] Exercise 8
> Suppose you have $N$ balls where $N$ has the Poisson $(\lambda)$ distribution. Each ball is thrown into into one of $m$ bins chosen uniformly at random, independent of all other balls. Find $P(\text{there is an empty bin})$.

*Source: Adhikari & Pitman, Data 140 Textbook, §7.4 Exercises, rev 251e102.*
