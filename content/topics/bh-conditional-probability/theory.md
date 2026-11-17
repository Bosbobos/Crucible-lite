# Conditional probability

## 2.2 Definition and intuition

**Definition 2.2.1 (Conditional probability).** If $A$ and $B$ are events with $P(B)>0$, the conditional probability of $A$ given $B$ is

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)}.
$$

Here $A$ is the event whose uncertainty we want to update, and $B$ is the evidence we observe, or want to treat as given. We call $P(A)$ the prior probability of $A$ and $P(A\mid B)$ the posterior probability.

The event after the conditioning bar is the evidence. There is no event called $A\mid B$: $P(A\mid B)$ is the probability of $A$ given the evidence $B$.

> [!quiz] Example 2.2.2 (Two cards)
> A standard deck of cards is shuffled well. Two cards are drawn randomly, one at a time without replacement. Let $A$ be the event that the first card is a heart, and $B$ the event that the second card is red. Find $P(A\mid B)$ and $P(B\mid A)$.
>
> > [!solution]- Solution
> > By counting ordered draws,
> > $$
> > P(A\cap B)=\frac{13\cdot25}{52\cdot51}=\frac{25}{204}.
> > $$
> > Also, $P(A)=1/4$ and $P(B)=1/2$. The latter follows by symmetry: before doing the experiment, the second card is equally likely to be any card in the deck. Therefore
> > $$
> > P(A\mid B)=\frac{25/204}{1/2}=\frac{25}{102},\qquad P(B\mid A)=\frac{25/204}{1/4}=\frac{25}{51}.
> > $$

Conditional probabilities concern what information one event provides about another, not whether one event causes another. Chronological order does not dictate which conditional probabilities we can consider.

*Source: §2.2, pp. 42–43; PDF pp. 60–61.*

## 2.3 Bayes’ rule and the law of total probability

**Theorem 2.3.1.** For events $A$ and $B$ with positive probabilities,

$$
P(A\cap B)=P(B)P(A\mid B)=P(A)P(B\mid A).
$$

This is the definition of conditional probability, multiplied by the probability of the conditioning event. Applying it repeatedly gives the multiplication rule for probabilities:

$$
P(A_1,\ldots,A_n)=P(A_1)P(A_2\mid A_1)\cdots P(A_n\mid A_1,\ldots,A_{n-1}).
$$

Commas denote intersections; the conditioning events in this expression must have positive probability. The events can be ordered in different ways without changing the intersection.

**Theorem 2.3.3 (Bayes’ rule).**

$$
P(A\mid B)=\frac{P(B\mid A)P(A)}{P(B)}.
$$

This follows immediately from Theorem 2.3.1. It is useful because $P(B\mid A)$ is often much easier to find directly than $P(A\mid B)$.

**Theorem 2.3.6 (Law of total probability).** Let $A_1,\ldots,A_n$ partition the sample space $S$, with $P(A_i)>0$ for every $i$. Then

$$
P(B)=\sum_{i=1}^{n}P(B\mid A_i)P(A_i).
$$

*Proof.* The events $B\cap A_i$ are disjoint and their union is $B$. Add their probabilities and use $P(B\cap A_i)=P(B\mid A_i)P(A_i)$.

The choice of partition is crucial. A well-chosen partition reduces a complicated problem to simpler pieces; a poorly chosen partition can leave us with several difficult probabilities instead of one.

*Source: §2.3, pp. 48–50; PDF pp. 66–68.*

## 2.3 Odds and updating

**Definition 2.3.4 (Odds).** The odds of $A$ are

$$
\operatorname{odds}(A)=\frac{P(A)}{P(A^c)},\qquad P(A)=\frac{\operatorname{odds}(A)}{1+\operatorname{odds}(A)}.
$$

Dividing the Bayes expressions for $A$ and $A^c$ gives the odds form:

$$
\frac{P(A\mid B)}{P(A^c\mid B)}=\frac{P(B\mid A)}{P(B\mid A^c)}\frac{P(A)}{P(A^c)},
$$

where the denominators are positive. Posterior odds equal prior odds times the likelihood ratio.

> [!quiz] Example 2.3.7 (Random coin)
> You have one fair coin and one biased coin which lands Heads with probability $3/4$. You pick one at random and flip it three times. It lands Heads all three times. Given this information, what is the probability that you picked the fair coin?
>
> > [!solution]- Solution
> > Let $A$ be the event of three Heads, and $F$ the event of choosing the fair coin. By Bayes’ rule and total probability,
> > $$
> > P(F\mid A)=\frac{(1/2)^3\cdot1/2}{(1/2)^3\cdot1/2+(3/4)^3\cdot1/2}\approx0.23.
> > $$
> > Before observing the tosses, $P(F)=P(F^c)=1/2$. Three Heads make the biased coin more likely.

**Biohazard 2.3.8 (Prior vs. posterior).** We must not put $P(A)=1$ merely because we have observed $A$. It is $P(A\mid A)$ that is 1. The probabilities before observing evidence must not be confused with posterior probabilities conditional on it.

*Source: §2.3, pp. 49–51; PDF pp. 67–69.*

## 2.5 Independence of events

**Definition 2.5.1.** Events $A$ and $B$ are independent if

$$
P(A\cap B)=P(A)P(B).
$$

When both probabilities are positive, this is equivalent to $P(A\mid B)=P(A)$, and to $P(B\mid A)=P(B)$. Learning that one event occurred provides no information that changes the probability of the other.

Independence is completely different from disjointness. Disjoint events have intersection probability 0, so they can be independent only if at least one has probability 0. If $A$ and $B$ are independent, so are $A$ and $B^c$, $A^c$ and $B$, and $A^c$ and $B^c$.

**Definition 2.5.4.** For three events to be independent, all four equations must hold:

$$
\begin{gathered}
P(A\cap B)=P(A)P(B),\quad P(A\cap C)=P(A)P(C),\\
P(B\cap C)=P(B)P(C),\quad P(A\cap B\cap C)=P(A)P(B)P(C).
\end{gathered}
$$

**Example 2.5.5.** Toss two fair, independent coins. Let $A$ mean that the first is Heads, $B$ that the second is Heads, and $C$ that both tosses have the same result. The events are pairwise independent, but not independent: $P(A\cap B\cap C)=1/4$, whereas $P(A)P(B)P(C)=1/8$.

*Source: §2.5, pp. 56–57; PDF pp. 74–75.*

## 2.7 Strategy: condition on the first step

In problems with a recursive structure, it can be useful to condition on the first step of the experiment. This is called first-step analysis.

**Example 2.7.2 (Branching process).** A single amoeba, Bobo, lives in a pond. After one minute, Bobo dies, splits into two, or stays the same, with equal probability. In subsequent minutes all living amoebas behave the same way, independently. What is the probability that the population eventually dies out?

Let $D$ be eventual extinction, and $B_i$ the event that Bobo turns into $i$ amoebas after the first minute. Then $P(D\mid B_0)=1$, $P(D\mid B_1)=P(D)$, and $P(D\mid B_2)=P(D)^2$: in the last case both independent offspring populations must die out. Total probability gives

$$
P(D)=\frac13+\frac13P(D)+\frac13P(D)^2.
$$

Solving gives $P(D)=1$. The recursive equation works because, after the first step, the problem becomes another version, or two independent versions, of the original problem.

**Example 2.7.3 (Gambler’s ruin).** Two gamblers make independent one-dollar bets. Gambler $A$ wins a round with probability $p$, and loses with probability $q=1-p$, where $0<p<1$. $A$ starts with $i$ dollars and $B$ with $N-i$ dollars. The game ends when one is ruined.

Let $p_i$ be the probability that $A$ eventually wins all the money. Conditioning on the first round,

$$
p_i=p\,p_{i+1}+q\,p_{i-1}\quad(1\le i\le N-1),\qquad p_0=0,\quad p_N=1.
$$

The characteristic equation is $px^2-x+q=0$, with roots 1 and $q/p$. The boundary conditions give

$$
p_i=\begin{cases}
\displaystyle\frac{1-(q/p)^i}{1-(q/p)^N},&p\ne1/2,\\[6pt]
\displaystyle\frac{i}{N},&p=1/2.
\end{cases}
$$

The $p=1/2$ case also follows as the limit of the first expression.

*Source: §2.7.2, Examples 2.7.2–2.7.3, pp. 63–65; PDF pp. 81–83. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
