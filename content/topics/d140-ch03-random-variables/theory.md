# Chapter 3: Random Variables

## Random Variables

Much of data science involves numerical variables whose observed values depend on chance. The predicted value of one variable given the values of others, the number of different classes of individuals observed in a random sample, and the median of a bootstrapped sample are just a few examples. You saw many more in Data 8, where they were often called statistics.

In probability theory, a *random variable* is a numerical function defined on an outcome space. That is, the domain of the function is $\Omega$ and its range is the real number line. Random variables are typically denoted by late letters of the alphabet, like $X$ and $Y$.

*Source: Adhikari & Pitman, Data 140 Textbook, Random Variables, rev 251e102.*

## 3.1 Functions on an Outcome Space

Random sampling can be thought of as repeated random trials, and therefore many outcome spaces consist of sequences. An outcome space representing two tosses of a coin is

$$

\Omega = \{ HH, HT, TH, TT \}
$$

If you were tossing 10 times, the outcome space would consist of the $2^{10}$ sequences of 10 elements where each element is H or T. The outcomes are a pain to list by hand, but computers are good at saving us that kind of pain.

### Product Spaces
The *product* of two sets $A$ and $B$ is the set of all pairs $(a, b)$ where $a \in A$ and $b \in B$. This concept is exactly what we need to describe spaces representing multiple trials.

For example, the space representing the outcome of one toss of a coin is $\Omega_1 = \{ H, T \}$. The *product* of $\Omega_1$ with itself is the set of pairs $(H, H)$, $(H, T)$, $(T, H)$, and $(T, T)$, which you will recognize as the outcomes of two tosses of a coin. The product of this new space and $\Omega_1$ is the space representing three tosses. And so on.

The Python module `itertools` contains a function `product` that constructs product spaces. Let's import it.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\n\nfrom itertools import product", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

To see how `product` works, we will start with the outcomes of one toss of a coin.

```py-cell
{"n": 2, "code": "one_toss = ('H', 'T')", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

To use `product`, we have to specify the base space and the number of repetitions, and then covert the result to a list.

```py-cell
{"n": 3, "code": "two_tosses = list(product(one_toss, repeat=2))\ntwo_tosses", "output": "[('H', 'H'), ('H', 'T'), ('T', 'H'), ('T', 'T')]", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

For three tosses, just change the number of repetitions:

```py-cell
{"n": 4, "code": "three_tosses = list(product(one_toss, repeat=3))\nthree_tosses", "output": "[('H', 'H', 'H'), ('H', 'H', 'T'), ('H', 'T', 'H'), ('H', 'T', 'T'), ('T', 'H', 'H'), ('T', 'H', 'T'), ('T', 'T', 'H'), ('T', 'T', 'T')]", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

### Probability Space
A *probability space* is an outcome space accompanied by the probabilities of all the outcomes. If you assume all eight outcomes of three tosses are equally likely, the probabilities are all 1/8:

```py-cell
{"n": 5, "code": "three_toss_probs = np.full(len(three_tosses), 1 / 8)", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

The corresponding probability space:

```py-cell
{"n": 6, "code": "print(\"omega       P(omega)\")\nfor outcome, p in zip(three_tosses, three_toss_probs):\n    print(outcome, f\"{p:.9f}\")", "output": "omega       P(omega)\n('H', 'H', 'H') 0.125000000\n('H', 'H', 'T') 0.125000000\n('H', 'T', 'H') 0.125000000\n('H', 'T', 'T') 0.125000000\n('T', 'H', 'H') 0.125000000\n('T', 'H', 'T') 0.125000000\n('T', 'T', 'H') 0.125000000\n('T', 'T', 'T') 0.125000000", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

Product spaces get large very quickly. If you roll a die 5 times, there are almost 8,000 possible outcomes:

```py-cell
{"n": 7, "code": "6**5", "output": "7776", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

But we have `product` so we can still list them all! Here is a probability space representing 5 rolls of a die.

```py-cell
{"n": 8, "code": "die = np.arange(1, 7)\nfive_rolls = np.array(list(product(die, repeat=5)))\nfive_rolls_probs = np.full(len(five_rolls), 1 / 6**5)\n\nprint(\"omega       P(omega)\")\nfor outcome, p in zip(five_rolls[:10], five_rolls_probs[:10]):\n    print(outcome, f\"{p:.9f}\")", "output": "omega       P(omega)\n[1 1 1 1 1] 0.000128601\n[1 1 1 1 2] 0.000128601\n[1 1 1 1 3] 0.000128601\n[1 1 1 1 4] 0.000128601\n[1 1 1 1 5] 0.000128601\n[1 1 1 1 6] 0.000128601\n[1 1 1 2 1] 0.000128601\n[1 1 1 2 2] 0.000128601\n[1 1 1 2 3] 0.000128601\n[1 1 1 2 4] 0.000128601", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

[🎥 Random Variables](https://www.youtube.com/watch?v=h8k0M1ubIxk)

### A Function on the Outcome Space
Suppose you roll a die five times and add up the number of spots you see. If that seems artificial, be patient for a moment and you'll soon see why it's interesting.

The sum of the rolls is a numerical function on the outcome space $\Omega$ of five rolls. The sum is thus a *random variable*. Let's call it $S$. Then, formally,

$$
S: \Omega \rightarrow \{ 5, 6, \ldots, 30 \}
$$

The range of $S$ is the integers 5 through 30, because each die shows at least one spot and at most six spots. We can also use the equivalent notation

$$
\Omega \stackrel{S}{\rightarrow} \{ 5, 6, \ldots, 30 \}
$$

From a computational perspective, the elements of $\Omega$ are in the column `omega` of `five_roll_space`. Let's apply this function and create a larger table.

```py-cell
{"n": 9, "code": "totals = five_rolls.sum(axis=1)\n\nprint(\"omega       S(omega)  P(omega)\")\nfor outcome, total, p in zip(five_rolls[:10], totals[:10], five_rolls_probs[:10]):\n    print(outcome, total, f\"{p:.9f}\")", "output": "omega       S(omega)  P(omega)\n[1 1 1 1 1] 5 0.000128601\n[1 1 1 1 2] 6 0.000128601\n[1 1 1 1 3] 7 0.000128601\n[1 1 1 1 4] 8 0.000128601\n[1 1 1 1 5] 9 0.000128601\n[1 1 1 1 6] 10 0.000128601\n[1 1 1 2 1] 6 0.000128601\n[1 1 1 2 2] 7 0.000128601\n[1 1 1 2 3] 8 0.000128601\n[1 1 1 2 4] 9 0.000128601", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

We now have every possible outcome of five rolls of a die, along with its total number of spots. You can see that the first row of the table shows the smallest possible number of spots, corresponding to all the rolls showing 1 spot. The 7776th row shows the largest:

```py-cell
{"n": 10, "code": "print(\"omega       S(omega)  P(omega)\")\nfor outcome, total, p in zip(five_rolls[-1:], totals[-1:], five_rolls_probs[-1:]):\n    print(outcome, total, f\"{p:.9f}\")", "output": "omega       S(omega)  P(omega)\n[6 6 6 6 6] 30 0.000128601", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

All the other values of $S$ are between these two extremes.

> [!quiz] Quick Check
> A standard probability space for three tosses of a coin consists of the outcome space $\Omega = \{ HHH, HHT, HTH, THH, HTT, THT, TTH, TTT \}$ with equally likely outcomes. For each of the following descriptions, say whether or not it results in a random variable defined on $\Omega$.
>
> (i) Count $1$ if the outcome in $HHH$, $0$ otherwise
>
> (ii) Note the index of the final toss on which $H$ appears
>
> > [!answer]- Answer
> > (i) Yes.
> >
> > (ii) No. The description gets stuck at the outcome $TTT$. It doesn't say what to do in this case. Even if you decide to use $\infty$ for this outcome, you don't get a random variable because $\infty$ isn't a real number.

**Functions of Random Variables**

A random variable is a numerical function on $\Omega$. Therefore by composition, a numerical function of a random variable is also a random variable.

For example, $S^2$ is a random variable, calculated as follows:

$$
S^2(\omega) = \big( S(\omega)\big)^2
$$

Thus for example $S^2(\text{[6 6 6 6 6]}) = 30^2 = 900$.

> [!quiz] Quick Check
> Let $X$ and $Y$ be random variables defined on the same probability space.
>
> (a) Is $\max(X, Y)$ a random variable?
>
> (b) Let $Z = 1$ if $X=Y$ and $Z=0$ otherwise. Is $Z$ a random variable?
>
> > [!answer]- Answer
> > (a) Yes (b) Yes

[🎥 Events Determined by S](https://www.youtube.com/watch?v=OJZDPWSKIbw)

### Events Determined by $S$
From the table `five_rolls_sum` it is hard to tell how many rows show a sum of 6, or 10, or any other value. To better understand the properties of $S$, we have to organize the information in `five_rolls_sum`.

For any subset $A$ of the range of $S$, define the event $\{S \in A\}$ as

$$
\{S \in A \} = \{\omega: S(\omega) \in A \}
$$

That is, $\{ S \in A\}$ is the collection of all $\omega$ for which $S(\omega)$ is in $A$. In terms of the table, the set consists of the values of $\omega$ in all the rows in which the sum is in $A$.

Events of the form $\{ S \in A\}$ are said to be *determined by $S$*. If we know the value of $S$, then we know whether or not that value is in $A$. So we can determine whether or not the event $\{ S \in A\}$ has occurred.

Let's try out the definition in a special case. Take $A = \{5, 30\}$. Then $\{S \in A\}$ if and only if either all the rolls show 1 spot or all the rolls show 6 spots. So

$$
\{S \in A\} = \{\text{[1 1 1 1 1], [6 6 6 6 6]}\}
$$

It is natural to ask about the chance the sum is a particular value, say 10. That's not easy to read off the table, but we can access the corresponding rows:

```py-cell
{"n": 11, "code": "keep = totals == 10\nmatching = five_rolls[keep]\nmatching_totals = totals[keep]\nmatching_probs = five_rolls_probs[keep]\n\nprint(\"omega       S(omega)  P(omega)\")\nfor outcome, total, p in zip(matching[:10], matching_totals[:10], matching_probs[:10]):\n    print(outcome, total, f\"{p:.9f}\")", "output": "omega       S(omega)  P(omega)\n[1 1 1 1 6] 10 0.000128601\n[1 1 1 2 5] 10 0.000128601\n[1 1 1 3 4] 10 0.000128601\n[1 1 1 4 3] 10 0.000128601\n[1 1 1 5 2] 10 0.000128601\n[1 1 1 6 1] 10 0.000128601\n[1 1 2 1 5] 10 0.000128601\n[1 1 2 2 4] 10 0.000128601\n[1 1 2 3 3] 10 0.000128601\n[1 1 2 4 2] 10 0.000128601", "figure": null, "page": "d140-ch03-random-variables/3.1"}
```

There are 126 values of $\omega$ for which $S(\omega) = 10$. Since all the $\omega$ are equally likely, the chance that $S$ has the value 10 is 126/7776.

We will usually be informal with notation and write $\{ S = 10 \}$ instead of $\{ S \in \{10\} \}$:

$$
P(S = 10) = \frac{126}{7776} = 1.62\%
$$

> [!quiz] Quick Check
> Consider a probability space representing two rolls of a die. That is the space consists of the 36 equally likely pairs $(i,j)$ where $1 \le i, j \le 6$. Let $X_1$ be the result of the first roll and $X_2$ the result of the second, and let $D = X_1 - X_2$. Here are two events determined by $D$. Write them as subsets of the outcome space and find their probabilities.
>
> (a) $D = 0$
>
> (b) $D > 3$
>
> > [!answer]- Answer
> > (a) $\{ (1,1), (2,2), (3,3), (4,4), (5,5), (6,6) \}$, probability $6/36$
> >
> > (b) $\{ (5,1), (6,1), (6,2) \}$, probability $3/36$

*Source: Adhikari & Pitman, Data 140 Textbook, §3.1 Functions on an Outcome Space, rev 251e102.*

## 3.2 Distributions

Our space is the outcomes of five rolls of a die, and our random variable $S$ is the total number of spots on the five rolls.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses datascience.\nimport numpy as np\nfrom itertools import product\n\ndie = np.arange(1, 7)\nomega = np.array(list(product(die, repeat=5)))   # все 6**5 исходов пяти бросков\nP_omega = np.full(len(omega), 1 / 6**5)            # исходы равновероятны\nS = omega.sum(axis=1)                              # S(omega) — сумма очков\n\nfor w, s_w, p_w in zip(omega[:10], S[:10], P_omega[:10]):\n    print(w, s_w, f\"{p_w:.9f}\")", "output": "[1 1 1 1 1] 5 0.000128601\n[1 1 1 1 2] 6 0.000128601\n[1 1 1 1 3] 7 0.000128601\n[1 1 1 1 4] 8 0.000128601\n[1 1 1 1 5] 9 0.000128601\n[1 1 1 1 6] 10 0.000128601\n[1 1 1 2 1] 6 0.000128601\n[1 1 1 2 2] 7 0.000128601\n[1 1 1 2 3] 8 0.000128601\n[1 1 1 2 4] 9 0.000128601", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

[🎥 Distribution of a Random Variable](https://www.youtube.com/watch?v=7ZznCAYa48Q)

In the last section we found $P(S = 10)$. We could use that same process to find $P(S = s)$ for each possible value of $s$.

```py-cell
{"n": 2, "code": "values, group = np.unique(S, return_inverse=True)  # значения S и номер группы каждого исхода\nprobs = np.bincount(group, weights=P_omega)          # P(S = v): сумма P(omega) в группе\nfor v, p in zip(values[:10], probs[:10]):\n    print(v, f\"{p:.9f}\")", "output": "5 0.000128601\n6 0.000643004\n7 0.001929012\n8 0.004501029\n9 0.009002058\n10 0.016203704\n11 0.026363169\n12 0.039223251\n13 0.054012346\n14 0.069444444", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

This table shows all the possible values of $S$ along with all their probabilities. It is called a *probability distribution table* for $S$.

The contents of the table — all the possible values of the random variable, along with all their probabilities — are called the *probability distribution of $S$*, or just *distribution of $S$* for short. The distribution shows how the total probability of 100% is distributed over all the possible values of $S$.

Let's check this, to make sure that all the $\omega$'s in the outcome space have been accounted for in the column of probabilities.

```py-cell
{"n": 3, "code": "probs.sum()", "output": "0.9999999999999991", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

That's 1 in a computing environment. This is a feature of any probability distribution:

**Probabilities in a distribution are non-negative and sum to 1**.

> [!quiz] Quick Check
> A random variable $Y$ has the distribution given below, for some constant $c$. Find $c$.
>
> |$y$| 1 | 2 | 3 |
> |:---:|:---:|:---:|:---:|
> |$P(Y=y)$|$c$|$3c$|$c$|
>
> > [!answer]- Answer
> > $1/5$

### Probability Histogram


To keep the code easily readable, let's extract the possible values and probabilities separately as arrays:

```py-cell
{"n": 4, "code": "s = values\np_s = probs", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

```py-cell
{"n": 5, "code": "dist_S = np.column_stack([s, p_s])\ndist_S[:10]", "output": "array([[5.00000000e+00, 1.28600823e-04],\n       [6.00000000e+00, 6.43004115e-04],\n       [7.00000000e+00, 1.92901235e-03],\n       [8.00000000e+00, 4.50102881e-03],\n       [9.00000000e+00, 9.00205761e-03],\n       [1.00000000e+01, 1.62037037e-02],\n       [1.10000000e+01, 2.63631687e-02],\n       [1.20000000e+01, 3.92232510e-02],\n       [1.30000000e+01, 5.40123457e-02],\n       [1.40000000e+01, 6.94444444e-02]])", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

The resulting histogram is called the *probability histogram* of $S$.

```py-cell
{"n": 6, "code": "import matplotlib.pyplot as plt\n\nplt.bar(s, p_s, width=1, edgecolor='white')\nplt.xlabel('Value'); plt.ylabel('Probability')\nplt.show()", "output": "<data140-cell>:5: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch03-s02-cell6.png", "page": "d140-ch03-random-variables/3.2"}
```

Many of the random variables you will encounter in the next few chapters will be integer-valued. For displaying the distributions of other random variables, binning decisions are more complicated.

**Notes on the Distribution of $S$**

Here we have the bell shaped curve appearing as the distribution of the sum of five rolls of a die. Notice two differences between this histogram and the bell shaped distributions you saw in Data 8.
- This one displays an exact distribution. It was computed based on *all* the possible outcomes of the experiment. It is not an approximation nor an empirical histogram.
- The statement of the Central Limit Theorem in Data 8 said that the distribution of the sum of a *large* random sample is roughly normal. But here you're seeing a bell shaped distribution for the sum of only five rolls. If you start out with a uniform distribution (which is the distribution of a single roll), then you don't need a large sample before the probability distribution of the sum starts to look normal.

[🎥 Probability Histogram](https://www.youtube.com/watch?v=jOLQGfccbhs)

### Visualizing Probabilities of Events
As you know from Data 8, the interval between the points of inflection of the bell curve contains about 68% of the area of the curve. Though the histogram above isn't exactly a bell curve – it is a discrete histogram with only 26 bars – it's pretty close. If you imagine a smoothe curve over it, the points of inflection appear to be at 14 and 21, roughly.

```py-cell
{"n": 7, "code": "event = (s >= 14) & (s <= 21)\nplt.bar(s, p_s, width=1, edgecolor='white')\nplt.bar(s[event], p_s[event], width=1, edgecolor='white', color='gold')\nplt.show()", "output": "<data140-cell>:4: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch03-s02-cell7.png", "page": "d140-ch03-random-variables/3.2"}
```

The gold area is the equal to $P(14 \le S \le 21)$.

```py-cell
{"n": 8, "code": "event = (s >= 14) & (s <= 21)\nfor v, p in zip(s[event], p_s[event]):\n    print(v, f\"{p:.9f}\")\nprint('P(Event) =', p_s[event].sum())", "output": "14 0.069444444\n15 0.083719136\n16 0.094521605\n17 0.100308642\n18 0.100308642\n19 0.094521605\n20 0.083719136\n21 0.069444444\nP(Event) = 0.6959876543209863", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

The chance is 69.6%, not very far from our estimate of around 68%.

```py-cell
{"n": 9, "code": "print('P(Event) =', p_s[(s >= 14) & (s <= 21)].sum())", "output": "P(Event) = 0.6959876543209863", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

[🎥 Notation and Calculation](https://www.youtube.com/watch?v=QiTc-HKnlFc)

### Math and Code Correspondence
$P(14 \le S \le 21)$ can be found by partitioning the event $\{ 14 \le S \le 21 \}$ as the union of the mutually exclusive events $\{S = s\}$ for $14 \le s \le 21$, and then using the addition rule.

$$
\{14 \le S \le 21\} ~ = ~ \bigcup_{s = 14}^{21} \{S = s \}, ~~~ \text{ so } ~~~
P(14 \le S \le 21) ~ = ~ \sum_{s = 14}^{21} P(S = s)
$$

Note carefully the use of lower case $s$ for the generic possible value, in contrast with upper case $S$ for the random variable. Not doing so leads to endless confusion about what the formulas mean.

This one means:
- First extract the event $\{ S = s\}$ for each value $s$ in the range 14 through 21:

```py-cell
{"n": 10, "code": "event_table = dist_S[(s >= 14) & (s < 22)]\nevent_table", "output": "array([[14.        ,  0.06944444],\n       [15.        ,  0.08371914],\n       [16.        ,  0.0945216 ],\n       [17.        ,  0.10030864],\n       [18.        ,  0.10030864],\n       [19.        ,  0.0945216 ],\n       [20.        ,  0.08371914],\n       [21.        ,  0.06944444]])", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

- Then add the probabilities of all those events:

```py-cell
{"n": 11, "code": "event_table[:, 1].sum()", "output": "0.6959876543209863", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

```py-cell
{"n": 12, "code": "event = (s >= 14) & (s <= 21)\nfor v, p in zip(s[event], p_s[event]):\n    print(v, f\"{p:.9f}\")\nprint('P(Event) =', p_s[event].sum())", "output": "14 0.069444444\n15 0.083719136\n16 0.094521605\n17 0.100308642\n18 0.100308642\n19 0.094521605\n20 0.083719136\n21 0.069444444\nP(Event) = 0.6959876543209863", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

You can use the same basic method in various ways to find the probability of any event determined by $S$. Here are two examples.

**Example 1.**

$$
P(S^2 = 400) = P(S = 20) = 8.37\%
$$

from the table above.

**Example 2.**

$$
P(S \ge 20) = \sum_{s=20}^{30} P(S = s)
$$

```py-cell
{"n": 13, "code": "print('P(Event) =', p_s[s >= 20].sum())", "output": "P(Event) = 0.3051697530864204", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

**Example 3.**
Remember the math fact that for numbers $x$, $a$, and $b > 0$, saying that $\vert x - a \vert \le b$ is the same as saying that $x$ is in the range $a \pm b$.

$$
P(\big\vert S - 10 \big| \le 6) ~ = ~ P(4 \le S \le 16) ~ = ~ \sum_{s=4}^{16} P(S=s)
$$

```py-cell
{"n": 14, "code": "print('P(Event) =', p_s[np.abs(s - 10) <= 6].sum())", "output": "P(Event) = 0.3996913580246917", "figure": null, "page": "d140-ch03-random-variables/3.2"}
```

### Named Distributions
Some distributions are used so often that they have special names. Usually they also have *parameters*, which are constants associated with the distribution.

**Bernoulli $(p)$:** This is the distribution of a Boolean random variable, that is, a random variable that has possible values $0$ and $1$. The parameter $p$ is the chance of $1$, as in the distribution table below.

|value|$0$|$1$|
|:---:|:---:|:---:|
**probability**|$1-p$|$p$|

Examples of random variables that have this distribution:

- The number of heads in one toss of a coin that lands heads with chance $p$
- The *indicator* of an event that has chance $p$, that is, a random variable that has value $1$ if the event occurs and $0$ otherwise.

The distribution is named after [Jacob Bernoulli](https://en.wikipedia.org/wiki/Jacob_Bernoulli), the Swiss mathematician who discovered the constant $e$ and wrote the book [Ars Conjectandi](https://en.wikipedia.org/wiki/Ars_Conjectandi) (The Art of Conjecturing) on combinatorics and probability in which he analyzed "success-failure" or $\text{1/0}$ trials.

**Uniform** on a finite set: This is the distribution that makes all elements of the set of outcomes equally likely.
For example, the number of spots on one roll of a die has the uniform distribution on $\{ 1, 2, 3, 4, 5, 6 \}$.

*Source: Adhikari & Pitman, Data 140 Textbook, §3.2 Distributions, rev 251e102.*

## 3.3 Equality

We know what it means for two numbers to be equal: they are at the same spot on the number line. Equality of random variables, however, can be of more than one kind.

### Equal
Two random variables $X$ and $Y$ defined on the same outcome space are *equal* if their values are the same for every outcome in the space. The notation is $X = Y$ and it means that

$$
X(\omega) = Y(\omega) \text{ for all } \omega \in \Omega
$$

This is the usual definition of the equality of two mathematical functions. Informally, it says that when $X$ has the value $10$ then $Y$ must be $10$ too; when $X$ is $11$, $Y$ must be $11$; and so on.

An example will make this clear. Let $N_H$ be the number of heads in three tosses of a coin, and let $N_T$ be the number of tails in the same three tosses.

Now consider the new random variable $M = 3 - N_T$. The two random variables $N_H$ and $M$ are equal. For every possible outcome of the three tosses, the value of $N_H$ is equal to the value of $M$.

We write this simply as $N_H = M$. Equivalently, $N_H = 3 - N_T$.

[🎥 Two Kinds of Equality](https://www.youtube.com/watch?v=Z-_RSmBktHM)

### Equal in Distribution
$N_H$ and $N_T$, as defined above, are not equal. For example,

$$
N_H(\text{TTT}) = 0 ~~~ \text{but} ~~~ N_T(\text{TTT}) = 3
$$

However, there is a sense in which the number of heads "behaves in the same way" as the number of tails. The two random variables have the same probability distribution.

The outcome space is `three_tosses`:

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\nfrom itertools import product\n\ncoin = ('H', 'T')\nthree_tosses = list(product(coin, repeat=3))\nthree_tosses", "output": "[('H', 'H', 'H'), ('H', 'H', 'T'), ('H', 'T', 'H'), ('H', 'T', 'T'), ('T', 'H', 'H'), ('T', 'H', 'T'), ('T', 'T', 'H'), ('T', 'T', 'T')]", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

There are only eight outcomes, so it is easy to inspect the table and write the distributions of $N_H$ and $N_T$. Both take the values $0, 1, 2, 3$ with probabilities $1/8, 3/8, 3/8, 1/8$ respectively. This distribution is shown in the table below.

```py-cell
{"n": 2, "code": "heads = np.fromiter((outcome.count(\"H\") for outcome in three_tosses), dtype=int)\ndist = np.column_stack((np.arange(4), np.bincount(heads) / len(heads)))\ndist", "output": "array([[0.   , 0.125],\n       [1.   , 0.375],\n       [2.   , 0.375],\n       [3.   , 0.125]])", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

We say that $N_H$ and $N_T$ are *equal in distribution*.

In general, two random variables $X$ and $Y$ are equal in distribution if they have the same probability distribution.

That is, they have the same set of possible values and the same probabilities for all those values.

Equality in distribution is denoted as

$$
X \stackrel{d}{=} Y
$$

### Relation between the Equalities
Equality is stronger than equality in distribution. If two random variables are the same, outcome by outcome, then they must have the same distribution because they are the same function on the outcome space.

That is, for any two random variables $X$ and $Y$,

$$
X = Y \implies X \stackrel{d}{=} Y
$$

But as the example of heads and tails in three tosses shows, the converse need not be true.

> [!quiz] Quick Check
> The random variables below are defined on the probability space consisting of 16 equally likely outcomes of 4 tosses of a coin: $HHHH, HHHT, HHTH$, and so on.
>
> $X$: number of heads in the first two tosses
>
> $Y$: number of heads in the last two tosses
>
> $Z$: number of tails in the last two tosses
>
> For each of the following pairs, fill in the blank with $=$ or $\stackrel{d}{=}$, picking the stronger one if both are applicable. If neither of the symbols applies, explain why not.
>
> (i) $X ~~ \underline{~~~~~~~~~~~~~} ~~ Y$
>
> (ii) $Y ~~ \underline{~~~~~~~~~~~~~} ~~ Z$
>
> (iii) $X ~~ \underline{~~~~~~~~~~~~~} ~~ Z$
>
> (iv) $Y ~~ \underline{~~~~~~~~~~~~~} ~~ 2-Z$
>
> (v) $X ~~ \underline{~~~~~~~~~~~~~} ~~ 2-Z$
>
> > [!answer]- Answer
> > Fill (i), (ii), (iii), and (v) with $\stackrel{d}{=} $ and (iv) with $=$.

### Example: Two Cards Dealt from a Small Deck
A deck contains 10 cards, labeled 1, 2, 2, 3, 3, 3, 4, 4, 4, 4. Two cards are dealt at random without replacement. Let $X_1$ be the label on the first card and $X_2$ be the label on the second card.

**Question 1:** Are $X_1$ and $X_2$ equal?

**Answer 1:** No, because for example the outcome could be $(3,1)$ in which case $X_1 = 3$ and $X_2 = 1$.

**Question 2:** Are $X_1$ and $X_2$ equal in distribution?

**Answer 2:** Let's find the two distributions and compare. Clearly the possible values are 1, 2, 3, and 4 in each case. The distribution of $X_1$ is easy:

$$
P(X_1 = i ) = \frac{i}{10} , ~~ i = 1, 2, 3, 4
$$

When a distribution is defined by a formula like this, you can define a function that does what the formula says:

```py-cell
{"n": 3, "code": "def prob1(i):\n    return i / 10", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

You can create a probability distribution object for $X_1$ using `values` as before but now with the `probability_function` method.

The argument to `probability_function` is the name of the function that takes $i$ as its argument and returns $P(X_1 = i)$.

```py-cell
{"n": 4, "code": "possible_i = np.arange(1, 5)\ndist_X1 = np.column_stack((possible_i, prob1(possible_i)))\ndist_X1", "output": "array([[1. , 0.1],\n       [2. , 0.2],\n       [3. , 0.3],\n       [4. , 0.4]])", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

Convince yourself that the function `prob2` below returns $P(X_2 = i)$ for each $i$. The event has been partitioned according to the value of $X_1$.

```py-cell
{"n": 5, "code": "def prob2(i):\n    return (i / 10) * ((i - 1) / 9) + ((10 - i) / 10) * (i / 9)", "output": "", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

```py-cell
{"n": 6, "code": "dist_X2 = np.column_stack((possible_i, prob2(possible_i)))\ndist_X2", "output": "array([[1. , 0.1],\n       [2. , 0.2],\n       [3. , 0.3],\n       [4. , 0.4]])", "figure": null, "page": "d140-ch03-random-variables/3.3"}
```

The two distributions are the same! Here is yet another example of symmetry in sampling without replacement. The conclusion is

$$
X_1 \stackrel{d}{=} X_2
$$

> [!quiz] Quick Check
> $X_1$ and $X_2$ are the results of the first and second of two draws made at random without replacement from the 10 digits $0, 1, 2, 3, 4, 5, 6, 7, 8, 9$. True or false:
>
> (i) $X_1$ has the uniform distribution on the 10 digits.
>
> (ii) $X_2$ has the uniform distribution on the 10 digits.
>
> > [!answer]- Answer
> > Both are true. For (ii), calculate $P(X_2 = 0)$ as an example to see what's going on.

*Source: Adhikari & Pitman, Data 140 Textbook, §3.3 Equality, rev 251e102.*

## 3.4 Exercises

**Standard deck of cards:** From now on we will assume the following unless otherwise specified.

- Cards being dealt from a deck means that the cards are drawn at random without replacement.
- A *hand* of cards is a subset dealt from the deck. The order in which the cards appear in the hand doesn't matter.
- A standard deck consists of 52 cards.
    - There are 13 cards in each of 4 *suits*: clubs, spades, hearts, and diamonds. Clubs and spades are black. Hearts and diamonds are red.
    - Each suit has 13 different *ranks*: Ace, 2, 3, 4, 5, 6, 7, 8, 9, 10, Jack, Queen, King.

**Important:**
- If you are trying to find the distribution of a random variable, **start with its possible values**, not the probabilities.
- Distributions can be described in a table, or by a formula, or in any other way that provides all the necessary information.

> [!quiz] Exercise 1
> Cards are dealt from a standard deck until the first heart appears. Let $D$ be the number of cards dealt. Find the following probabilities.
>
> (a) $P(D = 5)$
>
> (b) $P(D \le 5)$
>
> (c) $P(D = 3 \mid D \le 5)$

> [!quiz] Exercise 2
> The distribution table for a random variable $X$ is given below.
>
> |$x$ |$-2$|$-1$|$0$|$1$|$2$|
> |:---:|:---:|:---:|:---:|:---:|:---:|
> |$P(X=x)$|$0.1$|$0.2$|$0.4$|$0.2$|$0.1$|
>
> (a) Fill in the blank with $=$ or $\stackrel{d}{=}$, picking the stronger one if both are applicable, and leaving it blank if neither is applicable. Explain your choice.
>
> $X ~~ \underline{~~~~~~~~~~~~~~} ~~ -X$
>
> (b) Draw a distribution table for $\vert X \vert$.
>
> (d) Draw a distribution table for $\min(X, 1)$.

> [!quiz] Exercise 3
> Suppose you roll a die until the first time you see a face that has appeared before. Let $X$ be the number of rolls required.
>
> **a)** What are the possible values of $X$?
>
> **b)** Find the distribution of $X$.
>
> **c)** Find $P(X \ge 4)$ using only multiplication, not addition. [Think about how the rolls have to come out for the event to occur.]

> [!quiz] Exercise 4
> Cards are dealt from a standard deck. Let X be the number of cards dealt till the first time any suit appears more than once. For example, if the sequence of suits is clubs, diamonds, hearts, diamonds then $X=4$. Find the distribution of $X$.

> [!quiz] Exercise 5
> Let $X_1, X_2$ be the results of two draws made at random with replacement from the 10 digits $0, 1, 2, 3, 4, 5, 6, 7, 8, 9$. Define the following random variables.
>
> - $S = X_1 + X_2$
> - $M = \max(X_1, X_2)$
> - $N = \min(X_1, X_2)$
>
> (a) For each of the following pairs, fill in the blank with $=$ or $\stackrel{d}{=}$, picking the stronger one if both are applicable, and leaving it blank if neither is applicable. Explain your choice.
>
> (i) $X_1 ~~ \underline{~~~~~~~~~~~~~~} ~~ X_2$
>
> (ii) $S ~~ \underline{~~~~~~~~~~~~~~} ~~ M+N$
>
> (b) Find $P(N > 3)$.
>
> (c) Find $P(S \le 16)$.

> [!quiz] Exercise 6
> A population of 50 voters contains 30 from Party A and 20 from the rival Party B. Suppose you take a simple random sample of 10 voters. That's a sample drawn at random without replacement from the population, making all possible samples of size 10 equally likely.
>
> (a) How many possible samples are there?
>
> (b) Pick one of the options (i) and (ii) and explain your choice.
>
> The number of samples that contain 6 Party A voters is
>
> $~~~~~$ (i) $\binom{30}{6}$ $~~~~~~~~~~$ (ii) $\binom{30}{6}\binom{20}{4}$
>
> (c) Let $N_A$ be the number of Party A voters in the sample. Find the distribution of $N_A$.

> [!quiz] Exercise 7
> A deck of five cards contains two aces and three queens. The five cards are shuffled and dealt one by one. This exercise is about the number of cards dealt till the aces appear. For example, if the order of the cards dealt was QAQQA, then the number of cards dealt until the first ace is $2$, and until the second ace is $5$.
>
> (a) Draw a table that displays the distribution of the number of cards dealt until the first ace.
>
> (b) Draw a table that displays the distribution of the number of cards dealt until the second ace.
>
> (c) Explain why the probabilities in the second table are just those in the first in a different order. [Hint: think about dealing off the bottom of the deck!]

*Source: Adhikari & Pitman, Data 140 Textbook, §3.4 Exercises, rev 251e102.*
