# Probability and counting

## 1.2 Sample spaces and Pebble World

**Definition 1.2.1 (Sample space and event).** The sample space $S$ of an experiment is the set of all possible outcomes of the experiment. An event $A$ is a subset of the sample space $S$, and we say that $A$ occurred if the actual outcome is in $A$.

The sample space of an experiment can be finite, countably infinite, or uncountably infinite. When the sample space is finite, we can visualize it as Pebble World. Each pebble represents an outcome, and an event is a set of pebbles. Performing the experiment amounts to randomly selecting one pebble.

| English | Sets |
|---|---|
| $A$ or $B$ (inclusive) | $A\cup B$ |
| $A$ and $B$ | $A\cap B$ |
| not $A$ | $A^c$ |
| $A$ implies $B$ | $A\subseteq B$ |
| $A$ and $B$ are mutually exclusive | $A\cap B=\varnothing$ |

*Source: §1.2, pp. 3–6; PDF pp. 21–24. Definition 1.2.1 and the events–sets dictionary.*

## 1.3 Naive definition of probability

**Definition 1.3.1.** Let $A$ be an event for an experiment with a finite sample space $S$. The naive probability of $A$ is

$$
P_{\mathrm{naive}}(A)=\frac{|A|}{|S|}=\frac{\text{number of outcomes favorable to }A}{\text{total number of outcomes in }S}.
$$

This definition is restrictive and relies on strong assumptions. Before we use counting for probability, we should ask ourselves whether the naive definition applies.

> [!quiz] Example 1.4.10 (Leibniz’s mistake)
> If we roll two fair dice, which is more likely: a sum of 11 or a sum of 12?
>
> > [!solution]- Solution
> > Label the dice $A$ and $B$. There are 36 equally likely ordered pairs. Of these, $(5,6)$ and $(6,5)$ are favorable to a sum of 11, while only $(6,6)$ is favorable to a sum of 12. The probabilities are $1/18$ and $1/36$, respectively.
> >
> > Treating $(5,6)$ and $(6,5)$ as the same outcome is the mistake. Label the objects instead of treating them as indistinguishable.

*Source: §1.3, p. 6; Example 1.4.10, p. 13; PDF pp. 24, 31.*

## 1.4 Multiplication rule and sampling

**Theorem 1.4.1 (Multiplication rule).** Consider a compound experiment consisting of two sub-experiments, Experiment $A$ and Experiment $B$. Suppose that Experiment $A$ has $a$ possible outcomes, and for each of those outcomes Experiment $B$ has $b$ possible outcomes. Then the compound experiment has $ab$ possible outcomes.

To see why, let a tree branch $a$ ways, and for each of those branches create $b$ further branches. Overall, there are $b+\cdots+b=ab$ possibilities. There is no requirement that Experiment $A$ has to be performed before Experiment $B$.

**Theorem 1.4.5 (Sampling with replacement).** Consider $n$ objects and making $k$ choices from them, one at a time with replacement. There are $n^k$ possible outcomes.

**Theorem 1.4.6 (Sampling without replacement).** Consider $n$ objects and making $k$ choices from them, one at a time without replacement. There are

$$
n(n-1)\cdots(n-k+1)
$$

possible outcomes for $k\le n$, and 0 possibilities for $k>n$. The number of possible outcomes decreases by 1 each time.

**Example 1.4.7 (Permutations and factorials).** A permutation of $1,2,\ldots,n$ is an arrangement of them in some order. By Theorem 1.4.6 with $k=n$, there are $n!$ permutations. Recall that $0!=1$.

*Source: §1.4, pp. 8, 10–11; PDF pp. 26, 28–29.*

## 1.4 Birthday problem

> [!quiz] Example 1.4.8 (Birthday problem)
> There are $k$ people in a room. Assume each person’s birthday is equally likely to be any of the 365 days of the year, excluding February 29, and that people’s birthdays are independent. What is the probability that two or more people have the same birthday?
>
> > [!solution]- Solution
> > There are $365^k$ ways to assign birthdays. All are equally likely. Instead of directly counting assignments with a match, count the complement: assignments with no two birthdays the same.
> >
> > For $k\le365$, the number of such assignments is $365\cdot364\cdots(365-k+1)$. Thus
> > $$
> > P(\text{at least 1 birthday match})=1-\frac{365\cdot364\cdots(365-k+1)}{365^k}.
> > $$
> > The first value of $k$ for which this probability exceeds $0.5$ is $k=23$. For $k=366$, a match is guaranteed.

*Source: Example 1.4.8, pp. 11–12; PDF pp. 29–30.*

## 1.4 Adjusting for overcounting

If we count each possibility exactly $c$ times, we can adjust by dividing by $c$. This works only when the overcounting factor is the same for every possibility.

**Definition 1.4.12 (Binomial coefficient).** For nonnegative integers $k$ and $n$, the binomial coefficient $\binom nk$, read as “$n$ choose $k$”, is the number of subsets of size $k$ for a set of size $n$.

Sets and subsets are unordered. We are choosing without replacement and without distinguishing the orders in which the objects could be chosen.

**Theorem 1.4.13 (Binomial coefficient formula).** For $k\le n$,

$$
\binom nk=\frac{n(n-1)\cdots(n-k+1)}{k!}=\frac{n!}{(n-k)!k!}.
$$

For $k>n$, $\binom nk=0$.

*Proof.* There are $n(n-1)\cdots(n-k+1)$ ordered choices without replacement. This overcounts each subset by a factor of $k!$, so divide by $k!$.

*Source: §1.4.2, pp. 13–14; PDF pp. 31–32.*

## 1.6 Non-naive definition of probability

**Definition 1.6.1 (General definition of probability).** A probability space consists of a sample space $S$ and a probability function $P$ which takes an event $A\subseteq S$ as input and returns a real number $P(A)$ between 0 and 1. It must satisfy:

1. $P(\varnothing)=0$ and $P(S)=1$.
2. If $A_1,A_2,\ldots$ are disjoint events, then

$$
P\left(\bigcup_{j=1}^{\infty}A_j\right)=\sum_{j=1}^{\infty}P(A_j).
$$

In Pebble World, probability behaves like mass. Unlike in the naive case, the pebbles may have different masses. For an uncountable sample space, we can visualize mud spread over a region, with total mass 1.

**Theorem 1.6.2 (Properties of probability).** For any events $A$ and $B$:

$$
P(A^c)=1-P(A),
$$
$$
A\subseteq B\quad\Longrightarrow\quad P(A)\le P(B),
$$
$$
P(A\cup B)=P(A)+P(B)-P(A\cap B).
$$

*Proof.* The events $A$ and $A^c$ partition $S$, so their probabilities sum to 1. If $A\subseteq B$, write $B$ as the disjoint union of $A$ and $B\cap A^c$; the latter has nonnegative probability. Finally, write $A\cup B$ as the disjoint union of $A$ and $B\cap A^c$, and use $P(B\cap A^c)=P(B)-P(A\cap B)$.

*Source: §1.6, pp. 20–22; PDF pp. 38–40.*

## 1.6 Inclusion-exclusion

Adding $P(A)$ and $P(B)$ counts the intersection twice. Subtracting $P(A\cap B)$ corrects the double counting. For three events,

$$
\begin{aligned}
P(A\cup B\cup C)={}&P(A)+P(B)+P(C)\\
&-P(A\cap B)-P(A\cap C)-P(B\cap C)\\
&+P(A\cap B\cap C).
\end{aligned}
$$

**Theorem 1.6.3 (Inclusion-exclusion).** For any events $A_1,\ldots,A_n$,

$$
\begin{aligned}
P\left(\bigcup_{i=1}^{n}A_i\right)
={}&\sum_i P(A_i)-\sum_{i<j}P(A_i\cap A_j)\\
&+\sum_{i<j<k}P(A_i\cap A_j\cap A_k)-\cdots\\
&+(-1)^{n+1}P(A_1\cap\cdots\cap A_n).
\end{aligned}
$$

The rationale for alternating addition and subtraction is the same as in the two- and three-event cases: each region must be counted once and exactly once.

*Source: §1.6, p. 23; PDF p. 41. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
