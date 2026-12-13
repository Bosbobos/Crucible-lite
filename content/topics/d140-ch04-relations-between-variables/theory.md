# Chapter 4: Relations Between Variables

## Relations Between Variables

Many questions in data science have at their center a question about the relation between variables.
- How can attributes be used to tell whether or not a cell is cancerous?
- What is the relation between average income and water usage in Californian counties?
- Do car buyers pay more for good mileage or for rapid acceleration?
You encountered these and many other such questions in Data 8.

Probability theory helps us pose and answer precise questions about the relation between random variables. In particular, it helps us understand the conditional behavior of one set of random variables given the values of another set.

In this chapter we will study multiple random variables defined on the same set of outcomes.

*Source: Adhikari & Pitman, Data 140 Textbook, Relations Between Variables, rev 251e102.*

## 4.1 Joint Distributions

Suppose $X$ and $Y$ are two random variables defined on the same outcome space. We will use the notation $P(X = x, Y = y)$ for the probability that $X$ has the value $x$ and $Y$ has the value $y$. That is,

$$
P(X = x, Y = y) ~ = ~ P(\{ X=x \} \cap \{ Y=y \})
$$

The *joint distribution of $X$ and $Y$* consists of all the probabilities $P(X=x, Y=y)$ where $(x, y)$ ranges over all the possible values of $(X, Y)$.

**Example**
In three tosses of a coin, let $X$ be the number of heads in the first two tosses and $Y$ the number of heads in the last two tosses. Then

$$
P(X = 0, Y = 2) = 0 = P(X = 2, Y = 0)
$$

$$
P(X = 1, Y = 1) = P(\text{THT or HTH}) = \frac{2}{8}
$$

All the other probabilities are $1/8$, as you can see by examining the six remaining outcomes of three tosses. For example,

$$
P(X = 1, Y = 2) = P(\text{THH}) = \frac{1}{8}
$$

The constraints on $x$ and $y$ are that each must be in the range $\{0, 1, 2\}$ and $\vert x - y \vert < 2$.

[🎥 Joint Distribution](https://www.youtube.com/watch?v=5utr7G2OXXA)

### Joint Distribution Table

 As a first step, you need the possible values of each of the two variables. In our example, both $X$ and $Y$ have values $\{0, 1, 2\}$ and so the same list or array will serve for both.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\n\nk = np.arange(3)", "output": "", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

Now let's define a function that takes $x$ and $y$ as its arguments and returns $P(X = x, Y = y)$. We found the probabilities by counting, above.

```py-cell
{"n": 2, "code": "def joint_probability(x, y):\n    return np.where((x == 1) & (y == 1), 2/8, np.where(abs(x-y) < 2, 1/8, 0))", "output": "", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

```py-cell
{"n": 3, "code": "x, y = np.meshgrid(k, k[::-1])\njoint = joint_probability(x, y)\nprint(\"Rows: Y = 2, 1, 0; columns: X = 0, 1, 2\")\njoint", "output": "Rows: Y = 2, 1, 0; columns: X = 0, 1, 2\narray([[0.   , 0.125, 0.125],\n       [0.125, 0.25 , 0.125],\n       [0.125, 0.125, 0.   ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

This display of the joint distribution object `joint_dist` is called a *joint distribution table* for $X$ and $Y$.

Each cell corresponds to a pair $(x, y)$, where $x$ is a value of $X$ and $y$ a value of $Y$. In the cell you see $P(X = x, Y = y)$, the probability of the pair $(x, y)$.

Joint distribution tables are analogous to the contingency tables you saw in Data 8 when you were analyzing the relation between two categorical variables. In contingency tables, each cell contains the number of individuals in one particular pair of categories. In joint distribution tables, such as the one above, each cell contains the probability of one particular pair of values.

To check that we do indeed have a distribution over all the possible values of the pair $(X, Y)$, we can add up all the probabilities. The sum is 1, as it should be for a distribution.

```py-cell
{"n": 4, "code": "joint.sum()", "output": "1.0", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

### Finding Probabilities
The table contains complete information about the relation between $X$ and $Y$. To find the probabiilty of any event determined by $X$ and $Y$, simply identify the cells that make the event happen, and add up their chances. This is an application of the fundamental method of finding probabilities by partitioning an event.

[🎥 Events and Probabilities](https://www.youtube.com/watch?v=ePADXFKYmh4)

For example, consider the event $\{ X = Y \}$ for $X$ and $Y$ as defined in our example above. The event can happen in three ways: if $X$ and $Y$ are both 0, or both 1, or both 2. So

$$
\begin{align*}
P(X = Y) &= P(X = 0, Y = 0) + P(X = 1, Y = 1) + P(X = 2 , Y = 2) \\
&= 0.125 + 0.25 + 0.125 \\
&= 0.5
\end{align*}
$$

Let's visualize this using the joint distribution table of $X$ and $Y$. To do this, we need a way of specifying the event $\{ X = Y \}$.

We will use a method that is of fundamental importance to everything that follows in this course: we will define a function called the *indicator of the event*. The function just returns a Boolean: 1 if the event occurs, and 0 otherwise. In this example, for any pair $(i, j)$ it returns 1 if $i = j$ and 0 otherwise.

```py-cell
{"n": 5, "code": "def indicator_equal(i, j):\n    return i == j         # Note the == sign. This is a comparison that results in a Boolean.", "output": "", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

- The name of a function that is the indicator of the event; it takes two arguments, say `a` and `b`, and returns the Boolean corresponding to whether or not the pair (`a`, `b`) is in the event
- The name of the random variable whose value is the first co-ordinate `a`
- The name of the random variable whose value is the second co-ordinate `b`

```py-cell
{"n": 6, "code": "event = indicator_equal(x, y)\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.5\narray([['', '', '0.125'],\n       ['', '0.25', ''],\n       ['0.125', '', '']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

The display `P(event) = 0.5` is consistent with our earlier answer $P(X = Y) = 0.5$. In the table, probabilities are displayed only in the cells that are in the event, that is, only the cells $(x, y)$ for which $x = y$.

You can see that these cells all lie along the $x = y$ diagonal line. The coordinate geometry will be visible again when we calculate $P(Y \ge X)$ below.

```py-cell
{"n": 7, "code": "print(f\"P(Event) = {joint[indicator_equal(x, y)].sum()}\")", "output": "P(Event) = 0.5", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

```py-cell
{"n": 8, "code": "def indicator_y_at_least_x(i, j):\n    return j >= i\n\nevent = indicator_y_at_least_x(x, y)\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.75\narray([['0.0', '0.125', '0.125'],\n       ['0.125', '0.25', ''],\n       ['0.125', '', '']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.1"}
```

The visible cells form the upper triangle corresponding to points whose coordinates $(x, y)$ satisfy the the inequality $y \ge x$. The chance of the event is $P(Y \ge X) = 0.75$.

> [!quiz] Quick Check
> Without using Python, find $P(X+Y \ge 2)$.
>
> > [!answer]- Answer
> > $0.625$

### The General Calculation
As we have seen in these examples, saying that random variables $X$ and $Y$ satisfy a specified condition is the same as saying that the random point $(X, Y)$ falls in a particular region of the plane. In general, an *event determined by $X$ and $Y$* has the form "the point $(X, Y)$ is in a specified region $B$ of the plane".

In the case of the event $\{ X = Y \}$ the region $B$ is the diagonal formed by points whose coordinates satisfy $x = y$.

In the case of the event $\{ Y \ge X \}$ the region $B$ is the upper triangle formed by the points whose coordinates satisfy $y \ge x$.

The probability of the event is $P((X,Y) \in B)$, which is obtained in two steps:

- Identify all pairs of possible values $(x, y)$ such that $(x, y) \in B$.
- Add the probabilities $P(X = x, Y = y)$ of all those pairs.

Expressed more compactly,

$$
P((X, Y) \in B) ~ = ~ \mathop{\sum \sum}_{(x,y) \in B} P(X = x, Y = y)
$$

*Source: Adhikari & Pitman, Data 140 Textbook, §4.1 Joint Distributions, rev 251e102.*

## 4.2 Examples

This section is a workout in finding probabilities of events determined by two jointly distributed random variables. We will apply the computational methods of the previous section and also the mathematical framework for finding probabilities that was developed there.

In some of the examples you may find yourself wondering why we are bothering to write out math notation for numerical answers that we have already obtained using Python. It is because the Python visualizations help us understand the math. That understanding then helps us answer questions in generality, not just in particular numerical settings, as you will see in the final example.

### Fair and Loaded Dice
I have two dice, one of which is fair. The other die is shaped so that it is biased towards larger numbers of spots. The distribution of the number of spots on one roll of this biased shape is given by

|value| 1 | 2 | 3 | 4 | 5 | 6 |
|----:|:---:|:---:|:---:|:---:|:---:|:---:|
|**probability**|  1/16  | 1/16  | 3/16  | 3/16  | 4/16  |  4/16 |

Suppose I roll each die once.

### Equality

**Question:** What is the chance that I get the same number on both dice?

> [!answer]- Answer
> **Answer 1, by symmetry:** No matter what number appears on the biased shape, the chance that the fair die shows that number is 1/6. So the answer is 1/6.
>
> Not convinced? Then let's calculate.
>
> **Answer 2:** Let $F$ be the number on the fair die and let $S$ be the number on the biased shape. It is reasonable to assume that the outcome of one die doesn't affect chances for the other. So for every $i$ and $j$ such that $1 \le i, j \le 6$, we have
>
> $$
> P(F = i, S = j) ~ = ~ P(F = i)P(S = j) ~ = ~ \frac{1}{6}P(S = j)
> $$
>
> We want $P(F = S)$. For this we have to add up the probabilities of the $(i, j)$ pairs that satisfy $i = j$. Those are just the pairs $(i, i)$ for $1 \le i \le 6$.
>
> $$
> P(F = S) ~ = ~ \sum_{i=1}^6 P(F = i, S = i) ~ = ~ \sum_{i=1}^6 \frac{1}{6}P(S = i) ~ = ~ \frac{1}{6} \sum_{i=1}^6 P(S = i) ~ = ~ \frac{1}{6} \cdot 1 ~ = ~ \frac{1}{6}
> $$

### Difference

**Question:** What is the chance that the number on the biased shape exceeds the number on the fair die by more than 2?

**Answer:** We can visualize the event $\{ S > F + 2 \}$ using the methods of the previous section.

We know that the joint distribution of $F$ and $S$ is given by

$$
P(F = i, S = j) ~ = ~
\begin{cases}
\frac{1}{6} \cdot \frac{1}{16}, ~~~ 1 \le i \le 6, ~ j = 1, 2 \\
\frac{1}{6} \cdot \frac{3}{16}, ~~~ 1 \le i \le 6, ~ j = 3, 4 \\
\frac{1}{6} \cdot \frac{4}{16}, ~~~ 1 \le i \le 6, ~ j = 5, 6
\end{cases}
$$

We can display this in a joint distribution table.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\n\nspots = np.arange(1, 7)\nfair = np.full(6, 1/6)\nbiased = np.array([1, 1, 3, 3, 4, 4])/16\nf, s = np.meshgrid(spots, spots[::-1])\njoint = biased[s-1] * fair[f-1]\nprint(\"Rows: S = 6, …, 1; columns: F = 1, …, 6\")\njoint", "output": "Rows: S = 6, …, 1; columns: F = 1, …, 6\narray([[0.0416667, 0.0416667, 0.0416667, 0.0416667, 0.0416667, 0.0416667],\n       [0.0416667, 0.0416667, 0.0416667, 0.0416667, 0.0416667, 0.0416667],\n       [0.03125  , 0.03125  , 0.03125  , 0.03125  , 0.03125  , 0.03125  ],\n       [0.03125  , 0.03125  , 0.03125  , 0.03125  , 0.03125  , 0.03125  ],\n       [0.0104167, 0.0104167, 0.0104167, 0.0104167, 0.0104167, 0.0104167],\n       [0.0104167, 0.0104167, 0.0104167, 0.0104167, 0.0104167, 0.0104167]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.2"}
```

Define the indicator function of the event $\{S > F + 2 \}$.

```py-cell
{"n": 2, "code": "event = s > f + 2\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.23958333333333331\narray([['0.041666666666666664', '0.041666666666666664',\n        '0.041666666666666664', '', '', ''],\n       ['0.041666666666666664', '0.041666666666666664', '', '', '', ''],\n       ['0.03125', '', '', '', '', ''],\n       ['', '', '', '', '', ''],\n       ['', '', '', '', '', ''],\n       ['', '', '', '', '', '']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.2"}
```

The answer $P(S > F + 2) \approx 0.24$ has been obtained by adding the chances of all the cells $(i, j)$ for which $j > i+2$ or equivalently $i < j-2$. Since $j$ can be at most 6, this implies $1 \le i \le 3$, as is visible in the display.

Expressed in math notation, the calculation is

$$
P(S > F + 2) ~ = ~ \mathop{\sum \sum}_{j > i+2} P(F = i, S= j)
~ = ~ \sum_{i=1}^3\sum_{j=i+3}^6 P(F = i, S= j)
$$

For each fixed value of $i$, the inner sum is the sum of the terms visible in the column labeled $F = i$. The outer sum adds up the three column sums.

### Absolute Difference

**Question:** What is the chance that the numbers on the two dice differ by no more than 1?

**Answer:** The goal is to find $P(\vert F - S \vert \le 1)$. We defined `two_dice`, the joint distribution of $F$ and $S$, in the previous problem. So now our work is simple.

```py-cell
{"n": 3, "code": "event = abs(f - s) <= 1\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.44791666666666663\narray([['', '', '', '', '0.041666666666666664', '0.041666666666666664'],\n       ['', '', '', '0.041666666666666664', '0.041666666666666664',\n        '0.041666666666666664'],\n       ['', '', '0.03125', '0.03125', '0.03125', ''],\n       ['', '0.03125', '0.03125', '0.03125', '', ''],\n       ['0.010416666666666666', '0.010416666666666666',\n        '0.010416666666666666', '', '', ''],\n       ['0.010416666666666666', '0.010416666666666666', '', '', '', '']],\n      dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.2"}
```

The calculation shows that $P(\vert F - S \vert \le 1) \approx 0.448$.

The event is a diagonal band of cells, bounded by the lines $j = i-1$ and $j = i+1$. That is because the condition $\vert i - j \vert \le 1$ is the same as $i-1 \le j \le i+1$.

Notice the edge cases $i=1$ and $i=6$. When $i=1$, the condition $\vert i - j \vert \le 1$ is only satisfied by $j=1$ and $j=2$, because $j = -1$ is not a possible outcome of the dice. Nor is $j = 7$ when $i = 6$. So there are two terms to add in each of the columns labeled $F=1$ and $F=6$, and three in each of the other columns.

Check carefully that you agree that in math notation the calculation is

$$
P(\vert F - S \vert \le 1) ~ = ~ \sum_{j=1}^2 P(F = 1, S = j) ~ + ~ \sum_{i=2}^5\sum_{j=i-1}^{i+1} P(F = i, S = j) ~ + ~ \sum_{j=5}^6 P(F = 6, S = j)
$$

### Sum

**Question:** What is the chance that the sum of the numbers on the two dice is 7?

**Answer:** This time we'll write out the math first.

The event $\{ F + S = 7 \}$ consists of all possible pairs $(i, j)$ such that $i + j = 7$. For each fixed $i$, there is exactly one $j$ that satisfies $i+j = 7$, and that's $j = 7-i$. So

$$
P(F+S = 7) ~ = ~ \sum_{i=1}^6 P(F = i, S = 7-i) ~ = ~ \sum_{i=1}^6 \frac{1}{6}P(S = 7-i)
~ = ~ \frac{1}{6} \sum_{i=1}^6 P(S = 7-i) ~ = ~ \frac{1}{6}
$$

because $\sum_{i=1}^6 P(S = 7-i) = P(S=6) + P(S=5) + \cdots + P(S=1) = 1$.

Notice that the argument doesn't depend on the nature of the bias in $S$. The chance that the sum of the numbers on two dice equals 7 is 1/6 as long as one of the dice is fair.

We can check the answer by computation.

```py-cell
{"n": 4, "code": "event = f + s == 7\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.16666666666666663\narray([['0.041666666666666664', '', '', '', '', ''],\n       ['', '0.041666666666666664', '', '', '', ''],\n       ['', '', '0.03125', '', '', ''],\n       ['', '', '', '0.03125', '', ''],\n       ['', '', '', '', '0.010416666666666666', ''],\n       ['', '', '', '', '', '0.010416666666666666']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.2"}
```

**Question:** Now suppose I have two $n$-sided dice, at least one of which is fair. I roll each of them once. What is the chance that the sum of the two numbers is $n+1$?

**Answer:** We can't use our computational methods for this one because the model isn't numerical. But we know how to solve the problem mathematically.

Let $F_n$ be the number on a fair die and $D_n$ the number on the other die.

$$
\begin{align*}
P(F_n + D_n = n+1) ~ &= ~ \sum_{i=1}^n P(F_n = i, D_n = n+1-i) \\
&= ~ \sum_{i=1}^n \frac{1}{n}P(D_n = n+1-i) \\
&= ~ \frac{1}{n} \sum_{i=1}^n P(D_n = n+1-i) \\
&= ~ \frac{1}{n}
\end{align*}
$$

*Source: Adhikari & Pitman, Data 140 Textbook, §4.2 Examples, rev 251e102.*

## 4.3 Marginal Distributions

What does the joint distribution of $X$ and $Y$ tell us about the distribution of $X$ alone?

Everything, of course. Let's see how.

[🎥 Marginal Distribution](https://www.youtube.com/watch?v=E-m1o0bxFzo)

Here is the joint distribution table of two random variables $X$ and $Y$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nx, y = np.meshgrid(np.arange(3), np.arange(5, -1, -1))\njoint = stats.binom.pmf(x, 2, 0.5) * stats.binom.pmf(y-x, 3, 0.5)\n\nprint(\"Rows: Y = 5, …, 0; columns: X = 0, 1, 2\")\njoint", "output": "Rows: Y = 5, …, 0; columns: X = 0, 1, 2\narray([[0.     , 0.     , 0.03125],\n       [0.     , 0.0625 , 0.09375],\n       [0.03125, 0.1875 , 0.09375],\n       [0.09375, 0.1875 , 0.03125],\n       [0.09375, 0.0625 , 0.     ],\n       [0.03125, 0.     , 0.     ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.3"}
```

To find the distribution of $X$ we need the possible values of $X$ and all their probabilities.

At a glance, you can see that the possible values of $X$ are 0, 1, and 2.

Let's look at the event $\{ X = 0 \}$.

```py-cell
{"n": 2, "code": "event = x == 0\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.2500000000000001\narray([['0.0', '', ''],\n       ['0.0', '', ''],\n       ['0.03125', '', ''],\n       ['0.09375000000000007', '', ''],\n       ['0.09375000000000008', '', ''],\n       ['0.031249999999999997', '', '']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.3"}
```

These are the cells in the column labeled `X=0`. The sum of the probabilities in those cells is $P(X = 0) = 0.25$.

### Partitioning $\{X = x \}$ According to $Y$
In every cell of the column labeled `X=0`, the value of $X$ is 0 and the value of $Y$ is some possible value of $Y$. So the column `X=0` partitions the event $\{X = 0\}$ according to the value of $Y$, and displays the probability of each piece of the partition.

In other words, for every $x$ we have
$$
\{X = x \} = \bigcup_{\text{all } y} \{X = x, Y = y\}
$$
and this is a disjoint union. So by the addition rule,

$$
P(X = x) = \sum_{\text{all } y} P(X = x, Y = y)
$$

That is, $P(X = x)$ is the sum of the probabilities in the column `X=x`. Because $P(X = x)$ is the generic term in the distribution of $X$, we have learned that we can derive the distribution of $X$ from the joint distribution of $X$ and $Y$.

> [!quiz] Quick Check
> In the numerical example above, consider the probabilities $P(X=2, Y=y)$ for $0 \le y \le 5$.
>
> (a) How many of those probabilities are positive?
>
> (b) Fill in the blank with an event: The sum of the positive probabilities in Part (a) equals $P( \underline{~~~~~~~~~~~~~~~~~~~} )$.
>
> > [!answer]- Answer
> > (a) 4 $~~~~$ (b) $X=2$

### Marginal Distribution of $X$

 The reason for using the word "marginal" will become clear as soon as we see the output.

```py-cell
{"n": 3, "code": "with_x_marginal = np.vstack([joint, joint.sum(axis=0)])\nwith_x_marginal", "output": "array([[0.     , 0.     , 0.03125],\n       [0.     , 0.0625 , 0.09375],\n       [0.03125, 0.1875 , 0.09375],\n       [0.09375, 0.1875 , 0.03125],\n       [0.09375, 0.0625 , 0.     ],\n       [0.03125, 0.     , 0.     ],\n       [0.25   , 0.5    , 0.25   ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.3"}
```

Now at the bottom of the table you have all the column sums, which constitute the probabilities in the distribution of $X$.

Because the sums appear in the margin of the table, the distribution is called *marginal*. It's a bit silly. But "marginal" is a commonly used term for the probability distribution of $X$ when the distribution has been derived from a joint distribution.

You should recognize that $X$ has the same distribution as the number of heads in two tosses of a coin.

### Both Marginals
What you can do for $X$, you can do as well for $Y$ by looking along the rows.

```py-cell
{"n": 4, "code": "with_y_marginal = np.column_stack([joint, joint.sum(axis=1)])\nwith_y_marginal", "output": "array([[0.     , 0.     , 0.03125, 0.03125],\n       [0.     , 0.0625 , 0.09375, 0.15625],\n       [0.03125, 0.1875 , 0.09375, 0.3125 ],\n       [0.09375, 0.1875 , 0.03125, 0.3125 ],\n       [0.09375, 0.0625 , 0.     , 0.15625],\n       [0.03125, 0.     , 0.     , 0.03125]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.3"}
```

You can also get both marginals at once:

```py-cell
{"n": 5, "code": "with_marginals = np.column_stack([with_x_marginal, with_x_marginal.sum(axis=1)])\nwith_marginals", "output": "array([[0.     , 0.     , 0.03125, 0.03125],\n       [0.     , 0.0625 , 0.09375, 0.15625],\n       [0.03125, 0.1875 , 0.09375, 0.3125 ],\n       [0.09375, 0.1875 , 0.03125, 0.3125 ],\n       [0.09375, 0.0625 , 0.     , 0.15625],\n       [0.03125, 0.     , 0.     , 0.03125],\n       [0.25   , 0.5    , 0.25   , 1.     ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.3"}
```

The bottom right corner cell is the sum of all the probabilities in the table, and also the sum of all the probabilities in each of the margins. Reassuringly, it's 1.

*Source: Adhikari & Pitman, Data 140 Textbook, §4.3 Marginal Distributions, rev 251e102.*

## 4.4 Conditional Distributions

To understand the relation between two variables we must examine the conditional behavior of each of them given the value of the other. Towards this goal, we will start by examining the example of the previous section and then develop the general theory.

[🎥 Conditional Distribution: Example](https://www.youtube.com/watch?v=CnFSQPrm8Js)

In our example, the joint distribution of $X$ and $Y$ is given by `joint_table`. Here we also display the marginal distribution of $X$.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nx, y = np.meshgrid(np.arange(3), np.arange(5, -1, -1))\njoint = stats.binom.pmf(x, 2, 0.5) * stats.binom.pmf(y-x, 3, 0.5)\n\ndef given_rows(joint):\n    normalized = joint / joint.sum(axis=1, keepdims=True)\n    with_marginal = np.vstack([normalized, joint.sum(axis=0)])\n    return np.column_stack([with_marginal, with_marginal.sum(axis=1)])\n\n\ndef given_columns(joint):\n    normalized = joint / joint.sum(axis=0, keepdims=True)\n    with_marginal = np.column_stack([normalized, joint.sum(axis=1)])\n    return np.vstack([with_marginal, with_marginal.sum(axis=0)])\n\nwith_x_marginal = np.vstack([joint, joint.sum(axis=0)])\nwith_x_marginal", "output": "array([[0.     , 0.     , 0.03125],\n       [0.     , 0.0625 , 0.09375],\n       [0.03125, 0.1875 , 0.09375],\n       [0.09375, 0.1875 , 0.03125],\n       [0.09375, 0.0625 , 0.     ],\n       [0.03125, 0.     , 0.     ],\n       [0.25   , 0.5    , 0.25   ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.4"}
```

Now suppose we know that $Y = 3$. Then the outcome space is reduced to just the cells in the row labeled `Y=3`.

```py-cell
{"n": 2, "code": "event = y == 3\nprint(f\"P(Event) = {joint[event].sum()}\")\nselected = np.where(event, joint, \"\")\nnp.set_printoptions(precision=7)\nselected", "output": "P(Event) = 0.31250000000000033\narray([['', '', ''],\n       ['', '', ''],\n       ['0.03125', '0.18750000000000022', '0.09375000000000008'],\n       ['', '', ''],\n       ['', '', ''],\n       ['', '', '']], dtype='<U32')", "figure": null, "page": "d140-ch04-relations-between-variables/4.4"}
```

Of course, the probabilities along this row don't sum to 1. Their sum is $P(Y = 3) = 0.3125$.

By the division rule, for each $x = 0, 1, 2$ we have

$$
P(X = x \mid Y = 3) ~ = ~ \frac{P(X = x, Y = 3)}{P(Y = 3)}
$$

By *normalizing* all the probabilities in the row by their sum, we get the *conditional distribution of $X$ given $Y=3$*.

$$
\begin{align*}
P(X = 0 \mid Y = 3) ~ &= ~ \frac{0.03125}{0.3125} = 0.1 \\ \\
P(X = 1 \mid Y = 3) ~ &= ~ \frac{0.1875}{0.3125} = 0.6 \\ \\
P(X = 2 \mid Y = 3) ~ &= ~ \frac{0.09375}{0.3125} = 0.3
\end{align*}
$$

Compare this conditional distribution to the unconditional distribution of $X$:

$$
P(X = 0) ~ = ~ 0.25, ~~~~~ P(X = 1) ~ = ~ 0.5, ~~~~~ P(X = 2) ~ = ~ 0.25
$$

The two distributions are different. Given $Y = 3$, the chance that $X$ is large is higher than it is if we don't have that condition.

This shows that $X$ and $Y$ are *dependent*. We will define dependence and independence formally in the next section.

> [!quiz] Quick Check
> Find the following (without using Python) based on the joint distribution in the example above.
>
> (a) $P(X=0 \mid Y=1)$
>
> (b) the conditional distribution of $X$ given $Y=1$
>
> (c) the conditional distribution of $X$ given $Y=5$
>
> > [!answer]- Answer
> > (a) $0.6$
> >
> > (b) $0$ with chance 0.6, $1$ with chance 0.4
> >
> > (c) $2$ with chance 1

### Conditional Distribution of $X$ given $Y = y$

```py-cell
{"n": 3, "code": "conditional = given_rows(joint)\nconditional", "output": "array([[0.  , 0.  , 1.  , 1.  ],\n       [0.  , 0.4 , 0.6 , 1.  ],\n       [0.1 , 0.6 , 0.3 , 1.  ],\n       [0.3 , 0.6 , 0.1 , 1.  ],\n       [0.6 , 0.4 , 0.  , 1.  ],\n       [1.  , 0.  , 0.  , 1.  ],\n       [0.25, 0.5 , 0.25, 1.  ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.4"}
```

To understand this table, start with the row labeled `Y=3`. The entries are the probabilities in the conditional distribution of $X$ given $Y=3$.

In the row labeled `Y=1`, the entries are the probabilities in the conditional distribution of $X$ given $Y=1$. Notice that if $Y=1$ then $X$ can't be 2. You can go back and confirm that in the joint distribution table, $P(X = 2, Y = 1) = 0$.

All the other rows can be understood in the same way. In row $y$, the given condition is $Y=y$, and the entries are the probabilities in the conditional distribution of $X$ given $Y=y$.

It is easy to see why each row in the table of conditional distributions sums to 1. The value in each cell in the row is obtained from the joint distribution table by taking the corresponding cell in that table and dividing its entry by the sum of the entries in the row.

### The Theory
We can now generalize the calculations we did in the example above.

[🎥 Conditional Distribution: Notation and Calculation](https://www.youtube.com/watch?v=8Ihsh1B0Eg4)

Let $X$ and $Y$ be two random variables defined on the same space. If $x$ is a possible value of $X$, and $y$ and possible value of $Y$, then

$$
P(X = x \mid Y = y) = \frac{P(X = x, Y = y)}{P(Y = y)}
$$

The conditional probability $P(X = x \mid Y = y)$ is displayed in the $(x, y)$ cell of the table of conditional distributions above.

For a fixed value $y^*$ of $Y$, the *conditional distribution* of $X$ given $Y = y^*$ is the collection of probabilities

$$
P(X = x \mid Y = y^*) = \frac{P(X = x, Y = y^*)}{P(Y = y^*)}
$$

where $x$ ranges over all the values of $X$. Keep in mind that $x$ represents the values of the variable here. The value $y^*$ is the particular value of $Y$ that was observed, so it is a constant.

### The Probabilities in a Conditional Distribution Sum to 1
In a distribution, the probabilities have to sum to 1. To see that this is true for the conditional distribution defined above, start by using the fundamental rule.

Find $P(Y = y^*)$ by partitioning the event $\{ Y = y^* \}$ according to the values of $X$:

$$
P(Y = y^*) = \sum_{\text{all }x} P(X = x, Y = y^*)
$$

Now sum the probabilities in the conditional distribution of $X$ given $Y = y^*$:

$$
\begin{align*}
\sum_{\text{all }x} P(X = x \mid Y = y^*) ~ &= ~
\sum_{\text{all }x} \frac{P(X = x, Y = y^*)}{P(Y = y^*)} \\ \\
&= ~ \frac{1}{P(Y = y^*)} \sum_{\text{all }x} P(X = x, Y = y^*) \\
&= ~ \frac{1}{P(Y = y^*)} \cdot P(Y = y^*) \\ \\
&= ~ 1
\end{align*}
$$

Thus the conditional distribution is just an ordinary probability distribution: a set of values with probabilities that sum to 1.

*Source: Adhikari & Pitman, Data 140 Textbook, §4.4 Conditional Distributions, rev 251e102.*

## 4.5 Dependence and Independence

Conditional distributions help us formalize our intuitive ideas about whether two random variables are independent of each other. Let $X$ and $Y$ be two random variables, and suppose we are given the value of $X$. Does that change our opinion about $Y$? If the answer is yes, then we will say that $X$ and $Y$ are dependent. If the answer is no regardless of the given value of $X$, then we will say that $X$ and $Y$ are independent.

Let's start with some examples and then move to precise definitions and results.

### Dependence
Here is the joint distribution of two random variables $X$ and $Y$. From this, what can we say about whether $X$ and $Y$ are dependent or independent?

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\n\ndef given_rows(joint):\n    normalized = joint / joint.sum(axis=1, keepdims=True)\n    with_marginal = np.vstack([normalized, joint.sum(axis=0)])\n    return np.column_stack([with_marginal, with_marginal.sum(axis=1)])\n\n\ndef given_columns(joint):\n    normalized = joint / joint.sum(axis=0, keepdims=True)\n    with_marginal = np.column_stack([normalized, joint.sum(axis=1)])\n    return np.vstack([with_marginal, with_marginal.sum(axis=0)])\n\nfrom math import factorial\n\ndef multinomial(x, y):\n    rest = 3-x-y\n    if rest < 0:\n        return 0\n    return factorial(3)/(factorial(x)*factorial(y)*factorial(rest)) * (1/6)**x * (2/6)**y * (1/2)**rest\n\ndist1 = np.array([[multinomial(x, y) for x in range(4)] for y in range(3,-1,-1)])\ndist1", "output": "array([[0.037037 , 0.       , 0.       , 0.       ],\n       [0.1666667, 0.0555556, 0.       , 0.       ],\n       [0.25     , 0.1666667, 0.0277778, 0.       ],\n       [0.125    , 0.125    , 0.0416667, 0.0046296]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

You can see at once that if $X = 3$ then $Y$ can only be 0, whereas if $X = 2$ then $Y$ can be either 0 or 1. Knowing the value of $X$ changes the distribution of $Y$. That's dependence.

Here is an example in which you can't quickly determine dependence or independence by just looking at the possible values.

```py-cell
{"n": 2, "code": "dist2 = np.array([[0.3, 0.1], [0.2, 0.2], [0.1, 0.1]])\ndist2", "output": "array([[0.3, 0.1],\n       [0.2, 0.2],\n       [0.1, 0.1]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

But you can tell by looking at the conditional distributions of $X$ given $Y$. Two of them are the same, but the third is different. Knowing the value of $Y$ affects the chances for $X$.

```py-cell
{"n": 3, "code": "x_given_y = given_rows(dist2)\nx_given_y", "output": "array([[0.75, 0.25, 1.  ],\n       [0.5 , 0.5 , 1.  ],\n       [0.5 , 0.5 , 1.  ],\n       [0.6 , 0.4 , 1.  ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

It follows (and you should try to prove this), that at least some of the conditional distributions of $Y$ given the different values of $X$ will also be different from each other and from the marginal of $Y$.

In this example, all three conditional distributions of $Y$ given the three different values of $X$ are different from each other.

```py-cell
{"n": 4, "code": "y_given_x = given_columns(dist2)\ny_given_x", "output": "array([[0.5      , 0.25     , 0.4      ],\n       [0.3333333, 0.5      , 0.4      ],\n       [0.1666667, 0.25     , 0.2      ],\n       [1.       , 1.       , 1.       ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

### Independence

Here is a joint distribution table in which you can't immediately tell whether there is dependence.

```py-cell
{"n": 5, "code": "dist3 = np.outer(stats.binom.pmf(np.arange(4,-1,-1), 4, 1/6), stats.binom.pmf(np.arange(4), 3, 0.5))\ndist3", "output": "array([[9.6450617e-05, 2.8935185e-04, 2.8935185e-04, 9.6450617e-05],\n       [1.9290123e-03, 5.7870370e-03, 5.7870370e-03, 1.9290123e-03],\n       [1.4467593e-02, 4.3402778e-02, 4.3402778e-02, 1.4467593e-02],\n       [4.8225309e-02, 1.4467593e-01, 1.4467593e-01, 4.8225309e-02],\n       [6.0281636e-02, 1.8084491e-01, 1.8084491e-01, 6.0281636e-02]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

But look what happens when you condition $X$ on $Y$.

```py-cell
{"n": 6, "code": "x_given_y = given_rows(dist3)\nx_given_y", "output": "array([[0.125, 0.375, 0.375, 0.125, 1.   ],\n       [0.125, 0.375, 0.375, 0.125, 1.   ],\n       [0.125, 0.375, 0.375, 0.125, 1.   ],\n       [0.125, 0.375, 0.375, 0.125, 1.   ],\n       [0.125, 0.375, 0.375, 0.125, 1.   ],\n       [0.125, 0.375, 0.375, 0.125, 1.   ]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

All the rows are the same. That is, all the conditional distributions of $X$ given different values of $Y$ are the same, and hence are the same as the marginal of $X$ too.

Given the value of $Y$, the probabilities for $X$ don't change at all. That's independence.

You could have drawn the same conclusion by conditioning $Y$ on $X$:

```py-cell
{"n": 7, "code": "y_given_x = given_columns(dist3)\ny_given_x", "output": "array([[7.7160494e-04, 7.7160494e-04, 7.7160494e-04, 7.7160494e-04,\n        7.7160494e-04],\n       [1.5432099e-02, 1.5432099e-02, 1.5432099e-02, 1.5432099e-02,\n        1.5432099e-02],\n       [1.1574074e-01, 1.1574074e-01, 1.1574074e-01, 1.1574074e-01,\n        1.1574074e-01],\n       [3.8580247e-01, 3.8580247e-01, 3.8580247e-01, 3.8580247e-01,\n        3.8580247e-01],\n       [4.8225309e-01, 4.8225309e-01, 4.8225309e-01, 4.8225309e-01,\n        4.8225309e-01],\n       [1.0000000e+00, 1.0000000e+00, 1.0000000e+00, 1.0000000e+00,\n        1.0000000e+00]])", "figure": null, "page": "d140-ch04-relations-between-variables/4.5"}
```

[🎥 Independence: Formal Definition](https://www.youtube.com/watch?v=zjKrjQJzqQ4)

### Independence of Two Events
The concept of independence seems intuitive, but it is possible to run into trouble by not being careful about its definition. So let's define it formally.

There are two equivalent definitions of the independence of two events. The first encapsulates the main idea of independence, and the second is useful for calculation.

Two events $A$ and $B$ are *independent* if $P(B \mid A) = P(B)$. Equivalently, $A$ and $B$ are independent if $P(AB) = P(A)P(B)$.

### Independence of Two Random Variables
What we have observed in the examples of this section can be turned into a formal definition of independence.

Two random variables $X$ and $Y$ are *independent* if for every value $x$ of $X$ and $y$ of $Y$,

$$
P(Y = y \mid X = x) = P(Y = y)
$$

That is, no matter what the given $x$ is, the conditional distribution of $Y$ given $X=x$ is the same as if we didn't know that $X=x$.

Equivalently (this needs a proof, which consists of a routine application of definitions), for every $y$ the conditional distribution of $X$ given $Y=y$ is the same as if we didn't know that $Y=y$.

An equivalent definition in terms of the independence of events is that for any values of $x$ and $y$, the events $\{ X=x\}$ and $\{Y=y\}$ are independent.

That is, $X$ and $Y$ are independent if for any values $x$ of $X$ and $y$ of $Y$,

$$
P(X = x, Y = y) ~ = ~ P(X=x)P(Y=y)
$$

Independence simplifies the conditional probabilities in the multiplication rule.

It is a fact that if $X$ and $Y$ are independent random variables, then any event determined by $X$ is independent of any event determined by $Y$. For example, if $X$ and $Y$ are independent and $x$ is a number, then $\{X=x\}$ is independent of $\{Y>x\}$. Also, any function of $X$ is independent of any function of $Y$.

You can prove these facts by partitioning and then using the definition of independence. The proofs are routine but somewhat labor intensive. You are welcome to just accept the facts if you don't want to prove them.

### Mutual Independence
Events $A_1, A_2, \ldots A_n$ are *mutually independent* (or *independent* for short) if given that any subset of the events has occurred, the conditional chances of all other subsets remain unchanged.

That's quite a mouthful. In practical terms it means that it doesn't matter which of the events you know have happened; chances involving the remaining events are unchanged.

In terms of random variables, $X_1, X_2, \ldots , X_n$ are independent if given the values of any subset, chances of events determined by the remaining variables are unchanged.

In practice, this just formalizes statements such as "results of different tosses of a coin are independent" or "draws made at random with replacement are independent".

Try not to become inhibited by the formalism. Notice how the theory not only supports intuition but also develops it. You can expect your probabilistic intuition to be much sharper at the end of this course than it is now!

### IID Random Variables
If random variables are mutually independent and identically distributed, they are called "i.i.d." That's one of the most famous acronyms in probability theory. You can think of i.i.d. random variables as draws with replacement from a population, or as the results of independent replications of the same experiment.

Calculations involving i.i.d. random variables are often straightforward. For example, suppose the distribution of $X$ is given by

$$
P(X = i) = p_i, ~~~ i = 1, 2, \ldots, n
$$

where $\sum_{i=1}^n p_i = 1$. Now let $X$ and $Y$ be i.i.d. What is $P(X = Y)$? We'll answer this question by using the fundamental method, now in random variable notation.

$$
\begin{align*}
P(X = Y) ~ &= ~ \sum_{i=1}^n P(X = i, Y = i) ~~~ \text{(partitioning)} \\
&= ~ \sum_{i=1}^n P(X = i)P(Y = i) ~~~ \text{(independence)} \\
&= ~ \sum_{i=1}^n p_i \cdot p_i ~~~ \text{(identical distributions)} \\
&= ~ \sum_{i=1}^n p_i^2
\end{align*}
$$

The last expression is easy to calculate if you know the numerical values of all the $p_i$.

> [!quiz] Quick Check
> Let $V$ have distribution $P(V = i) = p_i$ for $2 \le i \le 6$, where $\sum_{i=2}^6 p_i = 1$.
>
> If $V$ and $W$ are i.i.d., find $P(V = 2W)$.
>
> > [!answer]- Answer
> > $p_4p_2 + p_6p_3$

*Source: Adhikari & Pitman, Data 140 Textbook, §4.5 Dependence and Independence, rev 251e102.*

## 4.6 Exercises

> [!quiz] Exercise 1
> In a box of numbered tickets, 20% of the tickets are numbered 0, 30% are numbered 1, and 50% are numbered 2. Two tickets are drawn from the box at random with replacement. Let $M$ be the maximum and $S$ the sum of the two numbers drawn.
>
> (a) Find the joint distribution of $M$ and $S$.
>
> (b) Find $P(S > 1, M \ge 1)$.
>
> (c) Find the marginal distribution of $S$.
>
> (d) Find the conditional distribution of $S$ given $M=1$.

> [!quiz] Exercise 2
> A box contains four tickets labeled $1, 2, 3$, and $4$. Suppose you draw tickets one by one at random with replacement.
>
> - Let $X$ be the number of draws until the first time you draw a ticket that you have drawn before.
> - Let $Y$ be the number of draws until the second time you draw a ticket that you have drawn before.
>
> For example, if first few draws are $2, 3, 1, 3, 4, 1$ then $X = 4$ and $Y=6$.
>
> (a) What are the possible values $(x, y)$ of the random pair $(X, Y)$?
>
> (b) Find the joint distribution of $X$ and $Y$.

> [!quiz] Exercise 3
> A population consists of 10 children, 15 women, and 20 men. I sample 5 people at random without replacement. In the sample, let $K$ be the number of children, $W$ the number of women, and $M$ the number of men.
>
> (a) Find the distribution of $W$.
>
> (b) Find the joint distribution of $K$ and $W$.
>
> (c) Find the conditional distribution of $W$ given that $K=2$.

> [!quiz] Exercise 4
> Let $U_1$ and $U_2$ be independent, each uniformly distributed on $1,2,…,n$. Let $S=U_1+U_2$.
>
> (a) Find $P(U_1 = U_2)$.
>
> (b) Use Part (a) and symmetry to find $P(U_1 < U_2)$ and $P(U_1 > U_2)$.
>
> (c) Find the distribution of $S$.

> [!quiz] Exercise 5
> Independent random variables $R$ and $S$ have possible values $0, 1, 2, \ldots, N$ for an integer $N > 3$. For $0 \le k \le N$ let $r_k = P(R = k)$ and let $s_k = P(S = k)$.
>
> Write expressions for the following probabilities in terms of $r_0, r_1, \ldots, r_N$ and $s_1, s_2, \ldots, s_N$.
>
> (a) $P(S = R+3)$
>
> (b) $P(S > R+3)$
>
> (c) $P(\max(R, S) \le n)$ for $0 \le n \le N$
>
> (d) $P(\min(R, S) \le n)$ for $0 \le n \le N$

*Source: Adhikari & Pitman, Data 140 Textbook, §4.6 Exercises, rev 251e102.*
