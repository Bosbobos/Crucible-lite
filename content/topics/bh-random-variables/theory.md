# Random variables and their distributions

## 3.1 Random variables

**Definition 3.1.1.** Given an experiment with sample space $S$, a random variable is a function from $S$ to the real numbers $\mathbb R$.

A random variable $X$ assigns a numerical value $X(s)$ to each possible outcome $s$. The mapping itself is deterministic; the randomness comes from the experiment, in which an outcome is chosen according to the probability function $P$. After the outcome has been realized, the random variable crystallizes into the numerical value $X(s)$.

**Definition 3.2.1.** A random variable is discrete if there is a finite or countably infinite list of values which contains its value with probability 1. Its support is the set of values $x$ for which $P(X=x)>0$.

**Definition 3.2.2 (Probability mass function).** The PMF of a discrete random variable $X$ is

$$
p_X(x)=P(X=x).
$$

Here $\{X=x\}$ is an event: the set of outcomes $s$ to which $X$ assigns the number $x$. It makes sense to take its probability. It does not make sense to write “$P(X)$”: probabilities are assigned to events, not to random variables.

*Source: §§3.1–3.2, pp. 92, 94–95; PDF pp. 110, 112–113.*

## 3.2 Sum of die rolls

> [!quiz] Example 3.2.5 (Sum of die rolls)
> We roll two fair six-sided dice. Let $T=X+Y$ be the total, where $X$ and $Y$ are the individual rolls. Find the PMF of $T$.
>
> > [!solution]- Solution
> > The sample space has 36 equally likely ordered pairs. Counting pairs with each sum gives
> > $$
> > \begin{aligned}
> > P(T=2)=P(T=12)&=1/36,\\
> > P(T=3)=P(T=11)&=2/36,\\
> > P(T=4)=P(T=10)&=3/36,\\
> > P(T=5)=P(T=9)&=4/36,\\
> > P(T=6)=P(T=8)&=5/36,\\
> > P(T=7)&=6/36.
> > \end{aligned}
> > $$
> > For other values of $t$, $P(T=t)=0$.

The individual rolls have the same distribution but are different random variables. Having the same distribution does not mean that two random variables always take the same value.

*Source: Example 3.2.5, p. 97; PDF p. 115.*

## 3.3 Bernoulli and Binomial

**Definition 3.3.1 (Bernoulli distribution).** An r.v. $X$ has the Bernoulli distribution with parameter $p$ if $P(X=1)=p$ and $P(X=0)=1-p$, where $0<p<1$. We write $X\sim\operatorname{Bern}(p)$.

An experiment resulting in success or failure is a Bernoulli trial. Its indicator of success is a Bernoulli random variable.

**Story 3.3.4 (Binomial distribution).** Suppose $n$ independent Bernoulli trials are performed, each with the same success probability $p$. The number of successes has distribution $\operatorname{Bin}(n,p)$.

**Theorem 3.3.5 (Binomial PMF).** If $X\sim\operatorname{Bin}(n,p)$,

$$
P(X=k)=\binom nk p^k(1-p)^{n-k},\qquad k=0,1,\ldots,n.
$$

*Proof.* Each specific sequence of $k$ successes and $n-k$ failures has probability $p^k(1-p)^{n-k}$. There are $\binom nk$ such sequences, since we choose the positions of the successes. The PMF sums to 1 by the binomial theorem.

*Source: §3.3, pp. 100–101; PDF pp. 118–119.*

## 3.4 Hypergeometric

**Story 3.4.1.** An urn contains $w$ white and $b$ black balls. Draw $n$ balls at random without replacement, with all samples of size $n$ equally likely. The number of white balls has distribution $\operatorname{HGeom}(w,b,n)$.

**Theorem 3.4.2 (Hypergeometric PMF).**

$$
P(X=k)=\frac{\binom wk\binom b{n-k}}{\binom{w+b}n},
$$

for integers satisfying $0\le k\le w$ and $0\le n-k\le b$, and 0 otherwise.

*Proof.* Choose the $k$ white balls and $n-k$ black balls. The multiplication rule gives the numerator; the denominator counts all equally likely samples. The sum of the numerators is the denominator, by Vandermonde’s identity.

The essential structure is a population with two sets of tags: white or black, and sampled or not sampled. At least one tagging is assigned completely at random. The random variable counts the twice-tagged items.

*Source: §3.4, pp. 103–104; PDF pp. 121–122.*

## 3.6 Cumulative distribution functions

**Definition 3.6.1.** The cumulative distribution function of an r.v. $X$ is

$$
F_X(x)=P(X\le x).
$$

Unlike the PMF, which only discrete r.v.s possess, the CDF is defined for all random variables. For a discrete random variable, the CDF at $x$ is the sum of the PMF over values at most $x$. The height of a jump at $x$ is $P(X=x)$.

**Theorem 3.6.3 (Valid CDFs).** A CDF is increasing, right-continuous, and satisfies

$$
\lim_{x\to-\infty}F_X(x)=0,\qquad\lim_{x\to\infty}F_X(x)=1.
$$

“Increasing” here allows flat regions: $x_1\le x_2$ implies $F_X(x_1)\le F_X(x_2)$.

*Source: §3.6, pp. 108–109; PDF pp. 126–127.*

## 3.8 Independence of random variables

**Definition 3.8.1.** The random variables $X$ and $Y$ are independent if

$$
P(X\le x,Y\le y)=P(X\le x)P(Y\le y)
$$

for all real $x,y$. In the discrete case, equivalently,

$$
P(X=x,Y=y)=P(X=x)P(Y=y)
$$

for all values in their supports. The equality must hold for every choice, not merely for one pair of values.

For $X_1,\ldots,X_n$, independence means

$$
P(X_1\le x_1,\ldots,X_n\le x_n)=\prod_{j=1}^{n}P(X_j\le x_j)
$$

for every real $x_1,\ldots,x_n$. Infinitely many random variables are independent when every finite subset is independent.

*Source: §3.8, p. 117; PDF p. 135.*

## 4.3 Geometric and First Success

**Story 4.3.1.** Perform independent Bernoulli trials with success probability $p\in(0,1)$ until a success occurs. The number $X$ of failures before the first success has distribution $\operatorname{Geom}(p)$.

Writing $q=1-p$, a string of $k$ failures followed by a success has probability $q^kp$. Thus

$$
P(X=k)=q^kp,\qquad k=0,1,2,\ldots.
$$

The PMF sums to 1 because $p\sum_{k=0}^{\infty}q^k=p/(1-q)=1$.

**Biohazard 4.3.3 (Conventions for the Geometric).** Some sources count the successful trial as well. This book excludes the success from the Geometric distribution.

**Definition 4.3.4 (First Success).** The total number $Y$ of trials, including the first success, has distribution $\operatorname{FS}(p)$. Then $Y-1\sim\operatorname{Geom}(p)$.

**Examples 4.3.5–4.3.6.** Differentiating the geometric series gives

$$
\sum_{k=0}^{\infty}kq^{k-1}=\frac1{(1-q)^2},
$$

and hence

$$
E(X)=\sum_{k=0}^{\infty}kq^kp=\frac qp,\qquad E(Y)=E(X+1)=\frac1p.
$$

*Source: §4.3, pp. 145–146; PDF pp. 163–164.*

## 4.3 Negative Binomial

**Story 4.3.7.** In independent Bernoulli trials with success probability $p$, let $X$ count failures before the $r$th success. Then $X\sim\operatorname{NBin}(r,p)$.

**Theorem 4.3.8.** With $q=1-p$,

$$
P(X=n)=\binom{n+r-1}{r-1}p^rq^n,\qquad n=0,1,2,\ldots.
$$

The last trial must be a success. Among the other $n+r-1$ positions, choose $r-1$ positions for the remaining successes. Each resulting string has probability $p^rq^n$.

The Binomial counts successes in a fixed number of trials; the Negative Binomial counts failures until a fixed number of successes. Their stopping rules differ.

*Source: §4.3, p. 147; PDF p. 165.*

## 4.7 Poisson

**Definition 4.7.1.** If $X\sim\operatorname{Pois}(\lambda)$, where $\lambda>0$, its PMF is

$$
P(X=k)=\frac{e^{-\lambda}\lambda^k}{k!},\qquad k=0,1,2,\ldots.
$$

This sums to 1 by the Taylor series for $e^\lambda$.

**Example 4.7.2 (Poisson expectation and variance).** Taking a factor $\lambda$ out of the expectation sum gives

$$
E(X)=e^{-\lambda}\sum_{k=1}^{\infty}k\frac{\lambda^k}{k!}=\lambda e^{-\lambda}\sum_{k=1}^{\infty}\frac{\lambda^{k-1}}{(k-1)!}=\lambda.
$$

Differentiating the exponential series twice gives $E(X^2)=\lambda(1+\lambda)$, and so $\operatorname{Var}(X)=\lambda$.

*Source: §4.7, pp. 161–162; PDF pp. 179–180. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
