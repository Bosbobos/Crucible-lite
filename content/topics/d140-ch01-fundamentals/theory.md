# Chapter 1: Fundamentals

## Fundamentals

Exactly what probabilities are has been the subject of contentious debate. Some people think that probabilities are long-run frequencies that only apply to events that can happen over and over again under identical conditions. Others think that probabilities quantify an individual's subjective degree of uncertainty about events of any kind and can vary across individuals. Still others don't fall rigidly into either of those groups.

Arguments about the meaning of probability led the great probabilist [Jimmie Savage](https://en.wikipedia.org/wiki/Leonard_Jimmie_Savage) (1917-1971) to observe that "[A]s to what probability is ... there has seldom been such complete disagreement and breakdown of communication since the Tower of Babel."

These days, the divide between frequentists and subjectivists is not as wide as it once was. In this course you are welcome to make your own decision about what you think probabilities mean.

Regardless of the philosophical debate, the fundamental ways in which probabilities combine are best understood by thinking about proportions. That's what we will explore in the first two chapters. Let's start by introducing some of the standard terminology of probability theory.

*Source: Adhikari & Pitman, Data 140 Textbook, Fundamentals, rev 251e102.*

## 1.1 Outcome Space and Events

Any experiment involving randomness results in one of a number of possible outcomes. The outcome space is the collection of all such outcomes.

Formally, an **outcome space** is just a set, usually denoted by $\Omega$. That's the upper case Greek letter Omega.

We will assume for now that $\Omega$ is finite. In a sense this is not restrictive, as even the largest data sets are finite and the most powerful computers perform finitely many operations per task. However, we will soon see that allowing infinitely many possible outcomes not only results in a rich and elegant theory but also gives us deeper insights into problems involving finite outcome spaces. So the assumption that $\Omega$ is finite will be lifted in later chapters, once we have acquired some fluency with working in the finite case.

An **outcome** $\omega$ is an element of the outcome space $\Omega$. Though $\omega$ looks like the letter w, it's the lower case Greek omega and is usually more rounded in appearance than w.

An **event** is a subset of $\Omega$. The empty set $\phi$ and the entire space $\Omega$ are allowed as subsets. By convention, early letters of the alphabet like $A$ and $B$ are commonly used as notation for events. Also by convention, we will denote sets by enclosing their elements in braces $\{ \}$.

### Example: Permutations
Suppose you are shuffling three cards labeled $a$, $b$, and $c$. Then the space of all possible outcomes is

$$
\Omega ~=~ \{ abc, ~acb, ~bac, ~bca, ~cab, ~cba \}
$$

The event $\{abc, ~ acb \}$  can be described as "$a$ appears first". Such verbal descriptions of events are made formal by defining the events as subsets. This is the first step in developing a theory that is precise and consistent while also capable of being expressed in language that is natural for applications.

Event | Verbal Description                               | Subset      |
:----:|:-------------------------------------------------|:-------------
$A$   | $a$ appears first                                |$\{abc, acb\}$
$B$   | $b$ and $c$ are not next to each other           |$\{bac, cab\}$
$C$   | the letters are in alphabetical order            | $\{abc\}$
$D$   | $a$ appears first, $b$ next, but $c$ isn't third | $\phi$
$E$   | $c$ is either first, second, or third            | $\Omega$
$F$   | the letters form a word that means "taxi" | $\{ cab \}$

**A note about "types":** The outcome $\omega = cab$ is different from the event $F = \{ cab \}$. The outcome is an element of the outcome space, and the event is a subset of the outcome space. This subset happens to consist of just one outcome, but it's still a subset, not an element. You can think of this as analogous to different types in Python: `'cab'` is a string whereas `['cab']` is a list.

The table contains six events and you can come up with many more. For each one, see if you can give an interesting verbal description.

> [!quiz] Quick Check
> A natural outcome space for three tosses of a coin is $\Omega = \{ HHH, HHT, HTH, HTT, THH, THT, TTH, TTT \}$.
>
> **a)** What is the event that corresponds to the description "no two consecutive tosses land the same way"?
>
> **b)** Give a verbal description of the event $\{ HTT, THT, TTH, TTT \}$.
>
> > [!answer]- Answer
> > (a) $\{ HTH, THT \}$
> >
> > (b) One way to describe it is "at most one head"

When you shuffle cards for a game, the goal is to make the order of the cards "random". Preferably, you'd like any permutation to be just as likely as any other. So let's start working with equally likely outcomes.

*Source: Adhikari & Pitman, Data 140 Textbook, §1.1 Outcome Space and Events, rev 251e102.*

## 1.2 Equally Likely Outcomes

"If a coin is tossed, what is the chance that it lands heads?" Ask this question and the most common answer that you will get is $1/2$. If you press for a reason, don't be surprised to hear, "Because the coin has two faces." A coin does indeed have two faces, but notice an assumption hidden inside the "reasoning" you have been given: that each of the two faces has the same chance as the other.

The assumption of equally likely outcomes is a simple and ancient model of randomness. It defines probabilities as proportions. The assumption that $\Omega$ is finite makes proportions easy to identify as fractions of the total number of outcomes.

For some $n > 1$, let $\Omega$ consist of $n$ outcomes. Let $A \subseteq \Omega$ be an event. Define $\#(A)$ to be the number of outcomes in the subset $A$. Thus $\#(\Omega ) = n$, $\#(\phi ) = 0$, and $0 < \#(A) < n$ for any other event $A$.

For an event $A$, let $P(A)$ denote **the probability that $A$ occurs**, or **the chance that $A$ occurs**. We will use the words "probability" and "chance" synonymously, and we will often use "happens" instead of the more formal "occurs".

### Probabilities on a Space of Equally Likely Outcomes
If all $n$ outcomes in $\Omega$ are assumed to be equally likely, then the probability that the event $A$ occurs is defined by

$$
P(A) ~=~ \frac{\#(A)}{\#(\Omega )} ~=~ \frac{\#(A)}{n}
~=~ \text{proportion of outcomes in } A
$$

This idea that probabilities are proportions lies at the heart of many calculations. As you will see later, rules for combining proportions become rules for combining probabilities, whether or not all outcomes are equally likely. But for now we will work in settings where it is natural to assume that outcomes are equally likely.

### Example 1: Random Permutations
Let $\Omega$ be the space of all permutations of the letters $a$, $b$, and $c$. Then $\Omega$ contains $n=6$ outcomes:

$$
\Omega ~=~ \{ abc, ~acb, ~bac, ~bca, ~cab, ~cba \}
$$

If we assume that all six permutations are equally likely, we have what are called *random permutations* of the three letters. Under this assumption, we can augment our table of events with a column of chances.

Event | Verbal Description                               | Subset | Probability
:----:|:-------------------------------------------------|:-------------|:------:|
$A$   | $a$ appears first                                |$\{abc, ~acb\}$ | $\frac{2}{6} = \frac{1}{3}$
$B$   | $b$ and $c$ are not next to each other           |$\{bac, ~cab\}$ | $\frac{1}{3}$
$C$   | the letters are in alphabetical order            | $\{abc\}$ | $\frac{1}{6}$
$D$   | $a$ appears first, $b$ next, but $c$ isn't third | $\phi$ | $0$
$E$   | $c$ is either first, second, or third            | $\Omega$ | $1$
$F$   | the letters form a word that means "taxi" | $\{ cab \}$ | $\frac{1}{6}$

Notice that

$$
P(a \text{ appears last}) = \frac{\#\{ bca, ~cba \}}{6} ~=~ \frac{1}{3}
~=~ \frac{\#\{ bac, ~cab \}}{6} ~=~ P(a \text{ appears second})
$$

Thus the assumption that all the permutations are equally likely makes all three positions of $a$ equally likely as well. The same is true of the positions of $b$ and $c$, as you should check.

> [!quiz] Quick Check
> Suppose you toss a coin three times. Assuming that all the outcomes in the space $\{ HHH, HHT, HTH, HTT, THH, THT, TTH, TTT \}$ are equally likely, find the chance that one of the tosses lands differently from the other two.
>
> > [!answer]- Answer
> > $6/8$

### Example 2: Random Number Generator
Suppose a random number generator returns a pair of digits from among the 100 pairs 00, 01, 02, $\ldots$, 98, 99, in a way that makes all the pairs equally likely to be returned.

You will have noticed that the pairs correspond to the 100 integers 0 through 99. In what follows, it will be useful to remind yourself of the product rule of counting:
- There are 10 choices for the first digit: 0, 1, 2, 3, 4, 5, 6, 7, 8, and 9.
- Corresponding to each choice of the first digit there are 10 choices for the second digit.
- So in total there are $10 \times 10 = 100$ pairs of digits.

Here a "pair" is an sequence of two digits, one following the other. The pair 27 is different from the pair 72. These are sometimes called "ordered pairs". In this text, all sequences are ordered.

Now let's compute the probabilities of a few events. By assumption, all pairs are equally likely. So each answer will consist of counting the number of pairs in the event, and then dividing by the total number of pairs, which is 100.

**(i)** What is the probability that the pair consists of two different digits?

We have to count the number of pairs $ab$ where $a \ne b$. The digit $a$ can be chosen in 10 ways; for each of those ways, there are only 9 ways of choosing $b$ because $b$ has to be different from $a$. So the answer is

$$
P(\text{the pair consists of two different digits}) ~=~ \frac{90}{100} ~=~ 0.9
$$

**(ii)** What is the chance that the two digits are the same?

Let's try to use our answer to (i). In every one of the 100 pairs, either the two digits are the same or they are different. No pair can be in both categories, so by rules of proportion we have

$$
P(\text{the two digits are the same}) ~=~ 1 ~-~
P(\text{the pair consists of two different digits}) ~=~ 0.1
$$

To check this by counting, you have to count pairs of the form $aa$. There are 10 ways to choose $a$, and there are no further choices to make. So the answer is $10/100 = 0.1$, confiriming our calculation above.

*Source: Adhikari & Pitman, Data 140 Textbook, §1.2 Equally Likely Outcomes, rev 251e102.*

## 1.3 Collisions in Hashing

In computer science, *hash functions* assign a code called a *hash value* to each member of a set of individuals. It's important that each individual be assigned a unique value. If two individuals are assigned the same value, there is a *collision*, and this causes trouble in identification. Yet it is cumbersome to keep track of which hash values have and have not been assigned, as the numbers of hash values and individuals can be very large.

What if the hash values were just assigned at random, without taking into account which of them have already been assigned? If there are a large number of distinct values and a relatively small number of individuals, then it seems reasonable to think that the chance of a collision will be small. For example, if there are 1,000 available hash values and only 5 individuals, it doesn't seem likely that you'll get a collision if you just pick a random sequence of 5 values for the 5 individuals.

[🎥 Probability Model](https://www.youtube.com/watch?v=uFLsmVFcHXw)

Let's make some assumptions about randomness and find the probability that there is no collision. Assume that there are $N$ hash values and $n$ individuals, and suppose your hash function is such that all $N^n$ assignments of values to individuals are equally likely. An assignment is a sequence $a_0 a_1 \ldots a_n$ where for each $i$, individual $i$ is assigned the hash value $a_i$.

Notice that we are assuming that each of the $n$ individuals could be assigned any of the $N$ values regardless of what has been assigned to others. This includes the truly unfortunate possibility that all $n$ individuals are assigned the same value.

### No Collisions

What is the chance that there are no collisions?

If the number of individuals $n$ is greater than the number of hash values $N$, the answer is 0. If you have more individuals than values, then you are going to have to re-use some values and therefore can't avoid collisions.

But we are interested in the case where $n$ is quite small, so we have no problem assuming that $n \le N$.

If you look back to Part (i) in the example about random number generators in the previous section, you will find that it is the same as our current question, in the case where $N = 10$ and $n=2$. We can just follow the same process to get our solution here.

[🎥 Collision Probability](https://www.youtube.com/watch?v=cD26s3DW-J8)

By assumption, all $N^n$ possible assignments are equally likely. Some of these assignments contain no collisions. Our job is to count how many.

You are familiar with Python's 0-origin indexing system, which comes in handy here. We have to count the number of sequences $a_0a_1 \ldots a_{n-1}$ where each $a_i$ is one of the $N$ hash values and all the $a_i$'s are different from each other.

Let's do it this way:
- There are $N$ choices for $a_0$.
- For each of those choices, there are $N-1$ choices for $a_1$ because $a_1$ has to be different from $a_0$.
- Thus there are $N(N-1)$ ways of filling Place 0 and Place 1 in the sequence and avoiding a collision.
- For each of these $N(N-1)$ ways of choosing $a_0$ and $a_1$, there are $N-2$ choices for $a_2$. That's because $a_2$ has to be different from both $a_0$ and $a_1$ which are different from each other.
- Thus there are $N(N-1)(N-2)$ ways of filling Places 0, 1, and 2.
- Notice that for each $i$, the term in the product corresponding to Place $i$ is $N-i$. This makes the sequence easy to continue up to the end, that is, to Place $(n-1)$.

$$
\begin{align*}
P(\text{no collisions}) ~ &=~
\frac{N(N-1)(N-2) \cdots (N-(n-1))}{N^n} \\ \\
&=~ \frac{N(N-1)(N-2) \cdots (N-n+1)}{N^n}
\end{align*}
$$

"Continuing the sequence" is an informal process that needs a mathematical justification. You can prove it by the method of induction.

> [!quiz] Quick Check
> Suppose you roll an ordinary six-sided die four times and keep track of the sequence of faces that appear.
>
> **a)** How many possible sequences are there?
>
> **b)** Assuming that all the sequences are equally likely, what is the probability that four distinct faces appear?
>
> > [!answer]- Answer
> > (a) $6^4$
> >
> > (b) $\frac{6 \times 5 \times 4 \times 3}{6^4}$

### Product of Fractions

In the chance of no collisions, there are $n$ terms in the product in the numerator, and there are $n$ factors of $N$ in the denominator. This allows us to write the formula in a different way, as a product of $n$ fractions:

$$
\begin{align*}
P(\text{no collisions}) ~ &=~
\frac{N}{N} \cdot \frac{N-1}{N} \cdot \frac{N-2}{N} \cdots \frac{N-n+1}{N} \\ \\
&=~ \prod_{i=0}^{n-1} \frac{N-i}{N}
\end{align*}
$$

The symbol $\prod$ is the upper case Greek letter *pi*. It stands for "product" just as $\sum$ stands for "sum".

And now the bad news:

### At Least One Collision
Each sequence either has at least one collision, or it has no collisions. No sequence can be in both of those categories, so by the rules of proportion we have

$$
P(\text{at least one collision}) ~=~ 1 ~-~ \prod_{i=0}^{n-1} \frac{N-i}{N}
$$

We have a formula. That's great! But is the answer large or is it small? It's not easy to tell just by looking at the formula. So let's start examining the answer in different ways.

The first way is numerical. For this, we have to work with numerical values of $N$ and $n$. We'll do that in a context that has made this calculation famous.

*Source: Adhikari & Pitman, Data 140 Textbook, §1.3 Collisions in Hashing, rev 251e102.*

## 1.4 The Birthday Problem

A classical problem in probability is about "collisions" of birthdays. This *birthday problem* was posed by [Richard von Mises](https://en.wikipedia.org/wiki/Richard_von_Mises) and other mathematicians – its origin has not been well established. The main question is, "If there are $n$ people in a room, what is the chance that some pair among them have the same birthday?"

### Assumptions of Randomness
The problem is commonly solved under the assumptions that each year consists of 365 days and that each person is equally likely to be born on any of the 365 days regardless of the birthdays of others.

[🎥 Birthday Assumptions](https://www.youtube.com/watch?v=A88MJdZLe3A)

You can see that assumptions ignore leap years as well as multiple births (twins, for example) and any lack of uniformity in the distribution of births during the year. These assumptions make calculations simpler but might not reflect the reality of birthdays in every population. Data scientists have to be careful about their assumptions – if the assumptions don't reflect the truth, then the conclusions won't either.

So let's note that we are working under simplifying assumptions that we should check before making conclusions about specific groups. Ignoring leap years and multiple births should not make a big difference to the conclusions in any case. If births are more likely to happen at some times of year than others, then it has been proved that the chance of matching birthdays will be larger than the answer we get under our assumptions.

There are many [variations](https://www.math.ucdavis.edu/~tracy/courses/math135A/UsefullCourseMaterial/birthday.pdf) of the birthday problem, but we will stick with the classic.

### The Chance of a Match
We will state our assumptions succinctly as "all $365^n$ sequences of birthdays are equally likely". You can see that this makes the birthday problem the same as the collision problem of the previous section, with $N = 365$. As before, the only interesting cases are when $n \le N$, for which

$$
P(\text{no match}) ~=~
P(\text{all } n \text{ birthdays are different}) ~=~ \prod_{i=0}^{n-1} \frac{N-i}{N}
$$

### Computing the Chance

With $N$ fixed at 365, the function `p_no_match` takes $n$ as its argument and returns the probability that there is no match among $n$ birthdays.

The rest of the code displays all the results in a table. The table also includes a column containing the chance that there *is* a collision:

$$
P(\text{at least one matching pair}) ~=~
1 - P(\text{no match})
~=~ 1 ~-~ \prod_{i=0}^{n-1} \frac{N-i}{N}
$$

[🎥 Notes on the Code](https://www.youtube.com/watch?v=ci7bPVOpfsk)

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nN = 365", "output": "", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

```py-cell
{"n": 2, "code": "def p_no_match(n):\n    return np.prod(1 - np.arange(n) / N)", "output": "", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

```py-cell
{"n": 3, "code": "trials = np.arange(1, N + 1)", "output": "", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

```py-cell
{"n": 4, "code": "different = np.array([p_no_match(n) for n in trials])", "output": "", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

```py-cell
{"n": 5, "code": "results = np.column_stack((trials, different, 1 - different))", "output": "", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

```py-cell
{"n": 6, "code": "table = results[:10]\nprint(\"Trials  P(all different)  P(at least one match)\")\nfor trial, no_match, match in table:\n    print(f\"{int(trial):>6} {no_match:>17.9f} {match:>21.9f}\")", "output": "Trials  P(all different)  P(at least one match)\n     1       1.000000000           0.000000000\n     2       0.997260274           0.002739726\n     3       0.991795834           0.008204166\n     4       0.983644088           0.016355912\n     5       0.972864426           0.027135574\n     6       0.959537516           0.040462484\n     7       0.943764297           0.056235703\n     8       0.925664708           0.074335292\n     9       0.905376166           0.094623834\n    10       0.883051822           0.116948178", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

The first thing to notice in the table is the use of the label `Trials` to denote people. In probability it is common to think of random experiments as sequences of trials in which the outcome of each trial depends on chance. In the birthday problem, each person is being thought of as a trial, and we are looking to see whether there is at least one matching pair of birthdays among all the trials.

Next, notice that in the boring case where there is just one person, there can't be a matching pair of birthdays, and thus $P(\text{no match})$ has been defined as 1. In many problems there are such "edge cases" that have to be handled individually.

Finally, notice that when the number of people is small, the chance they all have different birthdays is large. This is consistent with our intuition that if the number of individuals is small relative to the number of available hash values, and you assign values to individuals at random, then the chance of a collision is small.

### The Birthday "Paradox"
But the chance of a collision increases as the number of people increases. In fact, it increases rather sharply.

```py-cell
{"n": 7, "code": "plt.scatter(trials, results[:, 2], s=10)\nplt.xlabel(\"Trials\")\nplt.ylabel(\"P(at least one match)\")\nplt.xlim(0, N / 3)\nplt.ylim(0, 1)\nplt.show()", "output": "<data140-cell>:6: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch01-s04-cell7.png", "page": "d140-ch01-fundamentals/1.4"}
```

You can see that if there are more than about 50 people, then the chance of a matching pair of birthdays is pretty close to 1.

How many people must there be for the chance of a collision to be more than 50%? Let's see if we can find the smallest number of people for which this happens.

```py-cell
{"n": 8, "code": "table = results[(results[:, 2] >= 0.5) & (results[:, 2] < 0.51)]\nprint(\"Trials  P(all different)  P(at least one match)\")\nfor trial, no_match, match in table:\n    print(f\"{int(trial):>6} {no_match:>17.9f} {match:>21.9f}\")", "output": "Trials  P(all different)  P(at least one match)\n    23       0.492702766           0.507297234", "figure": null, "page": "d140-ch01-fundamentals/1.4"}
```

With just 23 people, a match is more likely than not. This surprises those who haven't done the calculation, and hence is known as the *birthday paradox*. But in fact there is nothing paradoxical or contradictory about it at all. It just has to do with the way the chance of a matching pair of birthdays grows as a function of the number of people.

We have done the calculation for $N = 365$, but how fast would the function have grown had $N$ been some other number? We need to know this if we are going to apply our results in contexts other than birthdays.

To figure this out, we could redo our code for various different values of $N$ and see what the output tells us for those values. But it is altogether more efficient and insightful to use math, which is what we will do in the next section.

*Source: Adhikari & Pitman, Data 140 Textbook, §1.4 The Birthday Problem, rev 251e102.*

## 1.5 An Exponential Approximation

The goal of this section is to understand how the chance of at least one collision behaves as a function of the number of individuals $n$, when there are $N$ hash values and $N$ is large compared to $n$.

We know that chance is

$$
P(\text{at least one collision}) ~=~ 1 ~-~ \prod_{i=0}^{n-1} \frac{N-i}{N}
$$

While this gives an exact formula for the chance, it doesn't give us a sense of how the function grows. Let's see if we can develop an approximation that has a simpler form and is therefore easier to study.

The main steps in the approximation will be used repeatedly in this course, so we will set them out in some detail here.

[🎥 Approximate Chance of Collision](https://www.youtube.com/watch?v=rUhunl890KM)

### Step 1: Only Approximate Terms that Need Approximation

While this might seem obvious, it's worth noting as it can save a lot of unnecessary fiddling. We are trying to approximate

$$
1 ~-~ \prod_{i=0}^{n-1} \frac{N-i}{N}
$$

so all we need to approximate is

$$
\prod_{i=0}^{n-1} \frac{N-i}{N}
$$

We can subtract the approximation from 1 at the end.

In other words, we'll approximate $P(\text{no collision})$ instead.

### Step 2: Use $\log$ to Convert Products to Sums
Our formula is a product, but we are much better at working with sums. The `log` function helps us turn the product into a sum:

$$
\log (P(\text{no collision})) ~=~ \sum_{i=0}^{n-1} \log(\frac{N-i}{N})
$$

Once we have an approximation to $\log (P(\text{no collision}))$, we can use exponentiation to convert it to an approximation for what we want, which is $P(\text{no collision})$.

### Step 3: Use Properties of $\log$
This is usually the step where the main calculation happens. Remember that $\log(1+x) \sim x$ for small $x$, where the symbol $\sim$ here means that the ratio of the two sides goes to 1 as $x$ goes to 0. The approximation might not be great for larger $x$ but let's try it out anyway.

$$
\begin{align*}
\log(P(\text{no collision})) ~ &=~ \sum_{i=0}^{n-1} \log(\frac{N-i}{N}) \\
&=~ \sum_{i=0}^{n-1} \log(1 - \frac{i}{N}) \\
&\sim ~ \sum_{i=0}^{n-1} (- \frac{i}{N}) \\
&=~ -\frac{1}{N} \sum_{i=0}^{n-1} i \\ \\
&= - \frac{1}{N} \cdot \frac{(n-1)n}{2}
\end{align*}
$$

by the formula for the sum of the first $n-1$ positive integers.

### Step 4: Invert as Needed to Complete the Approximation
The hard work has been done, and now we just have to clean things up. Step 3 gave us

$$
\log(P(\text{no collision})) ~\sim ~ - \frac{1}{N} \cdot \frac{(n-1)n}{2}
$$

and so by exponentiation on both sides we get

$$
P(\text{no collision}) ~\sim ~
e^{- (n-1)n/2N } ~ \sim ~ e^{-n^2/2N}
$$

Finally,

$$
P(\text{at least one collision}) ~\sim ~ 1 - e^{- (n-1)n/2N }
~ \sim ~ 1 - e^{-n^2/2N}
$$

Now you can see why the $P(\text{at least one collision})$ rises sharply as a function of the number of people. Remember that $N$ is fixed and $n$ varies between 1 and $N$. As $n$ increases, $(n-1)n$ increases fast, essentially like $n^2$. So $-n^2/2N$ decreases fast, which makes $e^{-n^2/2N}$ drop sharply; and that makes $1 - e^{-n^2/2N}$ shoot up.

It's worth noting that the main approxmation is in the middle of Step 3, where we use $\log(1+x) \sim x$ for small $x$. We will encounter this approximation several times in the course.

### How Good is the Approximation?
To see how the exponential approximation compares with the exact probabilities, let's work in the context of birthdays. You can change $N$ in the code if you prefer a different setting.

To review the entire sequence of steps, we will redo our exact calculations and augment them with a column of approximations. We'll use the slightly more careful approximation of the two above.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\nN = 365\ntrials = np.arange(1, N + 1)\ndifferent = np.cumprod(1 - np.arange(N) / N)\nexact = 1 - different\napproximation = -np.expm1(-(trials - 1) * trials / (2 * N))\nresults = np.column_stack((trials, exact, approximation))\n\nprint(\"Trials  P(at least one match)  Exponential Approximation\")\nfor trial, probability, approx in results[:10]:\n    print(f\"{int(trial):>6} {probability:>21.9f} {approx:>26.9f}\")", "output": "Trials  P(at least one match)  Exponential Approximation\n     1           0.000000000               -0.000000000\n     2           0.002739726                0.002735976\n     3           0.008204166                0.008185493\n     4           0.016355912                0.016303984\n     5           0.027135574                0.027025359\n     6           0.040462484                0.040262904\n     7           0.056235703                0.055910442\n     8           0.074335292                0.073843756\n     9           0.094623834                0.093922229\n    10           0.116948178                0.115990678", "figure": null, "page": "d140-ch01-fundamentals/1.5"}
```

The first 10 approximations look pretty good. Let's take a look at some more.

```py-cell
{"n": 2, "code": "plt.scatter(trials, exact, s=12, label=\"Exact\")\nplt.scatter(trials, approximation, s=6, c=\"gold\", label=\"Exponential approximation\")\nplt.xlim(0, N / 3)\nplt.ylim(0, 1)\nplt.xlabel(\"Trials\")\nplt.legend()\nplt.show()", "output": "<data140-cell>:7: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch01-s05-cell2.png", "page": "d140-ch01-fundamentals/1.5"}
```

On the scale of this graph, the blue dots (the exact values) are almost indistinguishable from the gold (our exponential approximation). You can run the code again with the less careful approximation that replaces $(n-1)n$ by $n^2$ and see that the approximation is still excellent.

What we learn from the second form of the approximation is that the chance that there is at least one collision among the $n$ assigned values is essentially $1 - e^{-cn^2}$ where $c$ is a positive constant.

We will encounter the function $1 - e^{-cx^2}$ again when we study the *Rayleigh distribution* later in the course.

*Source: Adhikari & Pitman, Data 140 Textbook, §1.5 An Exponential Approximation, rev 251e102.*

## 1.6 Exercises

**Course conventions:** You can assume the following unless otherwise stated.

- A coin is equally likely to land heads or tails, regardless of the results of other tosses.
- A die is equally likely to show any of its six sides, regardless of the results of other rolls.
- Choosing at random means that all elements in the set of choices are equally likely.

We will make more formal statements about these assumptions in the next chapter.

> [!quiz] Exercise 1
> A die is rolled 8 times. Say whether each of the following statements is
> true or false. If you say it is false, provide the correct chance.
>
> (a)  The chance that all 8 rolls show the face with four spots is
>     $\frac{1}{6^8}$.
>
> (b)  The chance that all 8 rolls show the same face is $\frac{1}{6^8}$.

> [!quiz] Exercise 2
> Ryan rolls a die six times. Find the chance that Ryan sees all the faces of the die.

> [!quiz] Exercise 3
> Huiyi, Xinran, and Ewen arrive for a meeting in a random order. Letting $H$, $X$, and $E$ represent Huiyi, Xinran, and Ewen, respectively, all permutations of $H$, $X$, and $E$ are equally likely.
>
> (a) For each event below, write the subset of permutations and probability for that event.
>
> $A_1$: Huiyi arrives first
>
> $A_2$: Huiyi arrives second
>
> $A_3$: Huiyi arrives third
>
> (b) What is the probability that Ewen arrives before Xinran?

> [!quiz] Exercise 4
> There are 30 students enrolled in a lab. Find the chance that at least
> one student has the same birthday as the instructor’s, assuming that the
> instructor’s birthday is a fixed day and every student’s birthday is
> equally likely to be any of 365 days of the year regardless of everyone
> else’s birthday.

> [!quiz] Exercise 5
> A monkey hits the keys of a typewriter at random, picking each of the 26
> letters of the English alphabet uniformly each time regardless of what
> it has picked at all other times.
>
> (a)  What is the chance that the first six letters are ORANGE, in that order?
>
> (b)  What is the chance that the first six letters can form the word ORANGE, by rearrangement if necessary?

> [!quiz] Exercise 6
> A class has $n$ GSIs and $m$ slots for office hours. Suppose each GSI chooses an office hour slot at random, regardless of the choices of the other GSIs. What is the chance that all the GSIs choose the same slot?

> [!quiz] Exercise 7
> A mail room has $n$ empty mail slots, for some fixed positive integer $n$.
> The slots are labeled 1 through $n$.
>
> I have $2n$ letters. For each letter, I pick a mail slot at random and put the letter in it, regardless of my choices for the the other letters.
>
> (a) Find the chance that Slot 1 is empty after I have deposited all $2n$ letters.
>
> (b) Assuming that $n$ is very large, find an exponential approximation for the probability in Part (a).

> [!quiz] Exercise 8
> A data scientist has a sample that consists of $n$ people. As you know from Data 8, a bootstrap sample consists of $n$ people drawn at random with replacement from the original sample. That means each person drawn is put back in the sample before the next person is drawn.
>
> (a) Find the chance that the bootstrap sample is exactly the same as the original sample.
>
> (b) A Prob 140 student is in the original sample. Find the chance that this student is not selected in the bootstrap sample.
>
> (c) Assume that $n$ is large, and find an exponential approximation to the chance in Part (b).

> [!quiz] Exercise 9
> You will need a code cell to get numerical answers to some parts of this question. But you shouldn't need to import any libraries.
>
> At the end of [Section 1.5](study-material:d140-ch01-fundamentals/theory#1-5-an-exponential-approximation), there is an approximate value of the chance of a collison in $n$ trials involving $N$ available codes.
>
> Let's call it Approximation 1:
>
> $$
> P(\text{collision}) ~ \sim ~ 1 - e^{-\frac{n^2}{2N}}
> $$
>
> A simpler approximation is often used is Approximation 2:
>
> $$
> P(\text{collision}) ~ \approx ~ \frac{n^2}{2N}
> $$
>
> See [Wikipedia](https://en.wikipedia.org/wiki/Birthday_attack#Simple_approximation), for example, and keep in mind that their $H$ is our $N$.
>
> (a) Derive Approximation 2 from Approximation 1. Refer to [properties of the exponential function](http://prob140.org/resources/exponential_approximations/) if you need to.
>
> (b) As you have seen, for $N = 365$ the chance of a collision is just over 0.5 when $n = 23$. Use Approximation 2 to find an approximate value of $n$ by setting $P(\text{collision})$ to be 0.5 and $N$ to be 365.
>
> (c) The answer to Part (b) is not great as an approximation to 23, but it's not terrible either. The simple approximation is a great way to get a rough sense of how many trials you need to for a specified collision probability when $N$ is too large for exact calculations.
>
> For example, suppose you use a 64-bit hash. Then there are $N = 2^{64} \approx 1.8 \times 10^{19}$ hash values. Use Approximation 2 to find an approximate number of trials $n$ so that the probability of a collision is about 0.25. Use the code cell below to write an expression that evaluates to the numerical value of the $n$ that you found.

> [!quiz] Exercise 10
> Ophelia is forming a committee of 6 students. There are 40 students from whom she can choose. Of these, 15 are first-year students, 10 are second-year students, 6 are third-year students, 4 are fourth-year students, and 5 are graduate students.
>
> (a) How many different committees of 6 students can be formed from a group of 40 students?
>
> (b) Assume that Ophelia chooses at random from all the different possible committees. What is the chance that she picks a committee that has no second-year students?
>
> (c) As in Part (b), assume that Ophelia chooses at random from all the different possible committees. What is the chance that she picks a committee that consists of equal numbers of first-year students and graduate students?

*Source: Adhikari & Pitman, Data 140 Textbook, §1.6 Exercises, rev 251e102.*
