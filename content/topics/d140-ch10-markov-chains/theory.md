# Chapter 10: Markov Chains

## Markov Chains

A *stochastic process* is a collection of random variables on a probability space. We will study a kind of process that evolves over *discrete time*, that is, random variables $X_0, X_1, X_2, \ldots$. A good visual image is that the process starts with value $X_0$ at time 0, and then takes steps at times 1, 2, and so on, with $X_n$ representing the value at time $n$.

We have already seen examples of such processes. For example, an i.i.d. sequence of Bernoulli $(p)$ trials forms such a process, going back and forth between the two values 0 and 1, each move independent of all the others. But in many interesting processes, the value of the process in the future depends on its present and past values. We can use the past and present to predict the future behavior of the process.

Markov Chains form a class of stochastic processes. They are named after  [Andrey Markov](https://en.wikipedia.org/wiki/Andrey_Markov) (1856-1922) whom you will encounter in several sections of this course. Informally, in a Markov Chain the distribution of the process in the future depends only on its present value, not on how it arrived at its present value. Such processes turn out to have powerful applications even though the probabilistic assumption is rather simple.

*Source: Adhikari & Pitman, Data 140 Textbook, Markov Chains, rev 251e102.*

## 10.1 Transitions

The *state space* of a process is the set of possible values of the random variables in the process. We will often denote the state space by $S$.

For example, consider a *random walk* where a gambler starts with a fortune of $a$ dollars for some positive integer $a$, and bets on successive tosses of a fair coin. If the coin lands heads he gains a dollar, and if it lands tails he loses a dollar.

Let $X_{0} = a$, and for $n > 0$ let $X_{n+1} = X_n + I_n$ where $I_1, I_2, \ldots$ is an i.i.d. sequence of increments, each taking the value $+1$ or $-1$ with chance $1/2$. The state space of this random walk $X_0, X_1, X_2,
\dots$ is the set of all integers. In this course we will restrict the state space to be discrete and typically finite.

[🎥 Markov Property](https://www.youtube.com/watch?v=YVGKlWO9ANk)

### Markov Property

Consider a stochastic process $X_0, X_1, X_2, \ldots$. The *Markov property* formalizes the idea that the future of the process depends only on where the process is at present, not on how it got there.

- For each $n \ge 1$, the conditional distribution of $X_{n+1}$ given $X_0, X_1, \ldots , X_n$ depends only on $X_n$.

That is, for every sequence of possible values $i_0, i_1, \ldots, i_n, i_{n+1}$,

$$

P(X_{n+1} = i_{n+1} \mid X_0 = i_0, X_1 = i_1 , \ldots, X_{n-1} = i_{n-1}, X_n = i_n) = P(X_{n+1} = i_{n+1} \mid X_n = i_n)
$$

The Markov property holds for the random walk described above. Given the gambler's fortune at time $n$, the distribution of his fortune at time $n+1$ doesn't depend on his fortune before time $n$. So the process $X_0, X_1, X_2, \ldots $ is a Markov Chain representing the evolution of the gambler's fortune over time.

**Conditional Independence**

Recall that two random variables $X$ and $Y$ are independent if the conditional distribution of $X$ given $Y$ is just the unconditional distribution of $X$.

Random variables $X$ and $Y$ are said to be *conditionally independent given $Z$* if the conditional distribution of $X$ given both $Y$ and $Z$ is just the conditional distribution of $X$ given $Z$ alone. That is, if you know $Z$, then additional knowledge about $Y$ doesn't change your opinion about $X$.

In a Markov Chain, if you define time $n$ to be the present, time $n+1$ to be the future, and times $0$ through $n-1$ to be the past, then the Markov property says that the past and future are conditionally independent given the present.

### Initial Distribution and Transition Probabilities

Let $X_0, X_1, X_2, \ldots$ be a Markov chain with state space $S$. The distribution of $X_0$ is called the *initial distribution* of the chain.

A a *trajectory* or *path* is a sequence of states visited by the process. Let $i_0 i_1 \ldots i_n$ denote a path of finite length, with $i_j$ representing the value of $X_j$. By the Markov property, the probability of this path is

$$
\begin{align*}
& P(X_0 = i_0, X_1 = i_1, X_2 = i_2, \ldots, X_n = i_n) \\
& = ~
P(X_0 = i_0)P(X_1 = i_1 \mid X_0 = i_0)P(X_2 = i_2 \mid X_1 = i_1) \cdots
P(X_n = i_n \mid X_{n-1} = i_{n-1})
\end{align*}
$$

The conditional probabilities in the product are called *transition probabilities*. For states $i$ and $j$, the conditional probability $P(X_{n+1} = j \mid X_n = i)$ is called a *one-step transition probability at time $n$*.

### Stationary Transition Probabilities

For many chains such as the random walk, the one-step transition probabilities depend only on the states $i$ and $j$, not on the time $n$. For example, for the random walk,

$$
P(X_{n+1} = j \mid X_n = i) =
\begin{cases}
\frac{1}{2} & \text{if } j = i-1 \text{ or } j = i+1 \\
0 & \text{ otherwise}
\end{cases}
$$

for every $n$.
When one-step transition probabilites don't depend on $n$, they are called *stationary* or *time-homogenous*. All the Markov chains that we will study in this course have time-homogenous transition probabilities.

For such a chain, define the *one-step transition probability*

$$
P(i, j) ~ = ~ P(X_{n+1} = j \mid X_n = i) ~ = ~ P(X_1 = j \mid X_0 = i)
$$

Then the probability of every path of finite length is the product of a term from the initial distribution and a sequence of one-step transition probabilities:

$$
P(X_0 = i_0, X_1 = i_1, X_2 = i_2, \ldots, X_n = i_n)
~ = ~ P(X_0 = i_0)P(i_0, i_1)P(i_1, i_2) \cdots P(i_{n-1}, i_n)
$$

[🎥 Transitions](https://www.youtube.com/watch?v=G_g-45W7yYk)

### One-Step Transition Matrix
The one-step transition probabilities can be represented as elements of a matrix. This isn't just for compactness of notation – it leads to a powerful theory.

The *one-step transition matrix* of the chain is the matrix $\mathbb{P}$ whose $(i, j)$th element is $P(i, j) = P(X_1 = j \mid X_0 = i)$.

Often, $\mathbb{P}$ is just called *the transition matrix* for short. Note two important properties:

- $\mathbb{P}$ is a square matrix: its rows as well as its columns are indexed by the state space.
- Each row of $\mathbb{P}$ is a distribution: for each state $i$, and each $n$, Row $i$ of the transition matrix is the conditional distribution of $X_{n+1}$ given that $X_n = i$. Because each of its rows adds up to 1, $\mathbb{P}$ is called a *stochastic matrix*.

Let's see what the transition matrix looks like in an example.

### Sticky Reflecting Random Walk
Often, the transition behavior of a Markov chain is easier to describe in a *transition diagram* instead of a matrix. Here is such a diagram for a chain on the states 1, 2, 3, 4, and 5. The diagram shows the one-step transition probabilities.
- No matter at which state the chain is, it stays there with chance 0.5.
- If the chain is at states 2 through 4, it moves to each of its two adjacent state with chance 0.25.
- If the chain is at states 1 or 5, it moves to its adjacent state with chance 0.5.

![Reflecting Lazy Walk](/source-figures/d140-ch10-s01-fig1.png)

We say that there is *reflection* at states 1 and 5. The walk is *sticky* because of the positive chance of staying in place.

Transition diagrams are great for understanding the rules by which a chain moves. For calculations, however, the transition matrix is more helpful.

To start constructing the matrix, we set the array `s` to be the set of states and the transition function `refl_walk_probs` to take arguments $i$ and $j$ and return $P(i, j)$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ns = np.arange(1, 6)\n\ndef refl_walk_probs(i, j):\n    # staying in the same state\n    if i-j == 0:\n        return 0.5\n\n    # moving left or right\n    elif 2 <= i <= 4:\n        if abs(i-j) == 1:\n            return 0.25\n        else:\n            return 0\n\n    # moving right from 1\n    elif i == 1:\n        if j == 2:\n            return 0.5\n        else:\n            return 0\n\n    # moving left from 5\n    elif i == 5:\n        if j == 4:\n            return 0.5\n        else:\n            return 0", "output": "", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 2, "code": "reflecting_walk = np.array([[refl_walk_probs(i, j) for j in s] for i in s])\nreflecting_walk", "output": "array([[0.5 , 0.5 , 0.  , 0.  , 0.  ],\n       [0.25, 0.5 , 0.25, 0.  , 0.  ],\n       [0.  , 0.25, 0.5 , 0.25, 0.  ],\n       [0.  , 0.  , 0.25, 0.5 , 0.25],\n       [0.  , 0.  , 0.  , 0.5 , 0.5 ]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

Compare the transition matrix $\mathbb{P}$ with the transition diagram, and confirm that they contain the same information about transition probabilities.

To find the chance that the chain moves to $j$ given that it is at $i$, go to Row $i$ and pick out the probability in Column $j$.

> [!quiz] Quick Check
> Use the table (not the transition diagram) to find
>
> (a) $P(X_1 = 3 \mid X_0 = 4)$
>
> (b) $P(X_{101} = 3 \mid X_{100} = 4)$
>
> > [!answer]- Answer
> > Both answers are $0.25$

If you know the starting state, you can use $\mathbb{P}$ to find the probability of any finite path. For example, given that the walk starts at 1, the probability that it then has the path [2, 2, 3, 4, 3] is

$$
P(1, 2)P(2, 2)P(2, 3)P(3, 4)P(4, 3) \approx 0.4\%
$$

```py-cell
{"n": 3, "code": "0.5 * 0.5 * 0.25 * 0.25 * 0.25", "output": "0.00390625", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 4, "code": "def path_probability(path):\n    steps = np.asarray(path) - 1\n    return reflecting_walk[steps[:-1], steps[1:]].prod()\n\npath_probability([1, 2, 2, 3, 4, 3])", "output": "0.00390625", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 5, "code": "path_probability([1, 2, 2, 3, 4, 3, 5])", "output": "0.0", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

> [!quiz] Quick Check
> Suppose the sticky reflecting walk starts at state 3. What is the chance that it then visits the states 2, 3, 3, and 4 in that order? You don't have to simplify the product.
>
> > [!answer]- Answer
> > $0.25 \times 0.25 \times 0.5 \times 0.25$

```py-cell
{"n": 6, "code": "rng = np.random.default_rng(140)\n\ndef simulate(start, steps):\n    path = [start]\n    for _ in range(steps):\n        path.append(rng.choice(s, p=reflecting_walk[path[-1]-1]))\n    return np.array(path)\n\nsample = simulate(1, 7)\nsample", "output": "array([1, 2, 2, 2, 1, 2, 2, 2])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 7, "code": "sample = simulate(1, 10)\nplt.step(range(len(sample)), sample, where=\"post\", marker=\"o\")\nplt.yticks(s)\nplt.xlabel(\"Time\")\n_ = plt.ylabel(\"State\")", "output": "", "figure": "/source-figures/d140-ch10-s01-cell7.png", "page": "d140-ch10-markov-chains/10.1"}
```

[🎥 n-Step Transition Matrix](https://www.youtube.com/watch?v=YQziLVkV_Ro)

### $n$-Step Transition Matrix
For states $i$ and $j$, the chance of getting from $i$ to $j$ in $n$ steps is called the $n$-step transition probability from $i$ to $j$. Formally, the $n$-step transition probability is

$$
P_n(i, j) ~ = ~ P(X_n = j \mid X_0 = i)
$$

In this notation, the one-step transition probability $P(i, j)$ can also be written as $P_1(i, j)$.

The $n$-step transition probability $P_n(i, j)$ can be represented as the $(i, j)$th element of a matrix called the $n$-step transition matrix. For each state $i$, Row $i$ of the $n$-step transition matrix contains the distribution of $X_n$ given that the chain starts at $i$.

 Here is the 2-step transition matrix of the reflecting walk defined earlier in this section.

```py-cell
{"n": 8, "code": "after_2 = np.linalg.matrix_power(reflecting_walk, 2)\nafter_2", "output": "array([[0.375 , 0.5   , 0.125 , 0.    , 0.    ],\n       [0.25  , 0.4375, 0.25  , 0.0625, 0.    ],\n       [0.0625, 0.25  , 0.375 , 0.25  , 0.0625],\n       [0.    , 0.0625, 0.25  , 0.4375, 0.25  ],\n       [0.    , 0.    , 0.125 , 0.5   , 0.375 ]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

You can calculate the individual entries easily by hand. For example, the $(1, 1)$ entry is the chance of going from state 1 to state 1 in 2 steps. There are two paths that make this happen:
- [1, 1, 1]
- [1, 2, 1]

Given that 1 is the starting state, the total chance of the two paths is $(0.5 \times 0.5) + (0.5 \times 0.25) = 0.375$.

> [!quiz] Quick Check
> For the sticky reflecting walk, find the following if it is possible without further calculation. If it is not possible, explain why not.
>
> (a) $P(X_2 = 5 \mid X_0 = 3)$
>
> (b) $P(X_{32} = 5 \mid X_{30} = 3)$
>
> > [!answer]- Answer
> > Both answers are $0.0625$

Because of the Markov property, the one-step transition probabilities are all you need to find the 2-step transition probabilities.

In general, we can find $P_2(i, j)$ by conditioning on where the chain was at time 1.

$$
\begin{align*}
P_2(i, j) ~ &= ~ P(X_2 = j \mid X_0 = i) \\
&= ~ \sum_k P(X_1 = k, X_2 = j \mid X_0 = i) \\
&= ~ \sum_k P(X_1 = k \mid X_0 = i)P(X_2 = j \mid X_1 = k) \\
&= ~ \sum_k P(i, k)P(k, j)
\end{align*}
$$

That's the $(i, j)$th element of the matrix product $\mathbb{P} \times \mathbb{P} = \mathbb{P}^2$. Thus the 2-step transition matrix of the chain is $\mathbb{P}^2$.

By induction, you can show that the $n$-step transition matrix of the chain is $\mathbb{P}^n$. That is,

$$
P_n(i, j) ~ = ~ P(X_n = j \mid X_0 = i) ~ = ~ (i, j) \text{ element of } \mathbb{P}^n
$$

Here is a display of the 5-step transition matrix of the reflecting walk.

```py-cell
{"n": 9, "code": "after_5 = np.linalg.matrix_power(reflecting_walk, 5)\nafter_5", "output": "array([[0.2460938, 0.4101562, 0.234375 , 0.0898438, 0.0195312],\n       [0.2050781, 0.3632812, 0.25     , 0.1367188, 0.0449219],\n       [0.1171875, 0.25     , 0.265625 , 0.25     , 0.1171875],\n       [0.0449219, 0.1367188, 0.25     , 0.3632812, 0.2050781],\n       [0.0195312, 0.0898438, 0.234375 , 0.4101562, 0.2460938]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

For the reflecting walk, we will start by extracting $\mathbb{P}$ as the matrix `refl_walk_P`.

```py-cell
{"n": 10, "code": "refl_walk_P = reflecting_walk\nrefl_walk_P", "output": "array([[0.5 , 0.5 , 0.  , 0.  , 0.  ],\n       [0.25, 0.5 , 0.25, 0.  , 0.  ],\n       [0.  , 0.25, 0.5 , 0.25, 0.  ],\n       [0.  , 0.  , 0.25, 0.5 , 0.25],\n       [0.  , 0.  , 0.  , 0.5 , 0.5 ]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

Let's check that the 5-step transition matrix displayed earlier is the same as $\mathbb{P}^5$. You can use `np.linalg.matrix_power` to raise a matrix to a non-negative integer power. The first argument is the matrix, the second is the power.

```py-cell
{"n": 11, "code": "np.linalg.matrix_power(refl_walk_P, 5)", "output": "array([[0.2460938, 0.4101562, 0.234375 , 0.0898438, 0.0195312],\n       [0.2050781, 0.3632812, 0.25     , 0.1367188, 0.0449219],\n       [0.1171875, 0.25     , 0.265625 , 0.25     , 0.1171875],\n       [0.0449219, 0.1367188, 0.25     , 0.3632812, 0.2050781],\n       [0.0195312, 0.0898438, 0.234375 , 0.4101562, 0.2460938]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

When we want to use $\mathbb{P}$ in computations, we will use this matrix representation.

### The Long Run

To understand the long run behavior of the chain, let $n$ be large and let's examine the distribution of $X_n$ for each value of the starting state. That's contained in the $n$-step transition matrix $\mathbb{P}^n$.

Here is the display of $\mathbb{P}^n$ for the reflecting walk, for $n = 25, 50$, and $100$. Keep your eyes on the rows of the matrices as $n$ changes.

```py-cell
{"n": 12, "code": "after_25 = np.linalg.matrix_power(reflecting_walk, 25)\nafter_25", "output": "array([[0.1297721, 0.2567487, 0.25     , 0.2432513, 0.1202279],\n       [0.1283744, 0.2547721, 0.25     , 0.2452279, 0.1216256],\n       [0.125    , 0.25     , 0.25     , 0.25     , 0.125    ],\n       [0.1216256, 0.2452279, 0.25     , 0.2547721, 0.1283744],\n       [0.1202279, 0.2432513, 0.25     , 0.2567487, 0.1297721]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 13, "code": "after_50 = np.linalg.matrix_power(reflecting_walk, 50)\nafter_50", "output": "array([[0.1250911, 0.2501288, 0.25     , 0.2498712, 0.1249089],\n       [0.1250644, 0.2500911, 0.25     , 0.2499089, 0.1249356],\n       [0.125    , 0.25     , 0.25     , 0.25     , 0.125    ],\n       [0.1249356, 0.2499089, 0.25     , 0.2500911, 0.1250644],\n       [0.1249089, 0.2498712, 0.25     , 0.2501288, 0.1250911]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

```py-cell
{"n": 14, "code": "after_100 = np.linalg.matrix_power(reflecting_walk, 100)\nafter_100", "output": "array([[0.125, 0.25 , 0.25 , 0.25 , 0.125],\n       [0.125, 0.25 , 0.25 , 0.25 , 0.125],\n       [0.125, 0.25 , 0.25 , 0.25 , 0.125],\n       [0.125, 0.25 , 0.25 , 0.25 , 0.125],\n       [0.125, 0.25 , 0.25 , 0.25 , 0.125]])", "figure": null, "page": "d140-ch10-markov-chains/10.1"}
```

The rows of $\mathbb{P}^{100}$ are all the same! That means that for the reflecting walk, the distribution at time 100 doesn't depend on the starting state. *The chain has forgotten where it started.*

You can increase $n$ and see that the $n$-step transition matrix stays the same. By time 100, this chain has *reached stationarity*.

Stationarity is a remarkable property of many Markov chains, and is the main topic of this chapter.

> [!quiz] Quick Check
> Pick the correct option: If the sticky reflecting walk is run for 500 steps, the chance that it is at state 4 at time 500
>
> (i) is about 25%.
>
> (ii) cannot be determined or approximated because we don't know where the chain started.
>
> > [!answer]- Answer
> > (i)

*Source: Adhikari & Pitman, Data 140 Textbook, §10.1 Transitions, rev 251e102.*

## 10.2 Deconstructing Chains

Let $S$ be a finite or countably infinite set of states. Any stochastic matrix with rows and columns indexed by $S$ is the transition matrix of some Markov chain with state space $S$. The transition behaviors of Markov chains are thus as varied as the matrices. It is helpful to set up terminology to discuss some of these behaviors.

[🎥 Irreducibility](https://www.youtube.com/watch?v=Cnosegp3IlI)

### Irreducibility

If it is possible for the chain to get from state $i$ to state $j$, we say that *$i$ leads to $j$* and we write $i \rightarrow j$. Usually you can decide whether $i$ leads to $j$ just by examining the transition diagram of the chain. As a formal definition, $i \rightarrow j$ if:
- There is a path of positive probability that starts at $i$ and ends at $j$.
- Equivalently, there is some $n > 0$ such that $P_n(i, j) > 0$.

We say that *$i$ communicates with $j$* if $i \rightarrow j$ and $j \rightarrow i$. In that case we write $i \leftrightarrow j$.

If all the states of a chain communicate with each other, the chain is called *irreducible*.

The sticky reflecting random walk of the previous section is irreducible, because it is possible for the chain to get from every state to every other state.

**A way to establish irreducibility**

Suppose a chain has a finite number of states. A good way to establish the irreducibility of the chain is to construct a path that

- starts at any state,
- goes through all of the other states,
- ends at the starting state,
- and has positive probability.

Then for any two states $i$ and $j$, there is a segment of the path that starts at $i$ and ends at $j$, and another segment that starts at $j$ and ends at $i$, and both segments have positive probability. So it is possible to get from any state to any other state.

[🎥 Aperiodicity](https://www.youtube.com/watch?v=dtsukvJUscs)

### Aperiodicity
Working in discrete time has disadvantages. One of them is that states can be *periodic*. Let's start with the example of a random walk where the steps are based on tosses of a fair coin. Suppose the walk starts at state 0. Then it can return to 0 only at even times: the number of heads up to that point has to exactly equal the number of tails, and thus the number of tosses has to be even. We say that the state 0 *has period 2.*

A state $i$ has *period* $d$ if, starting at $i$, the chain can come back to $i$ only at times that are multiples of $d$. That is, $d$ is the greatest common divisor of the set all $n$ such that $P_n(i, i) > 0$.

In the random walk described above, all states have period 2.

Period causes trouble with statements about long-run behavior. For example, if state $i$ has period 3, then the sequence $P_n(i, i)$ might look like "0, 0, positive, 0, 0, positive, $\ldots$", so limit statements might become complicated.

In this course we will study the long run behavior of chains in which all states are *aperiodic*, that is, they have period 1. In other words there is no cyclical pattern to when the chain can return to any state.

How do you check if all states are aperiodic? If the chain is irreducible, it turns out that all the states must have the same period. The proof of this fact isn't terribly hard but we won't go through it. What it implies is that if a chain is irreducible, which is easy to check, all you have to do is figure out the period of one of its states. Then all the others must have the same period.

**A way to establish aperiodicity**

Some states are easy to identify as aperiodic. If the one-step transition probability $P(i, i)$ is positive, then the state $i$ has to be aperiodic. Since the chain can stay at $i$ for arbitrary lengths of time, it cannot have a cyclical pattern in how it returns to a state.

So if you have an irreducible chain, it's a good idea to look on the diagonal of the transition matrix. If you see a non-zero element on the diagonal, the chain is aperiodic.

That's not a necessary condition for the chain to be aperiodic, but it's sufficient and very easy to spot.

### Example: Deconstructing a Chain

Consider the chain with transition matrix given by


|       | **a** | **b** | **c** | **d** | **e** |
|-------|-------|-------|-------|-------|-------|
| **a** |   0   | 1     |   0   |   0   |   0   |
| **b** |   1   | 0     |   0   |   0   |   0   |
| **c** |   0   | 1/3   |  1/3  |  1/3  |  0    |
| **d** |   0   | 0     |   0   |  1/3  |  2/3  |
| **e** |   0   | 0     |   0   |  4/5  |  1/5  |

- States $a$ and $b$ communicate with each other and with no other state, and thus are called a *communicating class*. The little matrix

|       | **a** | **b** |
|-------|-------|-------|
| **a** |   0   | 1     |
| **b** |   1   | 0     |

is a transition matrix in its own right, albeit of a rather boring chain that goes deterministically back and forth between $a$ and $b$. Both $a$ and $b$ have period 2.

- States $d$ and $e$ form their own communicating class and are aperiodic.

|       | **d** | **e** |
|-------|-------|-------|
| **d** |  1/3  |  2/3  |
| **e** |  4/5  |  1/5  |

- State $c$ communicates with itself, but once it gets to either $b$ or $d$, it can't return.

In this course we will work only with **irreducible, aperiodic Markov chains on finite state spaces**. Much of what we say will be true for periodic chains as well, and for chains with countably infinite state spaces.

*Source: Adhikari & Pitman, Data 140 Textbook, §10.2 Deconstructing Chains, rev 251e102.*

## 10.3 Long Run Behavior

Every irreducible and aperiodic Markov Chain on a finite state space exhibits astonishing regularity after it has run for a while. The proof of the convergence theorem below is beyond the scope of this course, but in examples you have seen the result by computation. All the results are true in greater generality for some classes of Markov Chains on infinitely many states.

[🎥 The Big Theorem](https://www.youtube.com/watch?v=5ulR-5VcgLQ)

### Convergence to Stationarity
Let $X_0, X_1, \ldots$ be an irreducible, aperiodic Markov chain on a finite state space $S$. Then for all states $i$ and $j$,

$$
P_n(i, j) \to \pi(j) ~~~ \text{as } n \to \infty
$$

In other words, for every $i$ and $j$ in $S$, the $n$-step transition probability from $i$ to $j$ converges to a limit that does not depend on $i$. Moreover,

- $\pi(j) > 0$ for all states $j$, and

- $\sum_{j \in S} \pi(j) = 1$

That is, as $n \to \infty$, every row of the $n$-step transition matrix $\mathbb{P}^n$ converges to the same vector $\pi$ which is a probability distribution in which all the terms are positive.

### Properties of the Limit

In this section we will establish the following results. All of them are useful for calculation and for understanding the long run behavior of Markov chains.

**(i)** The row vector $\pi$ is the unique probability distribution that solves the *balance equations* $\pi \mathbb{P} = \pi$. Every other solution has the form $c\pi$ for some constant $c$.

**(ii)** If for some $n$ the distribution of $X_n$ is $\pi$, then the distribution of $X_m$ is also $\pi$ for all $m > n$. Thus $\pi$ is called the *stationary* or *steady state* distribution of the chain.

**(iii)** For each state $j$, the $j$th entry of the $\pi$ vector $\pi(j)$ is the expected long run proportion of time the chain spends at $j$.

We will assume that the convergence theorem is true; you have observed in numerically in examples. The other properties follow rather easily. In the remainder of this section we will establish the properties and see how they are used.

[🎥 Balance Equations](https://www.youtube.com/watch?v=Qxg5EAP90dw)

### Balance Equations
In our example of the sticky reflecting walk, we found the steady state distribution by computation: we simply computed the $n$-step transition matrix for large $n$ and saw that eventually all the rows were the same. The distribution common to all the rows was the steady state distribution.

But there is also a simple analytical way of finding the steady state distribution. To see this, let $n \ge 0$ and let $i$ and $j$ be two states. Then

$$
P_{n+1}(i, j) = \sum_{k \in S} P_n(i, k)P(k, j)
$$

Therefore

$$
\begin{align*}
\lim_{n \to \infty} P_{n+1}(i, j) &= \lim_{n \to \infty} \sum_{k \in S} P_n(i, k)P(k, j) \\ \\
&= \sum_{k \in S} \big( \lim_{n \to \infty} P_n(i, k) \big) P(k, j)
\end{align*}
$$

We can exchange the limit and the sum because $S$ is finite. Now apply the theorem on convergence to stationarity:

$$
\pi(j) = \sum_{k \in S} \pi(k)P(k, j)
$$

These are called the *balance equations*. There is one equation for each state $j$.

In matrix notation, if you think of $\pi$ as a row vector, these equations become

$$
\pi = \pi \mathbb{P} ~~~~~ \text{or, as we will often say it,} ~~~~~ \pi\mathbb{P} = \pi
$$

The balance equations help us compute $\pi$ without taking limits.

In a later chapter we will see how the term *balance* arises. For now, let's focus on solving the equations.

### Uniqueness
It's not very hard to show that if a probability distribution solves the balance equations, then it has to be $\pi$, the limit of the marginal distributions of $X_n$. We won't do the proof; it essentially repeats the steps we took to derive the balance equations. You should just be aware that an irreducible, aperiodic, finite state Markov Chain has exactly one stationary distribution.

**This is particularly helpful if you happen to guess a solution to the balance equations.** If the solution that you have guessed is a probability distribution, you have found the stationary distribution of the chain.

### Solving the Balance Equations

The zero vector solves the balance equations, but it's not a probability distribution.

To find non-zero solutions, it is tempting to rewrite the balance equations as $\pi(\mathbb{I} - \mathbb{P}) = 0$ where $\mathbb{I}$ is the identity matrix, and try to invert $\mathbb{I} - \mathbb{P}$. But that doesn't work. Each row of $\mathbb{P}$ sums to 1, and hence each row of $\mathbb{I} - \mathbb{P}$ sums to 0, which means that $\mathbb{I} - \mathbb{P}$ is not invertible.

So there are multiple solutions of the balance equations. We can see this easily by noting that if any vector solves the balance equations, then 10 times that vector also solves them.

Our job is to find the solution *that is also a probability distribution*. That's the steady state vector $\pi$.

Let $s$ denote the number of elements in the state space $S$. Then $\pi$ is a row vector of length $s$. The $j$th element of $\pi$ is $\pi(j)$ and corresponds to the $j$th element of the state space.

Two key observations help us solve the balance equations.

- The equations say that for each state $j$, $\pi(j)$ is equal to the dot product of $\pi$ and the $j$th column of $\mathbb{P}$.
- There are therefore $s$ equations with the additional condition that $\sum_{j \in S} \pi(j) = 1$.

In many examples, there is an efficient way of solving these equations.

- Try to manipulate each balance equation so that you can write each $\pi(j)$ in terms of the same element of $\pi$. For example, you might be able to simplify the equations to see that $\pi = [\pi(1), c_2\pi(1), c_3\pi(1), \ldots, c_s\pi(1)]$ where $c_2, c_3, \ldots, c_s$ are constants you have determined from the balance equations.
- Then solve for that key element of $\pi$ by using the fact that the elements of $\pi$ sum to 1. In the example above, $(1 + c_1 + c_2 + \cdots + c_s)\pi(1) = 1$, so you can solve for $\pi(1)$. By plugging this value into the expression for $\pi$ above, you get the entire vector $\pi$.

Here is an example of carrying out this process.

### Stationary Distribution of Sticky Reflecting Walk
We studied this in an earlier section. The transition diagram is

![Lazy Circle Walk](/source-figures/d140-ch10-s03-fig1.png)

Here is the transition matrix $\mathbb{P}$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nreflecting_walk = np.array([\n    [0.50, 0.50, 0.00, 0.00, 0.00],\n    [0.25, 0.50, 0.25, 0.00, 0.00],\n    [0.00, 0.25, 0.50, 0.25, 0.00],\n    [0.00, 0.00, 0.25, 0.50, 0.25],\n    [0.00, 0.00, 0.00, 0.50, 0.50],\n])\n\n\ndef stationary_distribution(transition):\n    n = len(transition)\n    equations = np.vstack([transition.T - np.eye(n), np.ones(n)])\n    targets = np.r_[np.zeros(n), 1]\n    return np.linalg.lstsq(equations, targets, rcond=None)[0]\n\nreflecting_walk", "output": "array([[0.5 , 0.5 , 0.  , 0.  , 0.  ],\n       [0.25, 0.5 , 0.25, 0.  , 0.  ],\n       [0.  , 0.25, 0.5 , 0.25, 0.  ],\n       [0.  , 0.  , 0.25, 0.5 , 0.25],\n       [0.  , 0.  , 0.  , 0.5 , 0.5 ]])", "figure": null, "page": "d140-ch10-markov-chains/10.3"}
```

The `MarkovChain` method `steady_state` returns the stationary distribution $\pi$. You saw earlier that this is the limit of the rows of $\mathbb{P}$.

```py-cell
{"n": 2, "code": "stationary = stationary_distribution(reflecting_walk)\ndistribution = np.column_stack([np.arange(1,6), stationary])\ndistribution", "output": "array([[1.   , 0.125],\n       [2.   , 0.25 ],\n       [3.   , 0.25 ],\n       [4.   , 0.25 ],\n       [5.   , 0.125]])", "figure": null, "page": "d140-ch10-markov-chains/10.3"}
```

We could also solve for $\pi$ using the balance equations. While this might seem superfluous given that Python has already given us $\pi$, it is good practice for when transition matrices are larger and not numerical.

According to the balance equations, $\pi(1)$ is the dot product of $\pi$ and Column 1 of $\mathbb{P}$. So

$$
\pi(1) ~ = ~ \pi(1)\cdot 0.5 ~ + ~ \pi(2) \cdot 0.25
$$

Rearrange this to write $\pi(2)$ in terms of $\pi(1)$:

$$
\pi(2) = 2\pi(1)
$$

Follow the same process with the next equation.

$$
\pi(2) ~ = ~ 0.5\pi(1) + 0.5\pi(2) + 0.25\pi(3)
$$

Rearrange this and plug in $\pi(2) = 2\pi(1)$ to get

$$
\pi(3) = 2\pi(1)
$$

Similarly, you will get $\pi(4) = 2\pi(1)$ and $\pi(5) = \pi(1)$.

So $\pi$ can be written entirely in terms of $\pi(1)$:

$$
\pi = [ \pi(1), 2\pi(1), 2\pi(1), 2\pi(1), \pi(1) ]
$$

Now use the fact that $\pi$ sums to 1. By the formula above, the total is $8\pi(1)$, so $\pi(1) = 1/8$. This gives us the whole distribution:

$$
\pi = \big[ \frac{1}{8}, \frac{2}{8}, \frac{2}{8}, \frac{2}{8}, \frac{1}{8} \big]
$$

[🎥 Steady State](https://www.youtube.com/watch?v=LIXffVd1wic)

### Steady State

The steady state isn't an element of the state space $S$. It's the condition of the chain after it has been run for a long time. Let's examine this further.

The theorem on convergence to stationarity says that the chain approaches the steady state as $n$ gets large. If it actually *achieves* the steady state, that is, if the distribution of $X_n$ is equal to $\pi$ for some $n$, then it stays in that state, for the following reason.

$$
P(X_{n+1} = j) = \sum_{i \in S} P(X_n = i)P(i, j) = \sum_{i \in S} \pi(i)P(i, j) = \pi(j)
$$

by the balance equations. Now use induction.

In particular, if you start the chain with its stationary distribution $\pi$, then the distribution of $X_n$ is equal to $\pi$ for every $n$.

### Expected Long Run Proportion of Time

Suppose you run a chain for a long time. Then the chance that the chain is at state $j$ is approximately $\pi(j)$ no matter where the chain started. So in the long run, the chain is expected to spend a proportion of $\pi(j)$ of its time at the state $j$.

Formally, let $j$ be a state, and let $I_m(j)$ be the indicator of the event $\{X_m = j\}$. The *proportion of time the chain spends at $j$*, from time 1 through time $n$, is

$$
\frac{1}{n} \sum_{m=1}^n I_m(j)
$$

Therefore, the *expected proportion of time the chain spends at $j$*, given that it started at $i$, is

$$
\frac{1}{n} \sum_{m=1}^n E(I_m(j) \mid X_0 = i)
= \frac{1}{n} \sum_{m=1}^n P(X_m = j \mid X_0 = i)
= \frac{1}{n} \sum_{m=1}^n P_m(i, j)
$$

Now recall a property of convergent sequences of real numbers:

- If $x_n \to x$ as $n \to \infty$, then the sequence of averages also converges to $x$. That is,

$$
\frac{1}{n} \sum_{m=1}^n x_m \to x ~~~ \text{as } n \to \infty
$$

Take $x_n = P_n(i, j)$. Then by the theorem on convergence to stationarity,

$$
P_n(i, j) \to \pi(j) ~~~ \text{as } n \to \infty
$$

and hence the averages also converge:

$$
\frac{1}{n} \sum_{m=1}^n P_m(i, j) \to \pi(j) ~~~ \text{as } n \to \infty
$$

Thus the long run expected proportion of time the chain spends in state $j$ is $\pi(j)$, where $\pi$ is the stationary distribution of the chain.

### Sticky Random Walk on a Circle
Now let the state space be five points arranged on a circle. Suppose the process starts at Point 1, and at each step either stays in place with probability 0.5 (and thus is sticky), or moves to one of the two neighboring points with chance 0.25 each, regardless of the other moves.

In other words, this walk is just the same as the sticky reflecting walk, except that $1 \rightarrow 5$ and $5 \rightarrow 1$ transitions are both possible. This transition behavior can be summed up in a transition diagram. Notice that the transition behavior is the same for all the states.

![Lazy Circle Walk](/source-figures/d140-ch10-s03-fig2.png)

At every step, the next move is determined by a random choice from among three options and by the chain's current location, not on how it got to that location. So the process is a Markov chain. Let's call it $X_0, X_1, X_2, \ldots $ and define its transition matrix.

```py-cell
{"n": 3, "code": "s = np.arange(1, 6)\ndelta = (s[None, :] - s[:, None]) % 5\ncircle_walk = np.where(delta == 0, 0.5, np.where((delta == 1) | (delta == 4), 0.25, 0))", "output": "", "figure": null, "page": "d140-ch10-markov-chains/10.3"}
```

```py-cell
{"n": 4, "code": "circle_walk", "output": "array([[0.5 , 0.25, 0.  , 0.  , 0.25],\n       [0.25, 0.5 , 0.25, 0.  , 0.  ],\n       [0.  , 0.25, 0.5 , 0.25, 0.  ],\n       [0.  , 0.  , 0.25, 0.5 , 0.25],\n       [0.25, 0.  , 0.  , 0.25, 0.5 ]])", "figure": null, "page": "d140-ch10-markov-chains/10.3"}
```

Because of the symmetry of the transition behavior across all the states, in the long run no state should be occupied more than any other state. Hence all the $\pi(j)$'s should be equal.  The vector $\pi = [0.2, 0.2, 0.2, 0.2, 0.2]$ solves the balance equations. Remember that the steady state distribution is unique, so there is nothing more to check.

```py-cell
{"n": 5, "code": "stationary = stationary_distribution(circle_walk)\ndistribution = np.column_stack([s, stationary])\ndistribution", "output": "array([[1. , 0.2],\n       [2. , 0.2],\n       [3. , 0.2],\n       [4. , 0.2],\n       [5. , 0.2]])", "figure": null, "page": "d140-ch10-markov-chains/10.3"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §10.3 Long Run Behavior, rev 251e102.*

## 10.4 Examples

Here are two examples to illustrate how to find the stationary distribution and how to use it.

### A Diffusion Model by Ehrenfest
[Paul Ehrenfest](https://en.wikipedia.org/wiki/Paul_Ehrenfest) proposed a number of models for the diffusion of gas particles, one of which we will study here.

The model says that there are two containers containing a total of $N$ particles. At each instant, a container is selected at random and a particle is selected at random independently of the container. Then the selected particle is placed in the selected container; if it was already in that container, it stays there.

Let $X_n$ be the number of particles in Container 1 at time $n$. Then $X_0, X_1, \ldots$ is a Markov chain with transition probabilities given by:

$$
\begin{equation}
P(i, j) =
 \begin{cases}
      \frac{N-i}{2N} & \text{if } j = i+1 \\
      \frac{1}{2} & \text{if } j = i \\
      \frac{i}{2N} & \text{if } j = i-1 \\
      0 & \text{otherwise}
   \end{cases}
\end{equation}
$$

The chain is clearly irreducible. It is aperiodic because $P(i, i) > 0$.

**Question:** What is the stationary distribution of the chain?

**Answer:** We have computers. So let's first find the stationary distribution for $N=100$ particles, and then see if we can identify it for general $N$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy import stats\nreflecting_walk = np.array([\n    [0.50, 0.50, 0.00, 0.00, 0.00],\n    [0.25, 0.50, 0.25, 0.00, 0.00],\n    [0.00, 0.25, 0.50, 0.25, 0.00],\n    [0.00, 0.00, 0.25, 0.50, 0.25],\n    [0.00, 0.00, 0.00, 0.50, 0.50],\n])\n\n\ndef stationary_distribution(transition):\n    n = len(transition)\n    equations = np.vstack([transition.T - np.eye(n), np.ones(n)])\n    targets = np.r_[np.zeros(n), 1]\n    return np.linalg.lstsq(equations, targets, rcond=None)[0]\n\nfrom math import comb\n\nn = 100\nstates = np.arange(n+1)\ntransitions = np.eye(n+1)/2\ntransitions[states[:-1], states[1:]] = (n-states[:-1])/(2*n)\ntransitions[states[1:], states[:-1]] = states[1:]/(2*n)\npi = stationary_distribution(transitions)\nplt.bar(states, pi, width=0.9)\nplt.xlabel(\"State\")\n_ = plt.ylabel(\"Stationary probability\")", "output": "", "figure": "/source-figures/d140-ch10-s04-cell1.png", "page": "d140-ch10-markov-chains/10.4"}
```

That looks suspiciously like the binomial (100, 1/2) distribution. In fact it *is* the binomial (100, 1/2) distribution. Let's solve the balance equations to prove this.

The balance equations are:

$$
\begin{align*}
\pi(0) &= \frac{1}{2}\pi(0) + \frac{1}{2N}\pi(1) \\
\pi(j) &= \frac{N-(j-1)}{2N}\pi(j-1) + \frac{1}{2}\pi(j) + \frac{j+1}{2N}\pi(j+1), ~~~ 1 \le j \le N-1 \\
\pi(N) &= \frac{1}{2N}\pi(N-1) + \frac{1}{2}\pi(N)
\end{align*}
$$

Now rewrite each equation to express all the elements of $\pi$ in terms of $\pi(0)$. You will get:

$$
\begin{align*}
\pi(1) &= N\pi(0) \\ \\
\pi(2) &= \frac{N(N-1)}{2} \pi(0) = \binom{N}{2} \pi(0)
\end{align*}
$$

and so on by induction:

$$
\pi(j) = \binom{N}{j} \pi(0), ~~~~~~~~ 1 \le j \le N
$$

This is true for $j = 0$ as well, since $\binom{N}{0} = 1$.

Therefore the stationary distribution is

$$
\pi ~ = ~ \big[ \binom{N}{0}\pi(0), \binom{N}{1}\pi(0), \binom{N}{2}\pi(0), \ldots, \binom{N}{N}\pi(0) \big]
$$

In other words, the stationary distribution is proportional to the binomial coefficients. Now

$$
\sum_{j=0}^N \binom{N}{j} ~ = ~ (1 + 1)^N = 2^N
$$

So $\pi(0) = 1/2^N$ and the stationary distribution is binomial $(N, 1/2)$.

### Expected Reward
Suppose I run the sticky reflecting random walk from the previous section for a long time. As a reminder, here is its stationary distribution.

```py-cell
{"n": 2, "code": "stationary = stationary_distribution(reflecting_walk)\nstates = np.arange(1, 6)\ndistribution = np.column_stack([states, stationary])\ndistribution", "output": "array([[1.   , 0.125],\n       [2.   , 0.25 ],\n       [3.   , 0.25 ],\n       [4.   , 0.25 ],\n       [5.   , 0.125]])", "figure": null, "page": "d140-ch10-markov-chains/10.4"}
```

**Question 1:** Suppose that every time the chain is in state 4, I win 4 dollars; every time it's in state 5, I win 5 dollars; otherwise I win nothing. What is my expected long run average reward?

**Answer 1:** In the long run, the chain is in steady state. So I expect that on 62.5% of the moves I will win nothing; on 25% of the moves I will win 4 dollars; and on 12.5% of the moves I will win 5 dollars. My expected long run average reward per move is 1.65 dollars.

```py-cell
{"n": 3, "code": "0*0.625 + 4*0.25 + 5*.125", "output": "1.625", "figure": null, "page": "d140-ch10-markov-chains/10.4"}
```

**Question 2:** Suppose that every time the chain is in state $i$, I toss $i$ coins and record the number of heads. In the long run, how many heads do I expect to get on average per move?

**Answer 2:** Each time the chain is in state $i$, I expect to get $i/2$ heads. When the chain is in steady state, the expected number of coins I toss at any given move is 3. So, by iterated expectations, the long run average number of heads I expect to get is 1.5.

```py-cell
{"n": 4, "code": "stationary @ states / 2", "output": "1.5000000000000004", "figure": null, "page": "d140-ch10-markov-chains/10.4"}
```

If that seems artificial, consider this: Suppose I play the game above, and on every move I tell you the number of heads that I get *but I don't tell you which state the chain is in.* I *hide* the underlying Markov Chain. If you try to recreate the sequence of steps that the Markov Chain took, you are working with a Hidden Markov Model. These are much used in pattern recognition, bioinformatics, and other fields.

*Source: Adhikari & Pitman, Data 140 Textbook, §10.4 Examples, rev 251e102.*
