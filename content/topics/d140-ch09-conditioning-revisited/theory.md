# Chapter 9: Conditioning, Revisited

## Conditioning, Revisited

In the next couple of chapters we are going to study random processes indexed by time. We have looked at some of these already – for example, a sequence of trials can be thought of as a random process indexed by time.

Naturally, we will be interested in what we can predict about a process in the future given that we know its present value. Techniques involving conditioning are going to be useful. We know some of these techniques already, and in this chapter we will develop them further.

*Source: Adhikari & Pitman, Data 140 Textbook, Conditioning, Revisited, rev 251e102.*

## 9.1 Probability by Conditioning

The theory in this section isn't new. It's the old familiar multiplication rule. We are just going to use it in the context of processes indexed by time, in a method that we are going to call *conditioning on early moves*.

[🎥 Conditioning on Early Moves](https://www.youtube.com/watch?v=BCx-DlphihU)

### Winning a Game of Dice
Suppose Jo and Bo play the following game. Jo rolls a die, then Bo rolls it, then Jo rolls again, and so on, until the first time one of them gets the face with six spots. That person is the winner.

**Question.** What is the chance that Jo wins?

**Answer.** Before you do any calculations, notice that the game isn't symmetric in the two players. Jo has the advantage of going first, and could win on the first roll. So the probability that Jo wins should be greater than half.

To see exactly what it is, notice that there's a natural recursion or "renewal" in the setup. For Jo to win, we can *condition on the first two moves* as follows:
- either Jo wins on Roll 1;
- or Jo gets a non-six on Roll 1, then Bo gets a non-six on Roll 2, and then *the game starts over* and Jo wins.

So at Time 0 (that is, before the dice are rolled), let $x$ be the chance that Jo is the winner. Then $x$ satisfies an equation:

$$
x = \frac{1}{6} + \big(\frac{5}{6}\big)^2 x
$$

This is easy to solve.

$$
\frac{11}{36}x ~ = ~ \frac{6}{36} ~~~~ \text{and so } ~~~~ x = \frac{6}{11}
$$

which is greater than half as we had guessed.

> [!quiz] Quick Check
> I have a coin that lands heads with chance $1/3$, and you have a fair coin. We take turns tossing our coins until one of us gets a head; that person is the winner. Since my coin is less likely than yours to land heads, I get to toss first.
>
> Let $x$ be the chance that I am the winner.
>
> (a) Find an equation for $x$ by conditioning on the first two tosses.
>
> (b) Solve the equation to find the chance that I am the winner.
>
> > [!answer]- Answer
> > (a) $x = \frac{1}{3} + \frac{2}{3}\cdot\frac{1}{2}x$
> >
> > (b) $x = \frac{1}{2}$

### Gambler's Ruin: Fair Coin
Let $a$ and $b$ be two positive integers. Suppose a gambler starts with $a$ dollars and bets on the tosses of a coin. Every time the coin lands heads, the gambler wins a dollar. Every time it lands tails, the gambler loses a dollar.

Now suppose the gambler has a *stopping rule*: he will stop once his net gain is $b$ dollars or he has no money left, whichever happens first. If the gambler ends up when has no money, he is ruined. Our goal in this example is to find the probability that the gambler is ruined.

At each toss we will keep track of the gambler's net gain. So he will start out at 0 and stop when the he gets to $b$ or $-a$, whichever happens first.

It's a good idea to start visualizing the random trajectory of the gambler's net gain as a *path*. Here are two graphs that assume $a = 3$ and $b = 7$. The first graph shows a path that leads to the gambler reaching a net gain of $b$. The second shows a path to ruin.

![a = 3, b = 7: A Path to Fortune](/source-figures/d140-ch09-s01-fig1.png)

![a = 3, b = 7: A Path to Ruin](/source-figures/d140-ch09-s01-fig2.png)

**Question.** What is the probability that the gambler is ruined?

**Answer.** You can see from the paths above that at the first step the gambler's net gain will be either -1 or 1, and then we will have to work out the probability of ruin from that point.

For any $k$, let $p_k$ be the chance that the gambler is ruined given that he starts with a net gain of $k$ dollars.

The chance that we are looking for is $p_0$.

By *conditioning on the first move*, we can see that $p_k$ satisfies an equation:

$$

p_k = \frac{1}{2}p_{k-1} + \frac{1}{2}p_{k+1}, ~~~~ -a+1 \le k \le b-1
$$

with the "edge cases" defined as

$$
p_{-a} = 1 ~~~~~ \text{and} ~~~~~ p_b = 0
$$

Write the left hand side of the equation as $\frac{1}{2}p_k + \frac{1}{2}p_k$ and rearrange it to see that

$$
p_k - p_{k-1} = p_{k+1} - p_k
$$

The successive differences are equal, which means that $p_k$ is a linear function of $k$.

Here is the line assuming $a= 3$ and $b = 7$ as before. The red lines show that $p_0 = 0.7$.

![a=3, b=7, p=0.5: Chance of Ruin Starting With  k](/source-figures/d140-ch09-s01-fig3.png)

For general $a$ and $b$, the line starts at $(-a, 1)$ and has slope $-1/(a+b)$. So
the chance of ruin is

$$
p_0 ~ = ~ 1 - \frac{a}{a+b} ~ = ~  \frac{b}{a+b}
$$

The chance that the gambler ends up gaining $b$ dollars is

$$
1 - p_0 = \frac{a}{a+b}
$$

For fixed $a$, this is a decreasing function of $b$. That makes sense. For fixed $a$, the larger $b$ is, the harder it is for the gambler to end up making $b$ dollars.

### Gambler's Ruin: Unfair Coin
If the gambler bets on tosses of a coin that lands heads with $p \ne 1/2$, then the equations become

$$
p_k = q\cdot p_{k-1} + p\cdot p_{k+1}, ~~~~ -a+1 \le k \le b-1
$$

where $q = 1-p$, and the edge cases are

$$
p_{-a} = 1 ~~~~~ \text{and} ~~~~~ p_b = 0
$$

as before. Now the rearrangement is

$$
q(p_k - p_{k-1}) = p(p_{k+1} - p_k)
$$

which means that the ratio of the successive differences is constant and equal to $r = \frac{q}{p}$. So the probabilities $p_k$ are the sums of the terms in a geometric progression with common ratio $r$. You can check that this works out to

$$
p_k = \frac{r^{a+k} - r^{a+b}}{1 - r^{a+b}}, ~~~~~ -a \le k \le b
$$

and therefore the chance of ruin is

$$
p_0 ~ =  ~ \frac{r^a - r^{a+b}}{1 - r^{a+b}}
$$

Note that if $p < 1/2$ then $r > 1$ and both the numerator and denominator are negative.

Here is a graph of the ruin probabilities, for $a = 3$ and $b = 10$ as before, but now with a coin that is biased towards heads with $p = 0.6$. Not surprisingly, as the initial fortune increases the probability of ruin falls more sharply for this coin than for the fair coin. Even when the gambler starts with only $\\$3$, his chance of ruin is less than 30%.

![Chance of ruin with starting capital k, a = 3, b = 10 and p = 0.6](/source-figures/d140-ch09-s01-fig4.png)

*Source: Adhikari & Pitman, Data 140 Textbook, §9.1 Probability by Conditioning, rev 251e102.*

## 9.2 Expectation by Conditioning

Let $T$ be a random variable, and let $S$ be a random variable defined on the same space as $T$. As we have seen, conditioning on $S$ might be a good way to find probabilities for $T$ if $S$ and $T$ are related. In this section we will see that conditioning on $S$ can also be a good way to find the expectation of $T$.

We will start with a simple example to illustrate the ideas.

[🎥 Expectation by Conditioning](https://www.youtube.com/watch?v=GrM0Ve-a010)

Let the joint distribution of $T$ and $S$ be as in the table below.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\n\ndef given_rows(joint):\n    normalized = joint / joint.sum(axis=1, keepdims=True)\n    with_marginal = np.vstack([normalized, joint.sum(axis=0)])\n    return np.column_stack([with_marginal, with_marginal.sum(axis=1)])\n\n\ndef given_columns(joint):\n    normalized = joint / joint.sum(axis=0, keepdims=True)\n    with_marginal = np.column_stack([normalized, joint.sum(axis=1)])\n    return np.vstack([with_marginal, with_marginal.sum(axis=0)])\n\nt = np.array([3, 4])\ns = np.array([7, 6, 5])\njoint = np.array([[0.3, 0.1], [0.2, 0.2], [0.1, 0.1]])\nprint(\"Rows: S = 7, 6, 5; columns: T = 3, 4\")\njoint", "output": "Rows: S = 7, 6, 5; columns: T = 3, 4\narray([[0.3, 0.1],\n       [0.2, 0.2],\n       [0.1, 0.1]])", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

How can $S$ be involved in the calculation of $E(T)$?

Notice that to find $E(T)$, you could use the joint distribution table and the definition of expectation as follows:

```py-cell
{"n": 2, "code": "3*(0.3 + 0.2 + 0.1) + 4*(0.1 + 0.2 + 0.1)", "output": "3.4", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

This is equivalent to going to each cell of the table, weighting the value of $T$ in that cell with the probability in the cell, and then adding. Here's another way of looking at this.

Let's condition on $S$:

```py-cell
{"n": 3, "code": "conditional = given_rows(joint)\nconditional", "output": "array([[0.75, 0.25, 1.  ],\n       [0.5 , 0.5 , 1.  ],\n       [0.5 , 0.5 , 1.  ],\n       [0.6 , 0.4 , 1.  ]])", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

Each of the three conditional distributions is a distribution in its own right. Therefore its histogram has a balance point, just as the marginal distribution of $T$ does.

```py-cell
{"n": 4, "code": "expectations = conditional[:, :2] @ t\nwith_expectations = np.column_stack([conditional, expectations])\nwith_expectations", "output": "array([[0.75, 0.25, 1.  , 3.25],\n       [0.5 , 0.5 , 1.  , 3.5 ],\n       [0.5 , 0.5 , 1.  , 3.5 ],\n       [0.6 , 0.4 , 1.  , 3.4 ]])", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

You can see $E(T) = 3.4$ in the row corresponding to the distribution of $T$. And you can also see the *conditional expectation of $T$* given each possible value of $S$:
- $~E(T \mid S=5) = 3.5$
- $~E(T \mid S=6) = 3.5$
- $~E(T \mid S=7) = 3.25$

This defines a *function of $S$*: for each value $s$ of $S$, the function returns $E(T \mid S=s)$.

```py-cell
{"n": 5, "code": "values = np.column_stack([s, expectations[:-1], joint.sum(axis=1)])[::-1]\nprint(\"s, E(T | S = s), P(S = s)\")\nvalues", "output": "s, E(T | S = s), P(S = s)\narray([[5.  , 3.5 , 0.2 ],\n       [6.  , 3.5 , 0.4 ],\n       [7.  , 3.25, 0.4 ]])", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

This function of $S$ is called the *conditional expectation of $T$ given $S$* and is denoted $E(T \mid S)$. Unlike expectation which is a number, conditional expectation is a random variable.

As it's a random variable, it has an expectation, which we can calculate using the non-linear function rule. The answer is a quantity that you will recognize.

```py-cell
{"n": 6, "code": "values[:, 1] @ values[:, 2]", "output": "3.4", "figure": null, "page": "d140-ch09-conditioning-revisited/9.2"}
```

That's right: it's the expectation of $T$.

What we have learned from this is that $E(T)$ is the *average of the conditional expectations of $T$ given the different values of $S$, weighted by the probabilities of those values*.

In short, $E(T)$ is the *expectation of the conditional expectation of $T$ given $S$*.

### Conditional Expectation as a Random Variable
In general, suppose $T$ and $S$ are two random variables on a probability space.

Then for each fixed value of $s$, $T$ has a conditional distribution given $S=s$. This is an ordinary distribution and has an expectation. That is called the *conditional expectation of  $T$ given $S=s$* and is denoted $E(T \mid S = s)$.

So for each $s$, there is a value $E(T \mid S=s)$. This defines a function of the random variable $S$. It is called the *conditional expectation of $T$ given $S$*, and is denoted $E(T \mid S)$.

The key difference between expectation and conditional expectation:

- $E(T)$, the expectation of $T$, is a real number.
- $E(T \mid S)$, the conditional expectation of $T$ given $S$, is a function of $S$ and hence is a random variable.

> [!quiz] Quick Check
> A class has three sections.
> <UL>
> <LI>Section 1 has 20 students with a midterm average of 75.
> <LI>Section 2 has 35 students with a midterm average of 70.
> <LI>Section 3 has 25 students with a midterm average of 85.
>
> A student is picked at random from the class. Let $S$ be the student's section number. For example, $\{ S=1 \}$ is the event that the student is in Section 1. Let $T$ be the student's midterm score. Draw a distribution table for $E(T \mid S)$.
>
> > [!answer]- Answer
> > The possible values of $S$ are $s=1, 2, 3$. The corresponding possible values and probabilities of $E(T \mid S)$ are
> >
> > |$E(T \mid S=s)$|$75$|$70$|$85$|
> > |---:|:---:|:---:|:---:|
> > |$P(S=s)$|$\frac{20}{80}$|$\frac{35}{80}$|$\frac{25}{80}$|

[🎥 Conditional Expectation](https://www.youtube.com/watch?v=k0CaLXwRCz0)

Since $E(T \mid S)$ is a random variable, it has an expectation. That expectation is equal to $E(T)$. We observed this in an example; now here is a proof.

### Iterated Expectations
Suppose we want the expectation of a random variable, and suppose it is easy for us to say what that expectation would be if we were given the value of a related random variable. The rule of *iterated expectations* says that we can find that conditional expectation first, and take its expectation to get our answer.

Formally, let $S$ and $T$ be two random variables on the same space. Then $E(T) = E(E(T \mid S))$.

Proof:

$$
\begin{align*}
E(T) &= \sum_{\text{all }t} tP(T=t) \\ \\
&= \sum_{\text{all }t} t \sum_{\text{all }s} P(S=s, T=t) \\ \\
&= \sum_{\text{all }t} t \sum_{\text{all }s} P(S=s)P(T=t \mid S=s) \\ \\
&= \sum_{\text{all }s} \Big( \sum_{\text{all }t} tP(T=t \mid S=s) \Big) P(S=s) \\ \\
&= \sum_{\text{all }s} E(T \mid S=s)P(S=s) \\ \\
&= E(E(T \mid S))
\end{align*}
$$

> [!quiz] Quick Check
> A bag has three fair coins, five coins that land heads with chance $1/4$, and two coins that land heads with chance $2/3$. A coin is picked at random and tossed 10 times. Find the expected number of heads.
>
> > [!answer]- Answer
> > $(10\cdot\frac{1}{2})0.3 + (10\cdot\frac{1}{4})0.5 + (10\cdot\frac{2}{3})0.2$

### Example: Random Sums
Let $X_1, X_2, \ldots$ be i.i.d. and let $E(X_1) = \mu_X$. Let $N$ be a non-negative integer valued random variable that is independent of the sequence of $X$'s and let $E(N) = \mu_N$.

Define the *random sum* $S$ to be

$$
S = X_1 + X_2 + \ldots + X_N
$$

where $S = 0$ if $N=0$.

Notice that $S$ is the sum of a random number of terms.

**Question:** What is $E(S)$?

**Answer:** If $N$ were the constant 10, then the answer would be $10\mu_X$. This is our signal to condition on $N$. Here are the steps to follow.
- First condition on a fixed value of $N$. Given $N=n$, $S$ is the sum of $n$ i.i.d. terms. Hence

$$
E(S \mid N=n) = n\mu_X
$$

This is an equality of real numbers. Note that it is true for all $n$, including 0.
- Next write the conditional expectation in random variable notation.

$$
E(S \mid N) = N\mu_X
$$

This is an equality of random variables.
- Now use iterated expectations.

$$
E(S) = E(E(S \mid N)) = E(N\mu_X) = E(N)\mu_X = \mu_N\mu_X
$$

This is a natural answer. It is the expected number of terms being added times the expected size of each of those terms.

This is an important point to note about calculating expectations by conditioning. The natural answer is often correct.

### Example: Population Size in a Branching Process
In a *Galton-Watson branching process*, each individual has a random number of progeny. Assume that the numbers of progeny of the different indviduals are i.i.d. with mean $\mu$. Suppose the process starts with one individual in Generation 0.

**Question:** Assuming that there are no deaths, what is the expected total number of individuals in Generations 0 through $n$?

**Answer:** Let $T_k$ be the number of individuals born in Generation $k$. We are assuming $T_0 = 1$. By the example above, for each $k > 1$,

$$
E(T_k) = E(T_{k-1})\mu
$$

So by induction, for each $k > 1$ the expected number of people in Generation $k$ is

$$
E(T_k) = \mu^k
$$

Indeed, the result is true for $k=0$ as well. So the expected total number of people through Generation $n$ is

$$
\begin{equation}
\sum_{k=0}^n \mu^k =
 \begin{cases}
      n & \text{if } \mu = 1 \\
      \frac{1 - \mu^{n+1}}{1 - \mu} = \frac{\mu^{n+1} - 1}{\mu - 1} & \text{if } \mu \ne 1
   \end{cases}
\end{equation}
$$

The value of $\mu$, the expected number of progeny of a single individual, determines how this expected total behaves as $n$ gets large. Even with no deaths, if $\mu < 1$ the expected population size tends to a positive constant as $n \to \infty$. But if $\mu \ge 1$ then the expected population size explodes.

This is closely related to the $R_0$ value you might have read about in the context of the Covid-19 pandemic. $R_0$ is notation for the average number of people infected by a single individual, and is the equivalent of $\mu$ in our example. The assumptions of the Covid-19 models are more complex than ours, but the conclusion is the same: for the epidemic to be under control, $R_0$ has to be below 1.

### Other Properties of Conditional Expectation
The most important property of conditional expectation is the iteration that we have studied in this section. But conditional expectation has other properties that are analogous to those of expectation. **They are now expressed as equalities of random variables instead of equalities of real numbers.**

Go through the list and notice that all the moves you'd naturally want to make are justified. The proofs are routine; we won't go through them.
- **Additivity.** $~E(T+U \mid S) = E(T \mid S) + E(U \mid S)$
- **Linear Transformation.** $~E(aT+b \mid S) = aE(T \mid S) + b$

Two more properties formalize the idea that the variable that is given can be treated as a constant in conditional expectations.
- **"Constant"**: Let $g$ be a function. Then $E(g(S) \mid S) = g(S)$.
- **"Pulling out a Constant"**: $~E(g(S)T \mid S) = g(S)E(T \mid S)$.

For example,

$$
E(3ST + \log(S)U + 7 \mid S) = 3SE(T \mid S) + \log(S)E(U \mid S) + 7
$$

though we sincerely hope you won't encounter a random variable as bizarre as this.

*Source: Adhikari & Pitman, Data 140 Textbook, §9.2 Expectation by Conditioning, rev 251e102.*

## 9.3 Expected Waiting Times

Conditioning helps us find expectations of waiting times. All the examples below involve conditioning on early moves of a random process.

### Waiting till H
A coin lands heads with chance $p$. Let's call it a $p$-coin for short. Let $W_H$ be the number of tosses of a $p$-coin till the first head appears. The use of $W$ in the notation is because the random variable is often called the *waiting time* till the first head.

We know that $W_H$ has the geometric $(p)$ distribution on $1, 2, 3, \ldots $. We derived its expectation earlier by using the Tail Sum Formula. Here is a quick way to derive $E(W_H)$ without using the formula for the probabilities.

[🎥 Expectation of the Geometric, Revisited](https://www.youtube.com/watch?v=MxeioidxzTA)

The method is based on representing $W_H$ in terms of a mixture of random variables. A *mixture* is a description of the random variable by conditioning.

- With probability 1, at least one toss has to be made. So $W_H = 1 + R$ where $R$ is the random number of tosses required after the first one.
- With probability $p$ the first toss is a head, so $R = 0$.
- With the remaining probability $q=1-p$ the first toss is a tail, and then *the process starts over* independently of what has happened before. That is, with probability $q$, $R = W^*$ where $W^*$ is an identically distributed copy of $W_H$.

Let $x = E(W_H)$. By additivity and averaging conditional expectations,

$$
x ~ = ~ 1 + E(R) ~ = ~ 1 + pE(0) ~ + ~ qE(W^*) = 1 + qx
$$

Solve for $x$:

$$
x = \frac{1}{p}
$$

This calculation confirms that in i.i.d. Bernoulli $(p)$ trials, the expected waiting time till the first success is $1/p$.

### Infinite Monkey Theorem

"The number of trials till the first success" provides the framework for a rich array of examples, because both "trial" and "success" can be defined to be much more complex than just tossing a coin and getting heads. A classic example is about a professor (or a monkey) drawing independently at random from the 26 letters of the alphabet to see if they ever get the sequence `datascience`. They will, with probability 1, as you can see by overestimating the number of draws they have to make.
- Define a "trial" to be 11 letters picked at random.
- Define a trial to be a "success" if those 11 letters are the sequence `datascience`.

Then the number of trials till `datascience` appears has the geometric distribution with parameter $p = 1/26^{11}$, and therefore has expectation $26^{11}$. That's $26^{11}$ lots of 11 draws, which is an overestimate because you will be watching the draws sequentially and not in blocks of 11. For example, if the first block of 11 ends in `data` and the next block starts with `science`, you will have seen the sequence `datascience` and stopped watching, even though both of those blocks would be called failures and the trials would continue.

There is nothing special about the sequence `datascience`. You can replace it with any finite string of letters, no matter how long. For example, the string could be the complete works of Shakespeare. You will just have to replace 11 by the length of the string. This is popularly known as the [Infinite Monkey Theorem](https://en.wikipedia.org/wiki/Infinite_monkey_theorem).

### Waiting Till Both Faces Have Appeared
Suppose we toss the $p$-coin until both faces have appeared. Let $N$ be the number of tosses.

**Question:** What is $E(N)$?

**Answer:** We can find $E(N)$ by conditioning on the first toss as we did in the previous example.
- With probability 1, $N = 1 + M$ where $M$ is the additional number of tosses needed after the first one.
- With probability $p$ the first toss is a head, so $M = W_T$ where $W_T$ has the geometric $(q)$ distribution.
- With probability $q$ the first toss is a tail, so $M = W_H$ where $W_H$ has the geometric $(p)$ distribution.

So

$$
E(N) = 1 + p\big( \frac{1}{q} \big) + q\big(\frac{1}{p} \big)
= 1 + \frac{p^2 + q^2}{pq} = \frac{1 - pq}{pq}
$$

### Waiting till HH
In tosses of a $p$-coin, let $W_{HH}$ be the number of tosses till you see two heads in a row.

**Question:** What is $E(W_{HH})$?

**Answer 1:** We can find this is several ways. One way is by conditioning on the first two tosses.
- With probability $q$, the first toss is a tail, so $W_{HH} = 1 + W^*$ where $W^*$ is an identically distributed copy of $W_{HH}$.
- With probability $pq$ the first two tosses are HT, and $W_{HH} = 2 + W^{**}$
where $W^{**}$ is an identically distributed copy of $W_{HH}$.
- With probability $p^2$, the first two tosses are heads, and $W_{HH} = 2$.

So if $x = E(W_{HH})$ then

$$
x = q(1+x) + pq(2+x) + p^22
$$

So

$$
x = \frac{q + 2pq + 2p^2}{1 - q - pq}
= \frac{1+p}{p^2}
$$

by repeatedly using $p + q = 1$.

**Answer 2:** Another way is by conditioning on the toss after $W_H$ where, as before, $W_H$ is the number of tosses till the first head. We know that $E(W_H) = 1/p$.

Now $W_{HH} = W_H + V$ where $V$ is the additional number of tosses needed after $W_H$.
- With probability $p$, the toss after $W_H$ is a head, so $V = 1$.
- With probability $q$, the toss after $W_H$ is a tail, so $V = 1 + W^*$ where $W^*$ is an identically distributed copy of $W_{HH}$.

[🎥 Tree diagram for Answer 2](https://www.youtube.com/watch?v=XivRI0ba2v8)

So if $x = E(W_{HH})$ then

$$
x ~ = ~ E(W_H) + E(V) ~ = ~ \frac{1}{p} + p + q(1 + x)
$$

So

$$
px = \frac{1}{p} + 1 ~~~~ \text{and hence} ~~~~ x = \frac{1+p}{p^2}
$$

as before. Notice that the answer can also be written as

$$
E(W_{HH}) ~ = ~ \frac{1}{p^2} + \frac{1}{p}
$$

In exercises you will generalize this to a get formula for the expected waiting time till you see $n$ heads in a row.

### Gambler's Ruin: Duration of the Game
Let's return to the setting of the gambler's ruin problem with a fair coin and positive integers $a < b$. The gambler starts with $a$ dollars and bets on tosses of the coin till either his net gain reaches $b$ dollars or he loses all his money. Let $T$ be the duration of the game.

**Question.** What the expected duration of the game?

**Answer.** Let $E_k(T)$ denote the expected duration of the game given that the gambler starts with a net gain of $k$ dollars. We want $E_0(T)$.

By conditioning on the first step, we see that for $-a+1 \le k \le b-1$,

$$
E_k(T) = 1 + \frac{1}{2}E_{k-1}(T) + \frac{1}{2} E_{k+1}(T)
$$

where the edge cases are

$$
E_{-a}(T) = 0 = E_{a+b}(T)
$$

You can check that the function $f(k) = (b-k)(k+a)$ satisfies this recursion, and hence that $E_0(T) = ab$.

*Source: Adhikari & Pitman, Data 140 Textbook, §9.3 Expected Waiting Times, rev 251e102.*

## 9.4 Exercises

> [!quiz] Exercise 1
> My bridge partner and I are playing a game of bridge against two other people. In the game, four hands of 13 cards each are dealt to the four players, at random without replacement from a standard deck. Let $X$ be the number of hearts in my hand and let $Y$ be the number of hearts in my partner's hand. For $k = 0, 1, 2, \ldots, 13$, find $E(Y \mid X=k)$.

> [!quiz] Exercise 2
> I draw a simple random sample of $n_0$ balls from an urn that contains $b_0$ blue balls and $r_0$ red balls. I put the balls in my sample in another urn that already contains $b_1$ blue balls and $r_1$ red balls. I then draw a simple random sample of $n_1$ balls from the second urn. Find the expected number of blue balls in this sample.

> [!quiz] Exercise 3
> A snack-delivery robot is attempting to deliver candy to Shahzar. Whenever it leaves its home base, it can take one of two paths picked independently of past behavior.
>
> - With probability $4/5$, it heads directly towards Shahzar and reaches him at a random time with an expected duration of 10 minutes.
> - With probability $1/5$, it heads off in the wrong direction and returns to its home base (without finding Shahzar) at a random time with an expected duration of 30 minutes, and then immediately leaves again as described.
>
> Find the expected time between when the robot leaves home base and when it reaches Shahzar.

> [!quiz] Exercise 4
> Ophelia has to call a utility company to get help with a problem at her apartment. Once she reaches a customer service representative, the length of the call till her problem is solved is random with an expectation of 7 minutes.
>
> But it is not easy to reach a customer service representative.
>
> - When Ophelia calls, there is 90% chance that she will be put on hold for a random time with an expected duration of 12 minutes before reaching a customer service representative.
> - There is a 10% chance that she will be put on hold for a random time with an expected duration of 8 minutes at which point the call will be cut off for no reason and she will have to call again.
>
> Ophelia needs her problem to be fixed, so she keeps calling until she reaches a representative and her problem is solved. You can assume there is no lag between repeated calls and that all durations of holds and conversations with representatives are independent of each other.
>
> Find the expected length of time Ophelia is on the phone till her problem is solved.

> [!quiz] Exercise 5
> You have seen this model before; it is used in many contexts, for example to model contagion. Start with one white and one black ball. Draw one ball at random, then replace it in the urn along with another ball of its color. Keep doing this.
>
> Let $B_n$ be the number of black balls in the urn just before the $n$th ball is drawn. So $B_1 = 1$ with probability 1.
>
> (a) Just before the $n$th ball is drawn, how many balls are there in the urn?
>
> (b) For each $n$, find $E(B_{n+1} \mid B_n)$.
>
> (c) Use induction and Part **b** to find $E(B_n)$ for each $n$.
>
> (d) Let $X_n$ be the proportion of black balls in the urn just before the $n$th ball is drawn. Find $E(X_n)$ for each $n$.

> [!quiz] Exercise 6
> Consider a sequence of i.i.d. trials, each of which results in one of three mutually exclusive categories of outcomes. On each trial, let the chance of Category $i$ be $p_i > 0$ with $p_1 + p_2 + p_3 = 1$.
>
> Show that the chance that Category 1 appears before Category 2 is $p_1/(p_1 + p_2)$. This is called the *craps principle*.
>
> [The goal is for you to practice conditioning, so don't use geometric sums. Just condition on the first couple of trials. Either the event happens right away, or $\ldots$ what?]

> [!quiz] Exercise 7
> Use induction and a textbook [example](https://data140.org/textbook/content/chapter-09/expected-waiting-times/#waiting-till-hh) to find the expected waiting time till you see $n$ successes in a row in a sequence of i.i.d. Bernoulli $(p)$ trials.

*Source: Adhikari & Pitman, Data 140 Textbook, §9.4 Exercises, rev 251e102.*
