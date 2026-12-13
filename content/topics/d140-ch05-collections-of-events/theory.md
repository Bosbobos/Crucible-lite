# Chapter 5: Collections of Events

## Collections of Events

Most questions in data science involve multiple variables and events. Random variables and their joint distributions give us a way to set up probabilistic models for how our data originate. Some techniques are particularly useful for working with large collections of variables and events. These include:
- Using bounds when exact values are difficult to calculate
- Noticing patterns when working with small collections and then generalizing to larger ones
- Using symmetry, both for insight and for simplifying calculation

In this chapter we will study powerful examples of all these techniques.

*Source: Adhikari & Pitman, Data 140 Textbook, Collections of Events, rev 251e102.*

## 5.1 Bounding the Chance of a Union

Before we get to larger collections of events, let's consider the union of two events that are not mutually exclusive. The diagram below shows two such events. The union is the entire colored region: the blue, the gold, as well as the intersection.

![The union of two overlapping events, with their intersection highlighted](/source-figures/d140-ch05-s01-fig1.png)

An exercise in an early chapter asks you to use additivity to show that

$$
P(A \cup B) = P(A) + P(B) - P(AB)
$$

One of the pieces of the formula is the chance of the intersection. If the nature of the dependence between $A$ and $B$ is unknown, it might not be possible to find $P(AB)$. Sometimes, the best we can do is find **bounds** for the chance of the union, not the exact value.

Keep in mind that bounds aren't approximations. They might be quite far off the exact value.

Keep in mind also that bounds on the chance of a union can be manipulated to become bounds on the chance of an intersection.

- The union of a collection of events is that event that at least one of them occurs.
- The complement of the union is the event that none of them occurs, that is, the event that all of them don't occur.
- If the chance of a union is at most $p$, then the chance of its complement is at least $1-p$.

[🎥 Bounds on the chance of a union](https://www.youtube.com/watch?v=VqozXmsKzLE)

### Boole's Inequality
For $n > 2$, the Venn diagram for the union of $n$ events can be quite complicated with multiple overlaps. So the chance of the union is a little harder to find. We'll do that in the next section.

For now, we'll observe something much simpler, which is that adding the probabilities of all the individual events and not dealing with the overlaps must give us an upper bound on the chance of the union.

You can see that in the diagram above, for $n = 2$. If you just add $P(A)$ and $P(B)$, you double count the intersection and your answer is larger than $P(A \cup B)$. That is also apparent from the inclusion-exclusion formula above.

*Boole's Inequality* provides an upper bound on the chance of the union of $n$ events. Let $A_1, A_2, \ldots , A_n$ be events. Then Boole's Inequality says that

$$
P(\bigcup_{i=1}^n A_i) \le \sum_{i=1}^n P(A_i)
$$

That is, the chance that at least one of the events occurs can be no larger than the sum of the chances.

We have discussed why the inequality is true for $n = 2$. For general $n$ the inequality can be proved by induction and is left for you as an exercise.

Because $P(\cup_{i=1}^n A_i) \ge P(A_k)$ for each $k$, we have a lower bound too:

$$
P(\bigcup_{i=1}^n A_i) \ge \max\{P(A_i): 1 \le i \le n \}
$$

So

$$
\max\{P(A_i): 1 \le i \le n \} ~ \le ~ P(\bigcup_{i=1}^n A_i)
~ \le ~ \sum_{i=1}^n P(A_i)
$$

For example, if the weather forecast says that the chance of rain on Saturday is 40% and the chance of rain on Sunday is 10%, then the chance that it rains at some point during those two days is at least 40% and at most 50%.

To find the chance exactly, you would need the chance that it rains on both days, which you don't have. Assuming independence doesn't seem like a good idea in this setting. So you cannot compute an exact answer, and must be satisfied with bounds.

> [!quiz] Quick Check
> In a class, 60% of the students have read <i>The Merchant of Venice</i> and 10% have read <i>Hamlet</i>. Fill in the blanks with the best bounds you can find based on the information given.
>
> (a) The chance that a randomly picked student has read at least one of the two plays is at least $\underline{~~~~~~~~~~~~~}$ and at most $\underline{~~~~~~~~~~~~~}$.
>
> (b) The chance that a randomly picked student has read neither of the two plays is at least $\underline{~~~~~~~~~~~~~}$ and at most $\underline{~~~~~~~~~~~~~}$.
>
> > [!answer]- Answer
> > (a) 60%, 70%
> >
> > (b) 30%, 40%

Though bounds aren't exact answers or even approximations, they can be very useful. Here is an example of a common use of Boole's Inequality in data science. It has Bonferroni's name attached to it, because Boole and Bonferroni both have related bounds on probabilities of unions.

### Bonferroni Method
Suppose you are estimating five parameters based on a random sample, and that for each parameter you have a method that produces a good estimate with any pre-specified chance. For example, if the estimate has to be good with chance 99%, you have a way of doing that.

Now suppose you want your estimates to be such that *all five are good* with chance 95%. What should you do?

It is not enough to make each estimate good with chance 95%. If you do that, the chance that they are all good will be less than 95%, because the event "all are good" is a subset of each event "Estimate $i$ is good."

Boole's Inequality can help you figure out what to do.

Let $A_i$ be the event that Estimate $i$ is good. You want $P(A_1A_2A_3A_4A_5) = 0.95$. But now you are stuck, because all you can control are $P(A_1)$, $P(A_2)$, $P(A_3)$, $P(A_4)$, and $P(A_5)$ individually. You can make each of them as large as you want, but you don't know how they relate to the chance of the intersection, because the five estimates are dependent. They are all based on the same sample.

You can get yourself out of this problem by looking at the complement of the event "all five are good". The complement is "at least one is bad", which is the union of the events "Estimate $i$ is bad". Your condition is

$$
\begin{align*}
0.05 &= P(\text{at least one estimate is bad}) \\
&= P(A_1^c \cup A_2^c \cup A_3^c \cup A_4^c \cup A_5^c  ) \\
&\le P(A_1^c) + P(A_2^c) + P(A_3^c) + P(A_4^c) + P(A_5^c)
\ \ \  \text{by Boole's Inequality}
\end{align*}
$$

Each term in the sum is the chance that the corresponding estimate is bad. You want those chances to be small. But you also want them to be large enough so that their sum is at least 0.05, because of the calculation above.

One way is to make each of them equal to $0.05/5 = 0.01$, that is 1%. In other words, you have to construct each estimate so that it is good with chance 99% (for example, by constructing a 99% confidence interval). This is called the *Bonferroni Method* of simultaneous inference.

The Bonferroni method shows that if you construct each of five estimates so that it is good with chance 99%, then the chance that all five estimates are good will be at least 95%.

You can replace 95% by any other threshold and carry out the calculation again to see how good the individual estimates have to be so that they are simultaneously good with a chance that exceeds the threshold.

*Source: Adhikari & Pitman, Data 140 Textbook, §5.1 Bounding the Chance of a Union, rev 251e102.*

## 5.2 Inclusion-Exclusion

While we have bounds on the probability of the union of $n$ events, we don't yet have a formula for the exact chance except in the case $n = 2$ where

$$
P(A \cup B) = P(A) + P(B) - P(AB)
$$

[🎥 Inclusion-Exclusion: Three Events](https://www.youtube.com/watch?v=HdLtwQ1R4m8)

### Union of Three Events
Let's see if we can guess the formula for larger $n$, by applying what we know about the union of two events.

For $n = 3$, the event $A_1 \cup A_2 \cup A_3$ can be written as $B \cup A_3$ where $B = A_1 \cup A_2$. So by applying the formula for the case of two events in every line, we have

$$
\begin{align*}
P(A_1 \cup A_2 \cup A_3) ~ = ~ P(B \cup A_3) &= ~ P(B) + P(A_3) - P(BA_3) \\
&= ~ P(A_1) + P(A_2) - P(A_1A_2) + P(A_3) - P(A_1A_3 \cup A_2A_3)\\
&= ~ \sum_{i=1}^3 P(A_i) - \mathop{\sum \sum}_{1 \le i < j \le 3} P(A_iA_j) + P(A_1A_2A_3)
\end{align*}
$$

[🎥 Inclusion-Exclusion Formula](https://www.youtube.com/watch?v=Y5CeWFc3l-c)

A clear pattern is emerging. Writing it out will be easier if we have some rough-and-ready abbreviations of descriptions, so for example let "all the double-intersections" mean "all terms of the form $P(A_iA_j)$ where $i$ and $j$ are different".

It is important to note that the set "$1 \le i < j \le n$" specifies all unordered pairs of distinct indices. If the indices are distinct, one of them has to be less than the other, so it is part of the indicated set. If $i$ and $j$ are in the set, then $i < j$, so $i$ and $j$ are distinct.

In the same way, $1 \le i < j < k \le n$ specifies all unordered triples of distinct indices. And so on.

**Guess.** Based on what we saw for three events, we will guess that the chance of the union of $n$ events can be calculated by:

- including the probabilities of all the events; then
- excluding the probabilities of all the double-intersections; then
- including the probabilities of all the triple-intersections; then
- excluding the probabilities of all the quadruple intersections; and so on.

### General Inclusion-Exclusion Formula
For events $A_1, A_2, \ldots, A_n$,

$$
\begin{align*}
& P\big(\bigcup_{i=1}^n A_i \big) \\
&= \sum_{i=1}^n P(A_i) - \mathop{\sum \sum}_{1 \le i < j \le n} P(A_iA_j) + \mathop{\sum \sum \sum}_{1 \le i < j < k \le n} P(A_iA_jA_k) - \cdots + (-1)^{n+1} P(A_1A_2 \ldots A_n) \\
\end{align*}
$$

You can prove this by induction if you feel inclined; just go through steps analogous to those above for the case $n=3$. We will prove the formula in a later chapter by a different method.

For now, let's accept it and move on.

### The Number of Terms in Each Sum
To end the section we will count the number of terms in each of the sums in the inclusion-exclusion formula, so we know the extent of the work that has to be done to apply it.

[🎥 Number of Terms](https://www.youtube.com/watch?v=vz3BPaI0GHQ)

Here is the formula again for reference:

$$
\begin{align*}
& P\big(\bigcup_{i=1}^n A_i \big) \\
&=
\sum_{i=1}^n P(A_i) - \mathop{\sum \sum}_{1 \le i < j \le n} P(A_iA_j) + \mathop{\sum \sum \sum}_{1 \le i < j < k \le n} P(A_iA_jA_k) - \cdots + (-1)^{n+1} P(A_1A_2 \ldots A_n)
\end{align*}
$$


Clearly there are $n$ terms in the first sum. For reasons that will become clear in the next step, we will write that as

$$
\binom{n}{1} = n
$$

In the second sum the terms correspond to distinct unordered pairs chosen from the indices 1 through $n$. That number is

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

In the third sum, the number of terms is the number of sets of three:

$$
\binom{n}{3} = \frac{n(n-1)(n-2)}{3!}
$$

and so on.

This shows that a lot of terms are being added and subtracted in the inclusion-exclusion formula.

But sometimes we get lucky, and many of the terms are equal. Then the sums simplify dramatically. For a beautiful example, keep reading.

*Source: Adhikari & Pitman, Data 140 Textbook, §5.2 Inclusion-Exclusion, rev 251e102.*

## 5.3 The Matching Problem

This famous problem has been stated variously in terms of hats and people, letters and envelopes, tea cups and saucers – indeed, any situation in which you might want to match two kinds of items seems to have appeared somewhere as a setting for the matching problem.

In the letter-envelope setting there are $n$ letters labeled 1 through $n$ and also $n$ envelopes labeled 1 through $n$. The letters are permuted randomly into the envelopes, one letter per envelope (a mishap usually blamed on an unfortunate hypothetical secretary), so that all permutations are equally likely. The main questions are about the number of letters that are placed into their matching envelopes.

"Real life" settings aside, the problem is about the number of fixed points of a random permutation. A fixed point is an element whose position is unchanged by the shuffle.

### Matches at Fixed Locations
Consider a random permutation of $n$ elements which for simplicity we will call $\{1, 2, \ldots , n\}$. For any $i$ in the range 1 through $n$, what is the chance that Position $i$ is a fixed point? In other words, what is the chance that letter $i$ falls in envelope $i$?

[🎥 Fixed Locations](https://www.youtube.com/watch?v=wM-DD_j2npE)

We know that there are $n!$ possible permutations, all of which are equally likely. To find $P(\text{match at Position }i)$ all we have to do is count the number of permutations that put letter $i$ in envelope $i$. Here is a good way to count these:
- Put letter $i$ in envelope $i$.
- Once that is done, the remaining $n-1$ letters can be permuted in $(n-1)!$ ways.

So

$$
P(\text{match at Position }i) = \frac{(n-1)!}{n!}
= \frac{1}{n}
$$

Notice the absence of $i$ from the answer. No matter which position you fix, the chance of a match at that position is $1/n$. This formalizes the intuitive notion that each letter is equally likely to fall in any envelope, so the chance that it falls in the matching envelope is $1/n$.

Now fix any pair of positions $i \ne j$. To find $P(\text{matches at Positions } i \text{ and } j)$, extend the method we used above:
- Put letter $i$ in envelope $i$ and letter $j$ in envelope $j$.
- Once that is done, the remaining $n-2$ letters can be permuted in $(n-2)!$ ways.

So

$$
P(\text{matches at Positions } i \text{ and } j) =
\frac{(n-2)!}{n!}
= \frac{1}{n} \cdot \frac{1}{n-1}
$$

The second term in the product is
$P(\text{match at } j \mid \text{match at } i)$ and is just the chance of a match at a fixed spot in the reduced set of $n-1$ letters after letter $i$ and envelope $i$ have been removed.

You should check by induction that for $k = 1, 2, \ldots , n$,

$$
P(\text{matches at a specified set of } k \text{ positions})
= \frac{1}{n} \cdot \frac{1}{n-1} \cdot \cdots \cdot \frac{1}{n-k+1}
$$

### No Matches
If letters falling in the right envelopes are good events, then the worst possible event is every letter falling in a wrong envelope. That is the event that there are no matches, and is called a *derangement*. Let's find the chance of a derangement.

[🎥 Derangement](https://www.youtube.com/watch?v=PYp39ZsLxOg)

The key is to notice that the complement is a union, and then use the inclusion-exclusion formula.

$$
\begin{align*}P(\text{no match}) &= 1 - P(\text{at least one match}) \\
&= 1 - P\big(\bigcup_{i=1}^n \{\text{match at Position } i\} \big) \\
&= 1 - P\big(\bigcup_{i=1}^n A_i \big)
\end{align*}
$$

where $A_i$ is the event "match at Position $i$".

By the inclusion-exclusion formula and our calculations above,

$$
\begin{align*}
& P\big(\bigcup_{i=1}^n A_i \big) \\
&=
\sum_{i=1}^n P(A_i) - \mathop{\sum \sum}_{1 \le i < j \le n} P(A_iA_j) + \mathop{\sum \sum \sum}_{1 \le i < j < k \le n} P(A_iA_jA_j) - \cdots + (-1)^{n+1} P(A_1A_2 \ldots A_n) \\
&= \sum_{i=1}^n \frac{1}{n} - \mathop{\sum \sum}_{1 \le i < j \le n} \frac{1}{n} \cdot \frac{1}{n-1} +
\mathop{\sum \sum \sum}_{1 \le i < j < k \le n}
\frac{1}{n} \cdot \frac{1}{n-1} \cdot \frac{1}{n-2} -
\cdots + (-1)^{n+1} \frac{1}{n!}
\end{align*}
$$

If those sums look hair-raising, look again. None of the terms being added has an index ($i$, $j$, etc) in it! Each sum consists of adding a constant value multiple times, and is therefore equal to the constant times the number of terms in the sum.

The number of terms in the first sum is $n$. As we observed in an earlier section, the number of terms being added in the second sum is

$$
\frac{n(n-1)}{2!}
$$

In the third sum the number of terms is

$$
\frac{n(n-1)(n-2)}{3!}
$$

and so on. Therefore

$$
\begin{align*}
& P\big(\bigcup_{i=1}^n A_i \big) \\ \\
&= n \cdot \frac{1}{n}
~-~ \frac{n(n-1)}{2!} \cdot \frac{1}{n} \cdot \frac{1}{n-1}
~+~ \frac{n(n-1)(n-2)}{3!} \cdot \frac{1}{n} \cdot \frac{1}{n-1} \cdot \frac{1}{n-2} ~-~
\cdots + (-1)^{n+1} \frac{1}{n!} \\ \\
&= 1 - \frac{1}{2!} + \frac{1}{3!} - \cdots (-1)^{n+1}\frac{1}{n!}
\end{align*}
$$

Remember that

$$
P\big(\bigcup_{i=1}^n A_i \big) =
P(\text{at least one match})
$$

So the chance of a derangement is

$$
\begin{align*}
P(\text{no match}) &= 1 - \big(1 - \frac{1}{2!} + \frac{1}{3!} - \cdots (-1)^{n+1}\frac{1}{n!}\big) \\
&= 1 - 1 + \frac{1}{2!} - \frac{1}{3!} + \cdots (-1)^n\frac{1}{n!} \\
&\sim e^{-1}
\end{align*}
$$

when $n$ is large.

In the language of random variables, let $M_n$ be the number of fixed points (matches) in a random permutation of $n$ elements. Then for every $n \ge 1$ we have an exact formula for the chance that $M_n$ is 0:

$$
P(M_n = 0) = 1 - 1 + \frac{1}{2!} - \frac{1}{3!} + \cdots (-1)^n\frac{1}{n!}
$$

For large $n$, we also have an approximation:

$$
P(M_n = 0) \sim e^{-1} = 36.8\%
$$

roughly. When $n$ is large, about 36.8% of all permutations of $n$ elements move all of the elements away from their original positions.

### $k$ Matches
For $0 \le k \le n$, you can find $P(M_n = k)$ by using the following observations.

- There are $\binom{n}{k}$ ways of fixing the $k$ places for the matches.
- Once the places have been fixed, you have to get a match at those $k$ places; the chance of that is $1/(n(n-1) \cdots (n-k+1))$.
- Given that there are matches at those $k$ places, there are $n-k$ letters left, with the corresponding $n-k$ envelopes, and there has to be a derangement of these. The conditional chance is equal to $P(M_{n-k} = 0)$.

So for a fixed $k$ in the range $0 \le k \le n$,

$$
\begin{align*}
& P(M_n = k) \\
&= \binom{n}{k} \cdot \frac{1}{n(n-1) \cdots (n-k+1)} \cdot
\big( 1 - 1 + \frac{1}{2!} - \frac{1}{3!} + \cdots (-1)^{n-k}\frac{1}{(n-k)!} \big) \\
&= \frac{1}{k!} \cdot \big( 1 - 1 + \frac{1}{2!} - \frac{1}{3!} + \cdots (-1)^{n-k}\frac{1}{(n-k)!} \big) \\
&\approx \frac{1}{k!} e^{-1} ~~~~~~~~~ \text{for large } n
\end{align*}
$$

We will see later that these probabilities form a *Poisson* distribution on the infinite set of non-negative integers.

*Source: Adhikari & Pitman, Data 140 Textbook, §5.3 The Matching Problem, rev 251e102.*

## 5.4 Sampling Without Replacement

Consider a set of $n$ individuals labeled $1, 2 \ldots , n$. The results of $n$ draws made at random without replacement is a *random permutation* of all the elements. You used random permutations in Data 8 when you were trying to assess whether two samples came from the same underlying distribution.

Let's call such a permutation $(X_1, X_2, \ldots , X_n)$. For any permutation $i_1, i_2, \ldots , i_n$ of the integers 1 through $n$,

$$
P(X_1 = i_1, X_2 = i_2, \ldots, X_n = i_n) = \frac{1}{n!}
$$

Notice that the right hand side doesn't depend on the particular permutation specified on the left. We say that the "coordinates $X_1, X_2, \ldots , X_n$ are exchangeable."

### Symmetry

For each fixed $i$, the $i$th coordinate $X_i$ is an integer between 1 and $n$. To find the marginal distribution of $X_i$, we need to find $P(X_i = k)$ for each $k$ in the range 1 through $n$. Since all permutations are equally likely,

$$
P(X_i = k) = \frac{(n-1)!}{n!} = \frac{1}{n}
$$

using a now-familiar method of putting item $k$ at coordinate $i$ and letting the other $n-1$ elements vary arbitrarily. Thus for each $i$, the distribution of $X_i$ is uniform on 1 through $n$.

For any two coordinates $i$ and $j$,

$$
P(X_i = k, X_j = l) = \frac{1}{n} \cdot \frac{1}{n-1}, ~~
1 \le k \ne l \le n
$$

Once again, the probability on the right doesn't depend on the particular $i$ and $j$ on the left.

We have seen these probabilities earlier in the context of the matching problem. In that problem we were finding probabilities of matches, for example $P(X_i = i, X_j = j)$. But the answers didn't depend on $i$ and $j$; it just mattered that we were looking at two positions. The same is true here.

### Example: A Well Shuffled Deck
Suppose a standard deck of cards is well shuffled, by which we will mean that all permutations are equally likely.

**Question 1.** What is the chance that the 17th card is an ace?

> [!answer]- Answer 1
> By our calculation above, the 17th card is equally likely to be any of the 52 cards. Of these, four are aces, so the chance that the 17th card is an ace is 4/52.
>
> That's the same as the chance that the first card is an ace, or the chance that the 32nd card is an ace. All of these unconditional marginal probabilities are equal by symmetry. If this seems mysterious, imagine the cards dealt in a circle. You can't tell from that which is "first" and which is "17th".

**Question 2.** What is the chance that the 17th card is an ace, given that the 32nd card is an ace?

> [!answer]- Answer 2
> By our calculation of the joint distribution of $X_i$ and $X_j$ above, the answer is the same as the chance that the second card is an ace given that the first card is an ace. That's 3/51.

> [!quiz] Quick Check
> In a class of 100 students, 30 are Data Science majors. Each student submits an assignment. If the tutor grades the submissions in random order, what is the chance that the fifth assignment she grades was submitted by a Data Science major?
>
> > [!answer]- Answer
> > $0.3$

> [!quiz] Quick Check
> A playlist consists of 12 songs, two of which are by Queen. If the playlist is shuffled randomly, what is the chance that the last two songs are by Queen?
>
> > [!answer]- Answer
> > $\frac{2}{12} \cdot \frac{1}{11}$

### Simple Random Samples
A *simple random sample* is a sample drawn at random without replacement from a finite population. The sample is a random subset of the population, not a rearrangement of the entire population. If you take a simple random sample of 5 cards from a standard deck of 52, then the resulting "hand" is the subset of five cards that you get. The five cards could have appeared in your hand in any sequence, but the sequence doesn't matter. All that matters is the set of five cards.

To find the chance of getting a particular subset of five cards in your hand, you have to count the number of sequences that result in that hand.

- There are $52 \times 51 \times 50 \times 49 \times 48$ sequences of five cards.
- To get the particular set of 5 in the hand, put one of them in Position 1; you can do this in 5 ways. Then put the next in Position 4, and so on.

Thus the chance of a particular hand is

$$
\frac{5 \times 4 \times 3 \times 2 \times 1}{52 \times 51 \times 50 \times 49 \times 48}
= \frac{5! 47!}{52!} = \frac{1}{\binom{52}{5}}
$$

This shows that dealing 5 cards one by one at random without replacement is probabilistically equivalent to shuffling the cards and pulling out five cards.

The `special` module in `scipy` allows you to compute these combinatorial terms.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\n\nfrom scipy import special", "output": "", "figure": null, "page": "d140-ch05-collections-of-events/5.4"}
```

```py-cell
{"n": 2, "code": "special.comb(52, 5)", "output": "2598960.0", "figure": null, "page": "d140-ch05-collections-of-events/5.4"}
```

### The Number of Simple Random Samples

There are almost 2.6 million five-card poker hands. That's a lot of hands. It would be nice to have a theory that helps us work with them and with other simple random samples. In the next section we will start developing such a theory. We will end this one by counting the number of simple random samples drawn from a population.

Suppose you have a population of size $N$ (a fixed integer, not a random variable), and you want to take a simple random sample of size $n \le N$. How many different samples can you draw?

We will assume that the "sample" is the subset of $n$ individuals, who could have appeared in any sequence. That's just like the poker hands.

An analogous argument tells us that the number of different simple random samples is

$$
\binom{N}{n}
$$

and they are all equally likely.

### Counting Good Elements in a Simple Random Sample
If the population consists of two classes of individuals, the two classes are conventionally called "successes and failures" or "good and bad". Here "good" almost invariably stands for the kind of individual you are trying to count. For example, if you are trying to count voters who support a particular candidate in an election, then that class of voters would be labeled "good" regardless of your opinion about their political beliefs.

Suppose a population of $N$ individuals contains $G$ good individuals, and you take a simple random sample of size $n$. How many samples contain $g$ good elements?

The number of samples that contain $g$ good individuals is obtained by the product rule:
- Pick $g$ individuals from the $G$ good individuals in the population. You can do this in $\binom{G}{g}$ ways.
- For each choice of these $g$ good individuals, there are $\binom{N-G}{n-g}$ choices of bad individuals you can make.

So the total number of samples containing $g$ good individuals is

$$
\binom{G}{g}\binom{N-G}{n-g}
$$

The chance of getting $g$ good elements in the sample is

$$
\frac {\binom{G}{g}\binom{N-G}{n-g}} { \binom{N}{n} }
$$

These are called *hypergeometric* probabilities because the formula is related to the hypergeometric series of mathematics. We won't be dealing with that series in this course, but we can still use the impressive name. We will have a lot more to do with these probabilities later in the course.

**Technical Note:**
If you are really careful, you will have started by trying to figure out which values of $g$ should be considered here. Because it is the number of good elements in the sample, we know $g \le \min(n, G)$. By considering the number of bad elements in the sample, we have $n-g \le \min(n, N-G)$ and so $g \ge \max(0, n-N+G)$.

But you need not worry about these technical details. Just define $\binom{a}{b}$ to be 0 if it is counting impossible choices, for example $\binom{5}{10}$ or $\binom{6}{-4}$. Then the hypergeometric formula for the chance of $g$ good elements will just work out to be 0 if it is impossible to get $g$ good elements in the sample.

> [!quiz] Quick Check
> A bridge hand is 13 cards dealt from a standard deck of 52 cards, of which 4 are aces. What is the chance that there are two aces in a bridge hand?
>
> > [!answer]- Answer
> > $\frac{\binom{4}{2}\binom{48}{11}}{\binom{52}{13}}$

[🎥 Counting Categories](https://www.youtube.com/watch?v=bKtovlFnwxY)

*Source: Adhikari & Pitman, Data 140 Textbook, §5.4 Sampling Without Replacement, rev 251e102.*

## 5.5 Exercises

> [!quiz] Exercise 1
> In a 2019 survey of US adults,
>
> - 15% agreed that medical doctors are transparent about conflicts of interest
> - 12% agreed that medical doctors admit and take responsibility for mistakes
> - 20% agreed that medical doctors face serious consequences for misconduct
>
> Suppose one of the surveyed adults is picked at random. If possible, find the chance that the selected person agreed with at least one of the three statements. If this is not possible with the information given, find the best bounds you can for the chance.

> [!quiz] Exercise 2
> In a hand of 13 cards drawn randomly from a pack of 52, find the chance of getting at most one card of the following ranks: Jack, Queen, King, Ace.

> [!quiz] Exercise 3
> A bag contains $m$ M&M’s, of which $g$ are green, $r$ red, and $b$ brown. There are no other colors, so $m=g+r+b$. Assume $m \geq 10$, and suppose I pick $10$ M&M’s at random without replacement.
>
> (a) What is the chance that the tenth M&M I pick is red?
>
> (b) What is the chance that second M&M I pick is green given that the tenth is red?

> [!quiz] Exercise 4
> I have 10 locked boxes, along with their 10 keys. Each key opens exactly one box. If I randomly assign the keys to the boxes, find the chance that exactly 3 of the boxes open.

> [!quiz] Exercise 5
> There are 100 men and 100 women who have agreed to participate in a randomized controlled experiment. The researchers are going to pick 100 participants at random without replacement to form the treatment group. Write an expression for the chance that the treatment group contains at least 45 people of each of the two genders.

> [!quiz] Exercise 6
> In 2018, 85% of US teens used YouTube, 72% used Instagram, and 68% used Snapchat. Suppose a US teen was picked at random in 2018. If possible, find the chance that the selected teen used all of these platforms. If this is not possible with the information given, find the best bounds you can for the chance.

> [!quiz] Exercise 7
> A population has three classes of individuals, in the proportions 0.6, 0.3, and 0.1. If you sample $n$ individuals at random with replacement, what is the chance that the sample doesn't contain all the classes?

> [!quiz] Exercise 8
> Cards are dealt from a standard deck till the deck is empty. Find the distribution of the number of aces among the last 5 cards dealt.

> [!quiz] Exercise 9
> Consider a 5 card hand dealt from a standard card deck. Find the probability of being dealt:
>
> (a) four of a kind (ranks a,a,a,a,b)
>
> (b) one pair (ranks a,a,b,c,d)

> [!quiz] Exercise 10
> A roulette wheel has 38 pockets. Of these, 18 are red, 18 black, and 2 green. The wheel is spun 20 times. Assume that on each spin, each pocket is equally likely to appear; and assume that the spins are independent of each other. Find the probability that all three colors appear.

> [!quiz] Exercise 11
> In a raffle with 100 tickets, 10 people buy 10 tickets each. Three winning tickets are drawn at random from this pool of 100 tickets. Let $W$ be the number of people with at least one winning ticket. Find:
>
> (a) $P(W > 1)$
>
> (b) $P(W = 3)$

> [!quiz] Exercise 12
> A small organization has $n > 12$ workers. Assume that each worker's birthday is equally likely to be any of the 12 months of the year, independent of all the other workers' birthdays. Find the chance that there is at least one month in which none of the workers has their birthday.

> [!quiz] Exercise 13
> Remember from Data 8 that a confidence interval is a random interval estimate of a fixed population parameter. Remember also that the process for generating a $p$% confidence interval has probability $p$% of producing an interval that contains (or *covers*) the parameter being estimated.
>
> If you are estimating several parameters, each by a confidence interval, then the *simultaneous coverage probability* is the chance that all the intervals are good. In other words it is the chance that each of the confidence intervals contains the parameter it is trying to estimate.
>
> Suppose you are interested in a numerical variable, and suppose you plan to use a random sample to construct confidence intervals for the population median, the population medan, and the population standard deviation. Fill in the blank and justify your choice:
>
> If each of the three confidence intervals has confidence level $\underline{~~~~~~~~~~~~~~}$%, then the simultaneous coverage probability is at least 95%.

> [!quiz] Exercise 14
> A breakfast cereal company puts one of $k$ prizes in each box of its cereal. Assume that each box is equally likely to contain any of the $k$ prizes, independent of the other boxes. Suppose you buy $n$ boxes for some $n \ge k$. Find the chance that you get all the prizes.

*Source: Adhikari & Pitman, Data 140 Textbook, §5.5 Exercises, rev 251e102.*
