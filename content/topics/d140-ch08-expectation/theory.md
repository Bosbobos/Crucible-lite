# Chapter 8: Expectation

## Expectation

The distribution of a random variable gives us detailed information about how probability is distributed over all the possible values of the variable. But often we would just like a sense of roughly where the distribution is situated on the number line. In other words, we would like some idea of where the center of the distribution is.

As any student who has taken multiple "midterm" exams in a class knows, words like "middle" and "center" don't have a unique meaning. This chapter is about a particular kind of "center" of the distribution of a random variable.

*Source: Adhikari & Pitman, Data 140 Textbook, Expectation, rev 251e102.*

## 8.1 Definition

[🎥 Two Equivalent Definitions](https://www.youtube.com/watch?v=jhKL5nVe0Mk)

The *expectation* of a random variable $X$, denoted $E(X)$, is the average of the possible values of $X$ weighted by their probabilities. This can be calculated in two equivalent ways.

**On the domain of $X$:**

$$
E(X) = \sum_{\omega \in \Omega} X(\omega)P(\omega)
$$

**On the range of $X$:**

$$
E(X) = \sum_{\text{all }x} xP(X=x)
$$

> [!quiz] Quick Check
> Let $X$ be the maximum of two draws at random without replacement from $\{ 1, 2, 3 \}$.
>
> (a) For the outcome $\omega = (3, 1)$ of Draw 1 followed by Draw 2, what is the value of $X(\omega)P(\omega)$?
>
> (b) Show how to calculate $E(X)$ on the range of $X$.
>
> > [!answer]- Answer
> > (a) $3\cdot\frac{1}{6}$
> >
> > (b) $2 \cdot \frac{2}{6} + 3 \cdot \frac{4}{6}$

**Technical Note:** If $X$ has finitely many possible values, the sums above are always well defined and finite. If $X$ can have countably many values (that is, values indexed by 1, 2, 3, $\ldots$), then more care is needed to make sure that the formulas result in a well defined number. We will deal with that issue shortly; for now, assume that the sum is well defined.

Assuming the sums are well defined, it is straightforward to show that these two formulas give the same answer. One way to show it is to group terms in the first sum by the distinct values of $X(\omega)$ over all the different outcomes $\omega$.

The second formula is often given as "the" definition of expectation, but the first can be helpful for understanding properties of expectation. In particular, it shows that if two random variables have the same distribution, then they also have the same expectation.

### Center of Gravity
Suppose $X$ has the distribution given below.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses prob140.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nx = np.arange(1, 6)\nprobs = np.array([0.15, 0.25, 0.30, 0.20, 0.10])\n\nplt.bar(x, probs, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.show()", "output": "<data140-cell>:11: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s01-cell1.png", "page": "d140-ch08-expectation/8.1"}
```

Then by the formula on the range of $X$, we have $E(X) = 2.85$.

```py-cell
{"n": 2, "code": "ev_X = np.sum(x * probs)\nev_X", "output": "2.8499999999999996", "figure": null, "page": "d140-ch08-expectation/8.1"}
```

```py-cell
{"n": 3, "code": "np.dot(x, probs)", "output": "2.85", "figure": null, "page": "d140-ch08-expectation/8.1"}
```

Expectation is often also called *expected value*. But notice that **the "expected value" need not be a possible value of the random variable**. This random variable $X$ can't be 2.85.

But then what does the expected value represent? To see this, first visualize $E(X)$.

```py-cell
{"n": 4, "code": "plt.bar(x, probs, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.axvline(ev_X, color=\"gold\")\nplt.show()", "output": "<data140-cell>:5: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s01-cell4.png", "page": "d140-ch08-expectation/8.1"}
```

If you have studied some physics, you will recognize that the formula we used for the expectation is the same as the formula for the center of gravity of a system in which weights equal to the corresponding probabilities hang from each possible value 1, 2, 3, 4, and 5.

So suppose the histogram is made of cardboard or some rigid material, and imagine trying to balance it on the tip of a pencil held somewhere on the horizontal axis. You'll have to hold the pencil at 2.85 for the figure to balance.

The expectation is the *center* of the distribution in this physical sense: it is the *center of gravity* or *center of mass* of the distribution.

> [!quiz] Quick Check
> True or False: If $X \stackrel{d}{=} Y$ then $E(X) = E(Y)$.
>
> > [!answer]- Answer
> > True

### Long Run Average
You can also think of expectation as the *long run average* value of the random variable when you generate the variable over and over again independently and under identical conditions.

```py-cell
{"n": 5, "code": "rng = np.random.default_rng(140)\nsimulated_X = rng.choice(x, size=10_000, p=probs)\nfrequencies = np.bincount(simulated_X, minlength=6)[1:] / len(simulated_X)\n\nplt.bar(x, frequencies, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Empirical Distribution\")\nplt.axvline(simulated_X.mean(), color=\"gold\")\nplt.show()", "output": "<data140-cell>:10: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s01-cell5.png", "page": "d140-ch08-expectation/8.1"}
```

The average of the 10,000 simulated values of $X$ is very close to $E(X)$ but not exactly equal.

```py-cell
{"n": 6, "code": "simulated_X.mean()", "output": "2.8555", "figure": null, "page": "d140-ch08-expectation/8.1"}
```

This is because of what you can see in the empirical histogram: it looks very much like the probability histogram of $X$. About 15% of the simulated values are 1, about 20% are 2's, and so on, so the average is very close to 2.85.

The similarity of the two histograms is because of the Law of Averages that you saw in Data 8 and that we will establish formally in this course.

[🎥 Existence](https://www.youtube.com/watch?v=9gjBI8SMQis)

### Existence
If $X$ has countably many values, then the sums used to define expectation are infinite and hence are limits of partial sums. But not all sequences of partial sums have limits, and so not all random variables have expectations. Indeed, $E(X)$ is only well defined when the sum is *absolutely convergent*:

$$
E(X) = \sum_{\text{all }x} xP(X=x) ~~~~ \text{provided }
\sum_{\text{all }x} |x|P(X=x) < \infty
$$

That's a bit technical for this level of course, and you will almost never have to deal with non-existent expectations in this course. Just keep in mind that expectation isn't always finite or even well defined.

Here is an example in which you can see that the expectation can't be finite. First notice that the sequence $1/2^n, ~n = 1, 2, 3, \ldots$ is a probability distribution: by summing the geometric series you get 1.

$$
\sum_{k=1}^\infty (\frac{1}{2^n}) ~ = ~ \frac{1}{2} \cdot \frac{1}{1 - \frac{1}{2}} ~ = ~ 1
$$

Now suppose the random variable $X$ has values $2, 4, 8, 16 \ldots$ so that $P(X = 2^n) = 1/2^n$ for $n = 1, 2, 3, \ldots$. Then for every possible value $x$, the product $xP(X=x) = 1$. If you try to add infinitely many 1's, the only sensible answer is infinity.

This problem with expectation happens when the distribution has "mass drifting off to infinity" at a rate that makes it impossible to balance the probability histogram anywhere on the horizontal axis.

> [!quiz] Quick Check
> Let $X$ be the number of spots on one roll of a die. Say whether each of the following statements is True or False.
>
> (a) $E(X)$ does not exist because $X$ can't be $3.5$.
>
> (b) If you roll a die repeatedly, the average number of spots per roll is likely to be about 3.5.
>
> > [!answer]- Answer
> > (a) False; $E(X) = 3.5$
> >
> > (b) True

*Source: Adhikari & Pitman, Data 140 Textbook, §8.1 Definition, rev 251e102.*

## 8.2 Applying the Definition

Now that we have a few ways to think about expectation, let's see why it has such fundamental importance. We will start by directly applying the definition to calculate some expectations. In subsequent sections we will develop more powerful methods to calculate and use expectation.

### Constant
This little example is worth writing out because it gets used all the time. Suppose a random variable $X$ is actually a constant $c$, that is, suppose $P(X = c) = 1$. Then the distribution of $X$ puts all its mass on the single value $c$, and $E(X) = c\cdot 1 = c$. We just write $E(c) = c$.

### Bernoulli and Indicators
If $X$ has the Bernoulli $(p)$ distribution, then $P(X = 1) = p$
and $P(X = 0) = 1-p$. So

$$
E(X) = 0 \cdot (1-p) ~ + ~ 1 \cdot p ~ = ~ p
$$

As you saw earlier, zero/one valued random variables are building blocks for other variables and are called indicators.

Let $A$ be any event. Then the indicator of $A$ is the random variable $I_A$ that is 1 if $A$ occurs and 0 if $A$ doesn't occur. Thus $I_A$ is has the Bernoulli $(P(A))$ distribution and

$$
E(I_A) = P(A)
$$

by our calculation above. Thus every probability is an expectation. We will use this heavily in later sections.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses prob140.\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy.stats import poisson\n\nx = np.array([0, 1])\np = np.array([0.75, 0.25])\n\nplt.bar(x, p, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Bernoulli (0.25)\")\nplt.axvline(0.25, color=\"gold\")\nplt.show()", "output": "<data140-cell>:14: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s02-cell1.png", "page": "d140-ch08-expectation/8.2"}
```

> [!quiz] Quick Check
> Three coins are tossed. Let $I$ be the indicator of the event that all three coins land the same way. Find $E(I)$.
>
> > [!answer]- Answer
> > $\frac{1}{4}$

### Uniform on an Interval of Integers
Let $a$ and $b$ be two integers such that $a < b$. If $X$ has the uniform distribution on the integers $a, a+1, a+2, \ldots, b$, then by symmetry, $E(X)$ is half-way between $a$ and $b$. That's where the probability histogram will balance. So

$$
E(X) = \frac{a+b}{2}
$$

For example, if $X$ has the uniform distribution on $1, 2, \ldots , n$, then

$$
E(X) = \frac{n+1}{2}
$$

An instance of this is if $X$ is the number of spots on one roll of a die. Then $E(X) = 3.5$.

If instead $X$ is uniform on $0, 1, 2, \ldots , n$, then

$$
E(X) = \frac{n}{2}
$$

```py-cell
{"n": 2, "code": "x = np.arange(10)\np = np.full(10, 0.1)\n\nplt.bar(x, p, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Uniform on Integers 0, 1, 2, ..., 9\")\nplt.axvline(4.5, color=\"gold\")\nplt.show()", "output": "<data140-cell>:9: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s02-cell2.png", "page": "d140-ch08-expectation/8.2"}
```

> [!quiz] Quick Check
> Let $D$ be a digit picked at random from the $10$ digits $0$ through $9$. Pick one option: $E(D)$ is equal to
>
> (i) $4$
>
> (ii) $4.5$
>
> (iii) $5$
>
> > [!answer]- Answer
> > (ii)

[🎥 Expectation: Poisson](https://www.youtube.com/watch?v=hq9GiEQ1ZzY)

### Poisson
Let $X$ have the Poisson $(\mu)$ distribution. Then

$$
\begin{align*}
E(X) &= \sum_{k=0}^\infty k e^{-\mu} \frac{\mu^k}{k!} \\ \\
&= e^{-\mu} \mu \sum_{k=1}^\infty \frac{\mu^{k-1}}{(k-1)!} \\ \\
&= e^{-\mu} \mu \sum_{j=0}^\infty \frac{\mu^j}{j!} \\ \\
&= e^{-\mu} \mu e^{\mu} \\ \\
&= \mu
\end{align*}
$$

**We now have an important new interpretation of the parameter of the Poisson distribution.** We saw earlier it was close to the mode; now we know that it is also the balance point or expectation of the distribution. The notation $\mu$ was chosen to stand for "mean".

```py-cell
{"n": 3, "code": "k = np.arange(15)\np = poisson.pmf(k, 2)\n\nplt.bar(k, p, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Poisson (2)\")\nplt.axvline(2, color=\"gold\")\nplt.show()", "output": "", "figure": "/source-figures/d140-ch08-s02-cell3.png", "page": "d140-ch08-expectation/8.2"}
```

> [!quiz] Quick Check
> Let $X$ have the Poisson $(\mu)$ distribution. Say whether each of the following statements is True or False.
>
> (a) If you simulate $X$ repeatedly, the average of the simulated values is likely to be around $\mu$.
>
> (b) The most likely value of $X$ is close to $\mu$.
>
> (c) $P(X > \mu)$ is $0.5$ or close to $0.5$.
>
> > [!answer]- Answer
> > (a) True
> >
> > (b) True
> >
> > (c) False

[🎥 Tail Sum Formula](https://www.youtube.com/watch?v=ctcoolPNZjE)

### Tail Sum Formula

To find the expectation of a non-negative integer valued random variable it is sometimes quicker to use a formula that uses only the *right hand tail* probabilities $P(X > k) = 1 - F(k)$ where $F$ is the cdf of $X$ and $k \ge 0$.

For non-negative integer valued $X$,

$$
E(X) = P(X=1) + 2P(X=2) + 3P(X=3) + \cdots
$$

Rewrite this as

$$
\begin{align*}
E(X) ~ = ~ &P(X=1)\\
+ ~ &P(X=2) + P(X=2)\\
+ ~ &P(X=3) + P(X=3) + P(X=3)\\
+ ~ &P(X=4) + P(X=4) + P(X=4) + P(X=4)\\
+ ~ & ~~~~~~~~ \vdots ~~~~~ + ~~~~~~~~ \vdots ~~~~~ + ~~~~~~~~ \vdots ~~~~~ + ~~~~~~~~ \vdots ~~~~~~
\end{align*}
$$

Add the terms along each column on the right hand side to get the *tail sum formula* for the expectation of a non-negative integer valued random variable.

$$
E(X) = P(X > 0) + P(X > 1) + P(X > 2) + \cdots ~ = ~ \sum_{k=0}^\infty P(X > k)
$$

This formula comes in handy if a random variable has tail probabilities that are easy to find and also easy to sum.

### Geometric
In a sequence of i.i.d. Bernoulli $(p)$ trials, let $X$ be the number of trials till the first success. We will use the word "till" to mean "up to and including".

Let $q = 1-p$. The distribution of $X$ is given by

$$
P(X = k) ~ = ~ P(k-1 \text{ failures followed by a success}) ~ = ~ q^{k-1}p, ~~ k = 1, 2, 3, \ldots
$$

This is called the *geometric* $(p)$ distribution on $\{1, 2, 3, \ldots \}$ because the probabilities are terms in a geometric series.

The right tails of $X$ are simple because for each $k \ge 1$,

$$
P(X > k) ~ = ~ P(\text{first } k \text{ trials are failures}) ~ = ~ q^k
$$

The formula is also true for $k = 0$ because $P(X > 0) = 1 = q^0$.

By the tail sum formula,

$$
E(X) ~ = ~ \sum_{k=0}^\infty q^k ~ = ~ \frac{1}{1-q} ~ = ~ \frac{1}{p}
$$

[🎥 Expectation: Geometric](https://www.youtube.com/watch?v=f2HhYnaGL2U)

> [!quiz] Quick Check
> Find the expectations of the following random variables.
>
> (a) The number of rolls of a die till the face with six spots appears
>
> (b) The number of rolls of a die till a face with more than four spots appears
>
> (c) The number of times a coin is tossed till it lands heads
>
> > [!answer]- Answer
> > (a) 6
> >
> > (b) 3
> >
> > (c) 2

*Source: Adhikari & Pitman, Data 140 Textbook, §8.2 Applying the Definition, rev 251e102.*

## 8.3 Expectations of Functions

Once we have a random variable, we often want to work with functions of it. For example, if a random variables is an estimator, we usually want to see how far it is from the value it is trying to estimate. For example, we might want to see how far a random variable $X$ is from the number 10. That's a function of $X$. Let's call it $Y$. Then

$$
Y = |X - 10|
$$

This section is about finding the expectation of a function of a random variable whose distribution you know. Throughout, we will assume that all the expectations that we are discussing are well defined.

In what follows, let $X$ be a random variable whose distribution (and hence also expectation) are known.

### Linear Function Rule

Let $X$ be a random variable with expectation $E(X)$ and let $Y = aX + b$ for some constants $a$ and $b$.

This kind of transformation happens for example when you change units of measurement.

- If you switch from Celsius to Fahreneheit, then $a = 9/5$ and $b = 32$.
- If you switch from inches to centimeters, then $a = 2.54$ and $b = 0$.

We can find $E(Y)$ by applying the definition of expectation on the domain $\Omega$. For every $\omega \in \Omega$, we have $Y(\omega) = aX(\omega) + b$. So

$$
\begin{align*}
E(Y) ~ &= ~ \sum_{\text{all }\omega} (aX(\omega)+b)P(\omega) \\
&= ~a \sum_{\text{all }\omega} X(\omega)P(\omega ) + ~b \sum_{\text{all }\omega} P(\omega )\\
&= ~aE(X) + b
\end{align*}
$$

For example, $E(2X - 3) = 2E(X) - 3$. Also $E(X/2) = E(X)/2$, and $E(1 - X) = 1 - E(X)$.

The expectation of a linear transformation of $X$ is the linear transformation of the expectation of $X$. This is a handy result as we will often be transforming variables linearly.

> [!quiz] Quick Check
> Let $X$ be a random variable with $E(X) = 5$.
>
> Find $E(20 + 2X - (10 - X))$.
>
> > [!answer]- Answer
> > $25$

But expectation behaves differently under non-linear transformation.

[🎥 Non-linear Function: Observation](https://www.youtube.com/watch?v=BWNa1Ri7eII)

### Non-linear Function Rule
Now let $Y = g(X)$ where $g$ is any numerical function. Remember that $X$ is a function on $\Omega$. So the function that defines the random variable $Y$ is a *composition*:

$$
Y(\omega) = (g \circ X) (\omega) ~~~~~~~~~ \text{for } \omega \in \Omega
$$

This allows us to write $E(Y)$ in three equivalent ways:

**On the range of $Y$**

$$
E(Y) =  \sum_{\text{all }y} yP(Y=y)
$$

**On the domain $\Omega$**

$$
E(Y) = E(g(X)) = \sum_{\omega \in \Omega} (g \circ X) (\omega) P(\omega)
$$

**On the range of $X$**

$$
E(Y) = E(g(X)) = \sum_{\text{all }x} g(x)P(X=x)
$$

As before, it is a straightforward matter of grouping to show that all the forms are equivalent.

The first form looks the simplest, but there's a catch: you need to first find $P(Y=y)$. The second form involves an unnecessarily high level of detail.

The third form is the one to use. It uses the known distribution of $X$. It says that to find $E(Y)$ where $Y = g(X)$ for some function $g$:
- Take a generic value $x$ of $X$.
- Apply $g$ to $x$; this $g(x)$ is a generic value of $Y$.
- Weight $g(x)$ by $P(X=x)$, which is known.
- Do this for all $x$ and add. The sum is $E(Y)$.

The crucial thing to note about this method is that **we didn't have to first find the distribution of $Y$**. That saves us a lot of work.

[🎥 Non-linear Function: Calculation](https://www.youtube.com/watch?v=jVBrCMCzO3o)

Let's see how our method works in some examples.

### Example: $Y = \vert X-3 \vert$
Let $X$ have a distribution we worked with earlier:

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses prob140.\nimport numpy as np\n\nx = np.arange(1, 6)\nprobs = np.array([0.15, 0.25, 0.30, 0.20, 0.10])\ndist = np.column_stack((x, probs))\ndist", "output": "array([[1.  , 0.15],\n       [2.  , 0.25],\n       [3.  , 0.3 ],\n       [4.  , 0.2 ],\n       [5.  , 0.1 ]])", "figure": null, "page": "d140-ch08-expectation/8.3"}
```

Let $g$ be the function defined by $g(x) = \vert x-3 \vert$, and let $Y = g(X)$. In other words, $Y = \vert X - 3 \vert$.

To calculate $E(Y)$, we first have to create a column that transforms the values of $X$ into values of $Y$:

```py-cell
{"n": 2, "code": "y = np.abs(x - 3)\ndist_with_Y = np.column_stack((x, y, probs))\ndist_with_Y", "output": "array([[1.  , 2.  , 0.15],\n       [2.  , 1.  , 0.25],\n       [3.  , 0.  , 0.3 ],\n       [4.  , 1.  , 0.2 ],\n       [5.  , 2.  , 0.1 ]])", "figure": null, "page": "d140-ch08-expectation/8.3"}
```

To get $E(Y)$, find the appropriate weighed average: multiply the `g(x)` and `P(X=x)` columns, and add. The calculation shows that $E(Y) = 0.95$.

```py-cell
{"n": 3, "code": "ev_Y = y @ probs\nev_Y", "output": "0.95", "figure": null, "page": "d140-ch08-expectation/8.3"}
```

### Example: $Y = \min(X, 3)$
Let $X$ be as above, but now let $Y = \min(X, 3)$. We want $E(Y)$. What we know is the distribution of $X$:

```py-cell
{"n": 4, "code": "dist", "output": "array([[1.  , 0.15],\n       [2.  , 0.25],\n       [3.  , 0.3 ],\n       [4.  , 0.2 ],\n       [5.  , 0.1 ]])", "figure": null, "page": "d140-ch08-expectation/8.3"}
```

To find $E(Y)$ we can just go row by row and replace the value of $x$ by the value of $\min(x, 3)$, and then find the weighted average:

```py-cell
{"n": 5, "code": "ev_Y = np.minimum(x, 3) @ probs\nev_Y", "output": "2.45", "figure": null, "page": "d140-ch08-expectation/8.3"}
```

### Example: $E(X(X-1))$ for a Poisson Variable $X$

Let $X$ have the Poisson $(\mu)$ distribution.

$$
\begin{align*}
E(X(X-1)) &= \sum_{k=0}^\infty k(k-1) e^{-\mu} \frac{\mu^k}{k!} \\ \\
&= e^{-\mu} \mu^2 \sum_{k=2}^\infty \frac{\mu^{k-2}}{(k-2)!} \\ \\
&= e^{-\mu}\mu^2 e^\mu \\ \\
&= \mu^2
\end{align*}
$$

In the next section we will use this to find $E(X^2)$. For now, notice that

$$
E(X^2) ~ = ~ \sum_{k=0}^\infty k^2 e^{-\mu} \frac{\mu^k}{k!} ~ \ge ~ \sum_{k=0}^\infty k(k-1) e^{-\mu} \frac{\mu^k}{k!} ~ = ~ E(X(X-1)) ~ = ~ \mu^2
$$

Since $E(X) = \mu$, we have $E(X^2) \ge (E(X))^2$. We will see later that this inequality is true for all random variables for which the expected square is finite.

*Source: Adhikari & Pitman, Data 140 Textbook, §8.3 Expectations of Functions, rev 251e102.*

## 8.4 Additivity

Calculating expectation by plugging into the definition works in simple cases, but often it can be cumbersome or lack insight. The most powerful result for calculating expectation turns out not to be the definition. It looks rather innocuous:

### Additivity of Expectation
Let $X$ and $Y$ be two random variables defined on the same probability space. Then

$$
E(X+Y) = E(X) + E(Y)
$$

Before we look more closely at this result, note that we are assuming that all the expectations exist; we will do this throughout in this course.

And now note that **there are no assumptions about the relation between $X$ and $Y$**. They could be dependent or independent. Regardless, the expectation of the sum is the sum of the expectations. This makes the result powerful.

[🎥 Additivity of Expectation](https://www.youtube.com/watch?v=HzZEhM4NHUQ)

Additivity follows easily from the definition of $X+Y$ and the definition of expectation on the domain space. First note that the random variable $X+Y$ is the function defined by

$$
(X+Y)(\omega) = X(\omega) + Y(\omega) ~~~~ \text{for all }
\omega \in \Omega
$$

Thus a "value of $X+Y$ weighted by the probability" can be written as

$$
(X+Y)(\omega) \cdot P(\omega) = X(\omega)P(\omega) +
Y(\omega)P(\omega )
$$

Sum the two sides over all $\omega \in \Omega$ to prove additivty of expecation.

> [!quiz] Quick Check
> Let $X$ and $Y$ be random variables on the same space, with $E(X) = 5$ and $E(Y) = 3$.
>
> (a) Find $E(X-Y)$.
>
> (b) Find $E(2X-8Y+7)$.
>
> > [!answer]- Answer
> > (a) $2$ because $X-Y = X+(-Y)$
> >
> > (b) $-7$

By induction, additivity extends to any finite number of random variables. If $X_1, X_2, \ldots , X_n$ are random variables defined on the same probability space, then

$$
E(X_1 + X_2 + \cdots + X_n) = E(X_1) + E(X_2) + \cdots + E(X_n)
$$

regardless of the dependence structure of $X_1, X_2, \ldots, X_n$.

If you are trying to find an expectation, then the way to use additivity is to write your random variable as a sum of simpler variables whose expectations you know or can calculate easily.

### $E(X^2)$ for a Poisson Variable $X$

Let $X$ have the Poisson $\mu$ distribution. In earlier sections we showed that $E(X) = \mu$ and $E(X(X-1)) = \mu^2$.

Now $X^2 = X(X-1) + X$. The random variables $X(X-1)$ and $X$ are both functions of $X$, so they are not independent of each other. But additivity of expectation doesn't require independence, so we can use it to see that

$$
E(X^2) ~ = ~ E(X(X-1)) + E(X) ~ = ~ \mu^2 + \mu
$$

We will use this fact later when we study the variability of $X$.

It is worth noting that it is not easy to calculate $E(X^2)$ directly, since

$$
E(X^2) ~ = ~ \sum_{k=0}^\infty k^2 e^{-\mu}\frac{\mu^k}{k!}
$$

is not an easy sum to simplify.

### Sample Sum
Let $X_1, X_2, \ldots , X_n$ be a sample drawn at random from a numerical population that has mean $\mu$, and let the sample sum be

$$
S_n = X_1 + X_2 + \cdots + X_n
$$

Then, regardless of whether the sample was drawn with or without replacement, each $X_i$ has the same distribution as the population. This is clearly true if the sampling is with replacement, and it is true by symmetry if the sampling is without replacement as we saw in an earlier chapter.

So, regardless of whether the sample is drawn with or without replacement, $E(X_i) = \mu$ for each $i$, and hence

$$
E(S_n) = E(X_1) + E(X_2) + \cdots + E(X_n) = n\mu
$$

We can use this to estimate a population mean based on a sample mean.

### Unbiased Estimator

Suppose a random variable $X$ is being used to estimate a fixed numerical parameter $\theta$. Then $X$ is called an *estimator* of $\theta$.

The *bias* of $X$ is the difference $E(X) - \theta$. The bias measures the amount by which the estimator exceeds the parameter, on average. The bias can be negative if the estimator tends to underestimate the parameter.

If the bias of an estimator is $0$ then the estimator is called *unbiased*. So $X$ is an unbiased estimator of $\theta$ if $E(X) = \theta$.

If an estimator is unbiased, and you use it to generate estimates repeatedly and independently, then in the long run the average of all the estimates is equal to the parameter being estimated. On average, the unbiased estimator is neither higher nor lower than the parameter. That's usually considered a good quality in an estimator.

In practical terms, if a data scientist wants to estimate an unknown parameter based on a random sample $X_1, X_2, \ldots, X_n$, the data scientist has to come up with a *statistic* to use as the estimator.

Recall from Data 8 that a statistic is a number computed from the sample. In other words, a statistic is a numerical function of $X_1, X_2, \ldots, X_n$.

Constructing an unbiased estimator of a parameter $\theta$ therefore amounts to finding a statistic $T = g(X_1, X_2, \ldots, X_n)$ for a function $g$ such that $E(T) = \theta$.

### Unbiased Estimators of a Population Mean

As in the sample sum example above, let $S_n$ be the sum of a sample $X_1, X_2, \ldots , X_n$ drawn at random from a population that has mean $\mu$. The standard statistical notation for the average of $X_1, X_2, \ldots , X_n$ is $\bar{X}_n$. So

$$
\bar{X}_n = \frac{S_n}{n}
$$

Then, regardless of whether the draws were made with replacement or without,

$$
\begin{align*}
E(\bar{X}_n) &= \frac{E(S_n)}{n} ~~~~ \text{(linear function rule)} \\
&= \frac{n \mu}{n} ~~~~~~~~~ \text{(} E(S_n) = n\mu \text{)} \\
&= \mu
\end{align*}
$$

Thus the sample mean is an unbiased estimator of the population mean.

It is worth noting that $X_1$ is also an unbiased estimator of $\mu$, since $E(X_1) = \mu$. So is $X_j$ for any $j$, also $(X_1 + X_9)/2$, or any linear combination of the sample if the coefficients add up to 1.

But it seems clear that using the sample mean as the estimator is better than using just one sampled element, even though both are unbiased. This is true, and is related to how variable the estimators are. We will address this later in the course.

> [!quiz] Quick Check
> Let $X_1, X_2, X_3$ be i.i.d. Poisson $(\mu)$ random variables, and suppose the value of $\mu$ is unknown. Is $0.4X_1 + 0.2X_2 + 0.4X_3$ an unbiased estimator of $\mu$?
>
> > [!answer]- Answer
> > Yes

[🎥 Example of an Unbiased Estimator](https://www.youtube.com/watch?v=ruEpGZJwHmw)

### First Unbiased Estimator of a Maximum Possible Value

Suppose we have a sample $X_1, X_2, \ldots , X_n$ drawn at random from $1, 2, \ldots , N$ for some fixed $N$, and we are trying to estimate $N$.

How can we use the sample to construct an unbiased estimator of $N$? By definition, such an estimator must be a function of the sample and its expectation must be $N$.

In other words, we have to construct a statistic that has expectation $N$.

Each $X_i$ has the uniform distribution on $1, 2, \ldots , N$. This is true for sampling with replacement as well as for simple random sampling, by symmetry.

The expectation of each of the uniform variables is $(N+1)/2$, as we have seen earlier. So if $\bar{X}_n$ is the sample mean, then

$$
E(\bar{X}_n) = \frac{N+1}{2}
$$

Clearly, $\bar{X}_n$ is not an unbiased estimator of $N$. That's not surprising because $N$ is the maximum possible value of each observation and $\bar{X}_n$ should be somewhere in the middle of all the possible values.

But because $E(\bar{X}_n)$ is a linear function of $N$, we can figure out how to create an unbiased estimator of $N$.

Remember that our job is to create a function of the sample $X_1, X_2, \ldots, X_n$ in such a way that the expectation of that function is $N$.

Start by inverting the linear function, that is, by isolating $N$ in the equation above.

$$
2E(\bar{X}_n) - 1 =  N
$$

This tells us what we have to do to the sample $X_1, X_2, \ldots, X_n$ to get an unbiased estimator of $N$.

We should just use the statistic $T_1 = 2\bar{X}_n - 1$ as the estimator. It is unbiased because $E(T_1) = N$ by the calculation above.

> [!quiz] Quick Check
> In the setting above, what is the bias of $2\bar{X}_n$ as an estimator of $N$? Does it tend to overestimate on average, or underestimate?
>
> > [!answer]- Answer
> > $1$; overestimate

### Second Unbiased Estimator of the Maximum Possible Value

The calculation above stems from a problem the Allied forces faced in World War II. Germany had a seemingly never-ending fleet of Panzer tanks, and the Allies needed to estimate how many they had. They decided to base their estimates on the serial numbers of the tanks that they saw.

Here is a picture of one from [Wikipedia](https://en.wikipedia.org/wiki/Panzer_IV).

![Panzer Tank](/source-figures/d140-ch08-s04-fig1.png)

Notice the serial number on the top left. When tanks were disabled or destroyed, it was discovered that their parts had serial numbers too. The ones from the gear boxes proved very useful.

The idea was to model the observed serial numbers as random draws from $1, 2, \ldots, N$ and then estimate $N$. This is of course a very simplified model of reality. But estimates based on even such simple probabilistic models proved to be quite a bit [more accurate](https://en.wikipedia.org/wiki/German_tank_problem#Specific_data) than those based on the intelligence gathered by the Allies. For example, in August 1942, intelligence estimates were that Germany was producing 1,550 tanks per month. The prediction based on the probability model was 327 per month. After the war, German records showed that the actual production rate was 342 per month.

The model was that the draws were made at random without replacement from the integers 1 through $N$.

In the example above, we constructed the random variable $T$ to be an unbiased estimator of $N$ under this model.

The Allied statisticians instead started with $M$, the sample maximum:

$$
M ~ = ~ \max\{X_1, X_2, \ldots, X_n\}
$$

The sample maximum $M$ is a biased estimator of $N$, because we know that its value is always less than or equal to $N$. Its average value therefore will be somewhat less than $N$.

To correct for this, the Allied statisticians imagined a row of $N$ spots for the serial numbers $1$ through $N$, with marks at the spots corresponding to the observed serial numbers. The visualization below shows an outcome in the case $N= 20$ and $n = 3$.

![gaps](/source-figures/d140-ch08-s04-fig2.png)

- There are $N = 20$ spots in all.
- From these, we take a simple random sample of size $n = 3$. Those are the gold spots.
- The remaining $N - n = 17$ spots are colored blue.

The $n = 3$ sampled spots create $n+1 = 4$ blue "gaps" between sampled values: one before the leftmost gold spot, two between successive gold spots, and one after the rightmost gold spot that is at position $M$.

A key observation is that because of the symmetry of simple random sampling, **the lengths of all four gaps have the same distribution.**

But of course we don't get to see all the gaps. In the sample, we can see all but the last gap, as in the figure below. The red question mark reminds you that the gap to the right of $M$ is invisible to us.

![mystery gap](/source-figures/d140-ch08-s04-fig3.png)

If we could see the gap to the right of $M$, we would see $N$. But we can't. So we can try to do the next best thing, which is to augment $M$ by the estimated size of that gap.

Since we can see all of the spots and their colors up to and including $M$, we can see $n$ out of the $n+1$ gaps. The lengths of the gaps all have the same distribution by symmetry, so we can estimate the length of a single gap by the average length of all the gaps that we can see.

We can see $M$ spots, of which $n$ are the sampled values. So the total length of all $n$ visible gaps is $M-n$. Therefore

$$
\text{estimated length of one gap} ~ = ~ \frac{M-n}{n}
$$

So the Allied statisticians decided to improve upon $M$ by using the *augmented maximum* as their estimator:

$$
T_2 ~ = ~  M + \frac{M-n}{n}
$$

By algebra, this estimator can be rewritten as

$$
T_2 ~ = ~ M\cdot\frac{n+1}{n} ~ - ~ 1
$$

Is $T_2$ an unbiased estimator of $N$? To answer this, we have to find its expectation. Since $T_2$ is a linear function of $M$, we'll find the expectation of $M$ first.

Here once again is the visualization of what's going on.

![gaps](/source-figures/d140-ch08-s04-fig4.png)

Let $G$ be the length of the last gap. Then $M = N - G$.

There are $n+1$ gaps, made up of the $N-n$ unsampled values. Since they all have the same expected length,

$$
E(G) ~ = ~ \frac{N-n}{n+1}
$$

So

$$
E(M) ~ = ~ N - \frac{N-n}{n+1} ~ = ~ (N+1)\frac{n}{n+1}
$$

Recall that the Allied statisticians' estimate of $N$ is

$$
T_2 ~ = ~ M\cdot\frac{n+1}{n}  -  1
$$

Now

$$
E(T_2) ~ = ~ E(M)\cdot\frac{n+1}{n}  -  1 ~ = ~ (N+1)\frac{n}{n+1}\cdot\frac{n+1}{n} - 1 ~ = ~ N
$$

Thus the augmented maximum $T_2$ is an unbiased estimator of $N$.

> [!quiz] Quick Check
> A gardener in Berkeley has 23 blue flower pots in a row. She picks a simple random sample of 5 of them and colors the selected pots gold. What is the expected number of blue flower pots at the end of the row?
>
> > [!answer]- Answer
> > $3$

### Which Estimator to Use?
The Allied statisticians thus had two unbiased estimators of $N$ from which to choose. They went with $T_2$ instead of $T_1$ because $T_2$ has less variability.

We will quantify this later in the course. For now, here is a simulation of distributions of the two estimators in the case $N = 300$ and $n=30$. The simulation is based on $5000$ repetitions of drawing a simple random sample of size $30$ from the integers $1$ through $300$.

![Simulated distributions of the two tank-number estimators for N = 300 and n = 30](/source-figures/d140-ch08-s04-fig5.png)

You can see why $T_2$ is a better estimator than $T_1$.

- Both are unbiased. So both the empirical histograms are balanced at around $300$, the true value of $N$.
- The emipirical distribution of $T_2$ is clustered much closer to the true value $300$ than the empirical distribution of $T_1$.

For a recap, take another look at the [accuracy table](https://en.wikipedia.org/wiki/German_tank_problem#Specific_data) of the Allied statisticians' estimator $T_2$. Not bad for an estimator based on a model that assumes nothing more complicated than simple random sampling!

*Source: Adhikari & Pitman, Data 140 Textbook, §8.4 Additivity, rev 251e102.*

## 8.5 Method of Indicators

This is a powerful method for finding expected counts. It is based on the observation that among $n$ trials, the number of "good" results can be counted by first coding each "good" result as 1 and each of the other results as 0, and then adding the 1's and 0's.

If $N$ is the total number of good results among $n$ trials, then

$$
N = I_1 + I_2 + \cdots + I_n
$$

where for each $j$ in the range 1 through $n$, the random variable $I_j$ is the indicator of "the result of the $j$th trial is good".

Now recall that if $I_A$ is the indicator of an event $A$, then $E(I_A) = P(A)$. That is, the expectation of an indicator is the probability of the event that it indicates.

So

$$
\begin{align*}
E(N) &= E(I_1) + E(I_2) + \cdots + E(I_n) \\
&= P(\text{result of Trial } 1 \text{ is good}) +
P(\text{result of Trial } 2 \text{ is good}) + \cdots +
P(\text{result of Trial } n \text{ is good}) \\
\end{align*}
$$

It is important to note that the additivity works regardless of whether the trials are dependent or independent.

[🎥 Method of Indicators](https://www.youtube.com/watch?v=hOIcQUYUNsM)

### Expectation of the Binomial
Let $X$ have the binomial $(n, p)$ distribution. Then $X$ can be thought of as the number of successes in $n$ i.i.d. Bernoulli $(p)$ trials, and we can write

$$
X = I_1 + I_2 + \cdots + I_n
$$

where for each $j$ in the range 1 through $n$, $I_j$ is the indicator of "Trial $j$ is a success". Thus

$$
\begin{align*}
E(X) &= E(I_1) + E(I_2) + \cdots + E(I_n) ~~~~ \text{(additivity)} \\
&= np ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \text{(}E(I_j) = p \text{ for all } j \text{)}
\end{align*}
$$

Examples of use:
- The expected number of heads in 100 tosses of a coin is $100 \times 0.5 = 50$.
- The expected number of heads in 25 tosses is 12.5. Remember that the expectation of an integer-valued random variable need not be an integer.
- The expected number of times green pockets win in 20 independent spins of a roulette wheel is $20 \times \frac{2}{38} = 1.053$, roughly.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses prob140.\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy.stats import binom, hypergeom\n\nk = np.arange(11)\np = binom.pmf(k, 10, 0.75)\n\nplt.bar(k, p, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Binomial (10, 0.75)\")\nplt.axvline(10 * 0.75, color=\"gold\")\nplt.show()", "output": "<data140-cell>:14: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s05-cell1.png", "page": "d140-ch08-expectation/8.5"}
```

Notice that we didn't use independence. Additivity of expectation works whether or not the random variables being added are independent. This will be very helpful in the next example.

[🎥 Expectation: Binomial and Hypergeometric](https://www.youtube.com/watch?v=lz-UuQqvUOE)

### Expectation of the Hypergeometric
Let $X$ have the hypergeometric $(N, G, n)$ distribution. Then $X$ can be thought of as the number of good elements in $n$ draws made at random without replacement from a population of $N = G+B$ elements of which $G$ are good and $B$ bad. Then

$$
X = I_1 + I_2 + \cdots + I_n
$$

where for each $j$ in the range 1 through $n$, $I_j$ is the indicator of "Draw $j$ results in a good element". Thus

$$
\begin{align*}
E(X) &= E(I_1) + E(I_2) + \cdots + E(I_n) ~~~~ \text{(additivity)} \\ \\
&= n\frac{G}{N} ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
\text{(}E(I_j) = \frac{G}{N} \text{ for all } j \text{ by symmetry)}
\end{align*}
$$

This is the same answer as for the binomial, with the population proportion of good elements $G/N$ replacing $p$.

Examples of use:
- The expected number of red cards in a bridge hand of 13 cards is $13 \times \frac{26}{52} = 6.5$.
- The expected number of Independent voters in a simple random sample of 200 people drawn from a population in which 10% of the voters are Independent is $200 \times 0.1 = 20$.

These answers are intuitively clear, and we now have a theoretical justification for them.

```py-cell
{"n": 2, "code": "N, G, n = 52, 13, 5\nk = np.arange(6)\np = hypergeom.pmf(k, N, G, n)\n\nplt.bar(k, p, width=1, edgecolor=\"white\")\nplt.xlabel(\"Value\")\nplt.ylabel(\"Probability\")\nplt.title(\"Hypergeometric (52, 13, 5)\")\nplt.axvline(n*G/N, color=\"gold\")\nplt.show()", "output": "<data140-cell>:10: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch08-s05-cell2.png", "page": "d140-ch08-expectation/8.5"}
```

> [!quiz] Quick Check
> A deck contains $40$ blue cards and $60$ gold cards. Ten cards are drawn at random. Find the expected number of blue cards drawn
>
> (a) if the cards are drawn with replacement
>
> (b) if the cards are drawn without replacement
>
> > [!answer]- Answer
> > (a) $4$ by the binomial expectation formula
> >
> > (b) $4$ by the hypergeometric expectation formula

### Number of Missing Classes
A population consists of four classes of individuals, in the proportions 0.4, 0.3, 0.2, and 0.1. A random sample of $n$ individuals is chosen so that the choices are mutually independent. What is the expected number of classes that are missing in the sample?

If $M$ is the number of missing classes, then

$$
M = I_1 + I_2 + I_3 + I_4
$$

where for each $j$, $I_j$ is the indicator of "Class $j$ is missing in the sample".

For Class $j$ to be missing in the sample, all $n$ selected individuals have to be from the other classes. Thus

$$
E(M) = E(I_1) + E(I_2) + E(I_3) + E(I_4)
= 0.6^n + 0.7^n + 0.8^n + 0.9^n
$$

The four indicators aren't independent but that doesn't affect the additivity of expectation.

[🎥 Applying the Method of Indicators](https://www.youtube.com/watch?v=mxj4Gr_QUCM)

> [!quiz] Quick Check
> A deck of 52 cards is dealt (at random without replacement) to four players, so that each player gets a hand of 13 cards. To find the expected number of hands that have no aces, which would you use?
>
> (i) Four indicators, one for each ace
>
> (ii) Four indicators, one for each hand
>
> (iii) Thirteen indicators, one for each card in a hand
>
> (iv) Fifty-two indicators, one for each card in the deck
>
> > [!answer]- Answer
> > (ii)

*Source: Adhikari & Pitman, Data 140 Textbook, §8.5 Method of Indicators, rev 251e102.*

## 8.6 Exercises

> [!quiz] Exercise 1
> A bridge hand is a simple random sample of 13 cards from a standard deck of 52 cards. The *face cards* are the Jacks, Queens, and Kings; there are 12 face cards in all. Let $X$ be the number of face cards in a bridge hand.
>
> (a) Fill in the blank with the name of a distribution along with the appropriate parameters:
> $X$ has the $\underline{~~~~~~~~~~~~~~~~~}$ distribution.
>
> (b) Find $P(X > 5)$.
>
> (c) Find $E(X)$.

> [!quiz] Exercise 2
> Let $X$ have the distribution given in the table below.
>
> | value | -2  | -1  | 0   | 1   |
> |------:|:---:|:---:|:---:|:---:|
> |**probability**| 1/8 | 1/2 | 1/4 | 1/8|
>
> Find
>
> (a) $E(X)$
>
> (b) $E(\vert X \vert )$
>
> (c) $E(\min(X, -1))$
>
> (d) $E(X-1)$
>
> (e) $E((X-1)^2)$

> [!quiz] Exercise 3
> A student is taking a True/False test in which there are 30 questions. For each correct answer, the student will get 2 points. For each wrong answer, the student will lose 1 point. If the student leaves a question unanswered, the student will get 0 points for that question.
>
> The student answers all of the questions by rolling a die. If the die shows 1 or 2 spots, the student doesn’t answer the question. If it shows 3 or 4 spots, the student chooses False. If it shows 5 or 6 spots, the student chooses True. Find the student’s expected score on the test.

> [!quiz] Exercise 4
> Let $p \in (0, 1)$ and let $X$ be the number of spots showing on a flattened die that shows its six faces according to the following chances:
>
> - $P(X = 1) = P(X = 6)$
>
> - $P(X = 2) = P(X = 3) = P(X = 4) = P(X = 5)$
>
> - $P(X = 1 \text{ or } 6) = p$
>
> (a) Find $E(X)$.
>
> (b) Find $E(\vert X - 3.5 \vert)$. Explain algebraically and also by an intuitive argument why the answer is an increasing function of $p$.

> [!quiz] Exercise 5
> A fair $n$-faced die is rolled $m$ times. Find the expected number of distinct faces seen.

> [!quiz] Exercise 6
> Fix a positive integer $n$. Suppose you decide to run i.i.d. Bernoulli $(p)$ trials until either a trial results in 1 or you have run $n$ trials, whichever happens first. Let $T$ be the number of trials you run.
>
> (a) Find $E(T)$ by using the tail sum formula.
>
> (b) Find $E(T)$ by using the non-linear function rule.

> [!quiz] Exercise 7
> A group of 100 students contains 20 Data Science majors. I pick students from the group one by one at random, until I pick a Data Science major. Let $S$ be the number of students I pick.
>
> In each part below, provide a numerical answer as an integer $n$ or as a ratio of integers $\frac{n_1}{n_2}$, without using a calculator or computer.
>
> (a) Find $E(S)$ if the students are picked with replacement.
>
> (b) Find $E(S)$ if the students are picked without replacement.

> [!quiz] Exercise 8
> A robot types on a 26-letter keyboard that has lowercase letters only. Each letter is chosen independently and uniformly at random from the alphabet. If the robot types $n$ letters ($n \geq 11$), what is the expected number of times the sequence *probability* appears?

> [!quiz] Exercise 9
> A box contains $n_R$ red balls, $n_B$ blue balls, and $n_G$ green balls. Balls are drawn one by one without replacement until all the red balls are drawn. Let $D$ be the number of draws made. Find $E(D)$. Then evaluate it (no calculators or computers) when $n_R=5, n_B=3, n_G=3$.

> [!quiz] Exercise 10
> Let $n$ and $N$ be positive integers, and suppose n draws made at random with replacement from $\{1, 2, 3, \ldots, N \}$. Find the expectation of the minimum of the values drawn.

> [!quiz] Exercise 11
> Suppose there are $m$ distinguishable pairs of socks, but a prankster chooses $d$ of these $2m$ socks at random and pokes holes in them. Let $X$ be the number of undamaged pairs of socks. Find $E(X)$.

> [!quiz] Exercise 12
> The distribution of a random variable $X$ involves an unknown parameter $\theta$.
>
> - $P(X = 1 ) = \theta$
> - $P(X = 2) = 2\theta$
> - $P(X = 3) = 1 - 3\theta$
>
> (a) Find $E(X)$.
>
> (b) Let $X_1, X_2, \ldots, X_n$ be i.i.d. with the same distribution as $X$, and let $\bar{X} = \frac{1}{n}\sum_{i}^n X_i$ be the sample average. Use $\bar{X}$ to construct an unbiased estimator of $\theta$.

> [!quiz] Exercise 13
> Use probability theory to explain why the math identity below is true for all $\mu > 0$.
>
> $$
> \sum_{k = 0}^\infty \sum_{j=k+1}^\infty \frac{\mu^j}{j!} ~ = ~
> \sum_{k = 1}^\infty \frac{\mu^k}{(k-1)!}
> $$

> [!quiz] Exercise 14
> Survey respondents understandably don’t like to answer questions about sensitive topics such as illegal drug use. If data scientists want to estimate the proportion of illegal drug users in a population, they have to devise methods of getting the information they need while maintaining the privacy of the individual respondents.
>
> *Randomized response* schemes are often used in such situations. In one such scheme, each surveyed person is given a coin and asked to answer YES or NO after following these instructions out of sight of the surveyor:
>
> - Toss the coin.
>     - If it lands heads, then truthfully answer, “Do you use illegal drugs?”
>     - If it lands tails, then toss it again and answer, “Did the second toss land heads?”
>
> This way each respondent answers YES or NO but the surveyor doesn’t know which question was answered. The data scientists then have to estimate the proportion of illegal drug users based on the overall proportion of YES answers, which includes the YES answers to the second question.
>
> Let the unknown proportion of illegal drug users in a large population be $p$, and suppose a random sample of size $n$ is surveyed using the scheme above. You can assume that the sampling is equivalent to drawing at random with replacement.
>
> (a) Let $X$ be the proportion of sampled people who answer YES. Find $E(X)$.
>
> (b) Use $X$ to construct an unbiased estimate of $p$.

*Source: Adhikari & Pitman, Data 140 Textbook, §8.6 Exercises, rev 251e102.*
