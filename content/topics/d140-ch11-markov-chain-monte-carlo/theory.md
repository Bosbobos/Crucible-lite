# Chapter 11: Markov Chain Monte Carlo

## Markov Chain Monte Carlo

What do stock markets, mutating viruses, and computer search engines have in common? They have all been analyzed using Markov Chain models. Understanding the long run behavior of Markov Chains helps us understand many different random phenomena.

In data science, Markov Chains are also used for quite a different purpose. Markov Chains help data scientists draw random samples from distributions that are too complicated for standard sampling methods to handle. Markov Chains can also be used to approximate expectations of random quantities whose distributions are either very complicated or involve unknown quantities that are too difficult to estimate using standard methods.

Sometimes, this can be achieved by creating a Markov Chain that has the complicated distribution as its stationary distribution, and then running the chain for a long time till it gets close to stationarity. This method is called Markov Chain Monte Carlo, abbreviated to MCMC.

*Source: Adhikari & Pitman, Data 140 Textbook, Markov Chain Monte Carlo, rev 251e102.*

## 11.1 Balance and Detailed Balance

The Markov chains that we have been studying have stationary distributions that contain much information about the behavior of the chain. The stationary distribution of a chain is the unique probability distribution that solves the balance equations. For some chains it is easy to identify a distribution that solves the balance equations. But for other chains, the solution can be complicated or tedious.

In this section we will see where the term *balance* comes from, and identify a condition under which it is easy to solve the balance equations.

[🎥 Balance](https://www.youtube.com/watch?v=SfH-oJ-PTC4)

### Balance

As before, assume that we have an irreducible, aperiodic Markov chain on a finite state space, with transition matrix $\mathbb{P}$. We have seen that such a chain has a unique stationary distribution $\pi$, and that $\pi$ solves the balance equations $\pi\mathbb{P} = \pi$.

To see what is being "balanced" in these equations, imagine a large number of independent replications of this chain. For example, imagine a large number of particles that are moving among the states 1 through 5 according to the transition probabilities of the sticky reflecting walk, and suppose all the particles are moving at instants 1, 2, 3, $\ldots$ independently of each other.

Then at any instant and for any state $j$, there is some proportion of particles that is leaving $j$, and another proportion that is entering $j$. The balance equations say that those two proportions are equal.

Let's check this by looking at the equations again. For each state $j$, the balance equation is

$$
\pi(j) = \sum_{k \in S} \pi(k)P(k, j)
$$

For every $k \in S$ (including $k=j$), think of $\pi(k)$ as the proportion of particles leaving state $k$ after the chain has been run a long time.

- The left hand side is the proportion of particles leaving $j$.
- The generic term in the sum on the right is the proportion of particles that left $k$ at the previous instant and are moving to $j$. The sum is the proportion of all the particles entering $j$.

When the two sides are equal, the chain is *balanced*.

### Detailed Balance

The left hand side of the equation above is just the proportion of particles leaving $j$. There is no information about where the particles are going.

The *detailed balance* equations take both directions into account. They are given by

$$
\pi(i)P(i, j) = \pi(j)P(j, i) ~~~ \text{for all states } i \ne j
$$

The detailed balance equations say that for every pair of states $i$ and $j$, the proportion of particles that leave $i$ and move directly to $j$ is the same as the proportion that leave $j$ and move directly to $i$.

In the case $i = j$ the two sides of the equation are identical and hence carry no information. So they are not included.

Detailed balance turns out to be a stronger condition than balance.

[🎥 Detailed Balance](https://www.youtube.com/watch?v=KEOTepEQCrU)

### Detailed Balance Implies Balance

Suppose there is a probability distribution $\pi$ that solves the detailed balance equations. Then $\pi$ also solves the balance equations.

$$
\begin{align*}
\sum_{k \in S} \pi(k)P(k, j) &= \sum_{k \in S} \pi(j)P(j, k) ~~~ \text{(detailed balance)} \\
&= \pi(j) \sum_{k \in S} P(j, k) \\
&= \pi(j) \cdot 1 ~~~~~~~~~~~~~~ \text{(sum of }j\text{th row of transition matrix)} \\
&= \pi(j)
\end{align*}
$$

From now on, when we say "solution" we will mean a solution that is a probability distribution.

What we learn from this is that **if we can find a solution to the detailed balance equations, we will also have solved the balance equations**.

This is helpful for two reasons:

- The detailed balance equations are simple.
- There are lots of them; indeed if there are $s$ states then there are $\binom{s}{2}$ detailed balance equations in $s$ unknowns. This gives us lots of ways to try to solve them.

Of course all the $\binom{s}{2}$ equations need not be consistent, in which case there will no solution to the detailed balance equations. In such situations we'll have to slog our way through solving the balance equations directly.

But there is an important class of Markov chains for which it is easy to see that the detailed balance equations must have a solution. Therefore for those chains we have an easy way at finding the stationary distribution.

[🎥 Birth-and-Death Chains](https://www.youtube.com/watch?v=CZNtQV5JpsU)

### Birth-and-Death Chains

A *birth-and-death chain* is a Markov chain on the integers, with one-step transitions restricted to going up by 1, going down by 1, or staying in place. A *birth* is a move up, and a *death* is a move down.

Such chains are used to model many different random quantities such as gamblers' fortunes or population sizes. Look through the chains you have worked with thus far. Many of them, including the sticky reflecting random walk and the Ehrenfest chain, are birth-and-death chains. In the Ehrenfest example, we were modeling the size of the population of gas particles in a container.

For all irreducible birth-and-death chains, the detailed balance equations have a solution. This is because the only possible moves are between consecutive integers, so the only detailed balance equations that have to be solved are

$$
\pi(i)P(i,j) = \pi(j)P(j, i), ~~~~~~~ \vert i - j \vert = 1
$$

For $i$ and $j$ separated by 1, both $P(i, j)$ and $P(j, i)$ are strictly positive because the birth-and-death chain is irreducible. For all other pairs $i \ne j$, the equation becomes $0 = 0$ because $P(i, j) = 0 = P(j, i)$.

Thus for example

$$
\pi(i)P(i, i+1) = \pi(i+1)P(i+1, i) ~~~~~ \text{so } \pi(i+1) = \pi(i)\frac{P(i, i+1)}{P(i+1,i)}
$$

This gives us an easy way to write each $\pi(j)$ in terms of the same element of $\pi$, and hence find $\pi$ as before.

We conclude the section with three examples of the use of detailed balance to find stationary distributions.

- The first example revisits a simple chain we have studied before.
- Next we take another look at the Ehrenfest chain of the previous chapter.
- The last example is one where the detailed balance equations don't have a solution but the chain still has a stationary distribution.

### Sticky Reflecting Walk Revisited

Recall the chain with transition diagram given by

![sticky reflecting walk](/source-figures/d140-ch11-s01-fig1.png)

We noted earlier that this is an irreducible, aperiodic chain. We can see now that it is also a birth-and-death chain. So we can solve the detailed balance equations to get the stationary distribution.

Let's do this starting at the state 1.

$$
\begin{align*}
\pi(1)0.5 = \pi(2)0.25 &\implies \pi(2) = 2\pi(1) \\
\pi(2)0.25 = \pi(3)0.25 &\implies \pi(3) = \pi(2) = 2\pi(1) \\
\pi(3)0.25 = \pi(4)0.25 &\implies \pi(4) = \pi(3) = 2\pi(1) \\
\pi(4)0.25 = \pi(5)0.5 &\implies \pi(5) = (1/2)\pi(4) = \pi(1)
\end{align*}
$$

So $\pi = [\pi(1), 2\pi(1), 2\pi(1), 2\pi(1), \pi(1)]$.

Now use the fact that the probabilities have to sum to 1, to get $\pi(1) = 1/(1+2+2+2+1) = 1/8$. The stationary distribution is

$$
\pi = \big[ \frac{1}{8}, \frac{2}{8}, \frac{2}{8}, \frac{2}{8}, \frac{1}{8} \big]
$$

as we have seen earlier numerically and also by solving the balance equations. The method used here is easier than both of those ways.

### Ehrenfest Chain Revisited
We have returned to this example because it is one where solving the balance equations involved some labor. But now we know the chain is a birth-and-death chain, so we can use the detailed balance equations to find the stationary distribution.

[Recall](https://data140.org/textbook/content/chapter-10/examples/#a-diffusion-model-by-ehrenfest) the transition rules:

- At each step, select one of the $N$ particles at random and place it into one of the two containers at random; the chain counts the number of particles in Container 1.

We therefore have an irreducible birth-and-death chain with the transition probabilities we calculated earlier:

$$
P(i, j) =
\begin{cases}
\frac{N-i}{2N} & \text{if } j = i+1 \\
\frac{1}{2} & \text{if } j = i \\
\frac{i}{2N} & \text{if } j = i-1 \\
0 & \text{otherwise}
\end{cases}
$$

The detailed balance equations are easy to solve sequentially starting at the state $j=0$.

$$
\begin{align*}
\pi(0)\frac{1}{2} &= \pi(1)\frac{1}{2N} ~~ \implies ~~ \pi(1) = N\pi(0)
= \binom{N}{1}\pi(0) \\ \\
\pi(1)\frac{N-1}{2N} &= \pi(2)\frac{2}{2N} ~~ \implies ~~ \pi(2) = \frac{N-1}{2}\pi(1) = \frac{N(N-1)}{2}\pi(0) = \binom{N}{2}\pi(0) \\ \\
\pi(2)\frac{N-2}{2N} &= \pi(3)\frac{3}{2N} ~~ \implies ~~ \pi(3) = \frac{N-2}{3}\pi(2) = \frac{N(N-1)(N-2)}{3\cdot 2} \pi(0) = \binom{N}{3}\pi(0)
\end{align*}
$$

and so on, so that for $1 \le k \le N$,

$$
\pi(k) = \binom{N}{k} \pi(0)
$$

by a far quicker calculation than the one we did to solve the balance equations.

At this point the calculation is the [same as before](https://data140.org/textbook/content/chapter-10/examples/#a-diffusion-model-by-ehrenfest): the terms have to add up to 1, which leads to $\pi(0) = 2^{-N}$ and therefore the stationary distribution is binomial $(N, 1/2)$.



- Python will not be able to handle the computation when $N$ is very large.
- You will either not see that the distribution is just binomial or will see it and not know why.

These are reasons why, even in the age of powerful personal computers, it is still important to find good ways of solving problems using math.

### Sticky Random Walk on a Circle

Suppose a chain has states 0, 1, 2, 3, 4 arranged in sequence clockwise on a circle. Suppose that at each step the chain stays in place with probability $s > 0$, moves to its counterclockwise neighbor with probability $p$, and to its clockwise neighbor with probability $r$. Here $s$, $p$, and $r$ are strictly positive and sum to 1.

The chain is irreducible and aperiodic. It is clear that the behavior of the chain is symmetric in the five states, and therefore in the long run it is expected to spend the same proportion of time in each state.

**The stationary distribution is therefore uniform on the states**. You can also check this by solving the balance equations.

Unlike the chains above, this chain can "loop back around." It can move from state 4 to state 1. So it's not a birth-and-death chain, and it's not clear that the detailed balance equations are consistent.

Let's try to solve them and see what happens. The detailed balance equations are:

$$
\begin{align*}
\pi(0)r = \pi(1)p ~~~~ \implies \pi(1) = \frac{r}{p}\pi(0) \\
\pi(1)r = \pi(2)p ~~~~ \implies \pi(2) = \frac{r^2}{p^2}\pi(0) \\
\pi(2)r = \pi(3)p ~~~~ \implies \pi(3) = \frac{r^3}{p^3}\pi(0) \\
\pi(3)r = \pi(4)p ~~~~ \implies \pi(4) = \frac{r^4}{p^4}\pi(0)
\end{align*}
$$

So far so good, but now for the moment of truth:

$$
\pi(4)r = \pi(0)p ~~~~ \implies \pi(4) = \frac{p}{r}\pi(0)
$$

For this system of equations to be consistent and have a positive solution, the two expressions for $\pi(4)$ must be equal, which is equivalent to

$$
\frac{r^4}{p^4} = \frac{p}{r}, ~~~ \text{that is, } ~r^5 = p^5
$$

This can only happen if $r = p$, and in that case the detailed balance equations say that all the entries of $\pi$ are equal, which we already knew.

To summarize:

- For all values of $r$ and $p$, the stationary distribution of the chain is uniform on all the states. The uniform distribution satisfies the balance equations.
- When $r = p$, the detailed balance equations have a positive solution which is the stationary distribution.
- When $r \ne p$ the detailed balance equations have no solution that is a probability distribution. However, the stationary distribution exists as described above.

*Source: Adhikari & Pitman, Data 140 Textbook, §11.1 Balance and Detailed Balance, rev 251e102.*

## 11.2 Code Breaking

We can use Markov chains that have detailed balance to solve a class of problems that are intractable by other methods and are apparently unrelated to Markov chains. In this section we present an example of how such problems arise. In the next section we discuss a solution.

[🎥 Assumptions](https://www.youtube.com/watch?v=C18hs5sHf0Y)

### Assumptions
People have long been fascinated by encryption and decryption, well before cybersecurity became part of our lives. Decoding encrypted information can be complex and computation intensive. Reversed Markov Chains can help us in this task.

To get a sense of one approach to solving such problems, and of the extent of the task, let's try to decode a short piece of text that has been encoded using a simple code called a *substitution code*. Text is written in an *alphabet*, which you can think of as a set of letters and punctuation. In a substitution code, each letter of the alphabet is simply replaced by another in such a way that the code is just a permutation of the alphabet.

To decode a message encrypted by a substitution code, you have to *invert* the permutation that was used. In other words, you have to apply a permutation to the *coded* message in order to recover the original text. We will call this permutation the *decoder*.

To decode a textual message, we have to make some assumptions. For example, it helps to know the language in which the message was written, and what combinations of letters are common in that language. For example, suppose we try to decode a message that was written in English and then encrypted. If our decoding process ends up with "words" like zzxtf and tbgdgaa, we might want to try a different way.

So we need data about which sequences of letters are common. Such data are now increasingly easy to gather; see for example this [web page](http://norvig.com/ngrams/) by [Peter Norvig](http://norvig.com), a Director of Research at Google.

[🎥 Decoders](https://www.youtube.com/watch?v=MUdZWq3b0mg)

### Decoding a Message
Let's see how we can use such an approach to decode a message. For simplicity, suppose our alphabet consists of only three letters: a, d, and t. Now suppose we get the coded message atdt. We believe it's an English word. How can we go about decoding it in a manner that can be replicated by a computer for other words too?

As a first step, we will write down all 3! = 6 possible permutations of the letters in the alphabet and use each one to decode the message. The table `decoding` contains all the results. Each entry in the `Decoder` column is a permutation that we will apply to our coded text atdt. The permutation determines which letters we will use as substitutes in our decoding process.

To see how to do this, start by keeping the alphabet in "alphabetical" order in your head: 'a', 'd', 't'. Now look at the rows of the table.

- The decoder in the first row is ['a', 'd', 't']. This decoder simply leaves the letters unchanged; atdt gets decoded as atdt.

$$
\text{Decoder ['a', 'd', 't']: } ~~~ a \to a, ~~~ d \to d, ~~~ t \to t
$$

- The decoder in the second row is ['a', 't', 'd']. This keeps the first letter of the alphabet 'a' unchanged, but replaces the second letter 'd' by 't' and the third letter 't' by 'd'.

$$
\text{Decoder ['a', 't', 'd']: } ~~~ a \to a, ~~~ d \to t, ~~~ t \to d
$$

So atdt gets decoded as adtd.

You can read the rest of the table in the same way.

Notice that in each decoded message, a letter appears twice, at indices 1 and 3. That's the letter being used to decode t in atdt. A feature of substitution codes is that each letter *original* is coded by a letter *code*, with the same letter *code* being used every time the letter *original* appears in the text. So the decoder must have the same feature.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom itertools import permutations\nfrom math import factorial\nfrom scipy import special\n\nletters = \"adt\"\ndecoders = list(permutations(letters))\ndecoded = [tuple(dict(zip(letters, key))[letter] for letter in \"atdt\")\n           for key in decoders]\n\n# Bigram counts credited to Peter Norvig in the source notebook.\ncounts = np.array([\n    [1913489177, 23202347740, 80609883139],\n    [23279747379, 6513992572, 10976756096],\n    [42344542093, 3231292348, 19222971337],\n])\nbigrams = counts/counts.sum(axis=1, keepdims=True)\n\ndef show_letters(sequence):\n    return \"[\" + \" \".join(repr(letter) for letter in sequence) + \"]\"\n\ndecoding = [(show_letters(k), show_letters(text)) for k, text in zip(decoders, decoded)]\nprint(\"Decoder, atdt Decoded\")\ndecoding", "output": "Decoder, atdt Decoded\n[(\"['a' 'd' 't']\", \"['a' 't' 'd' 't']\"), (\"['a' 't' 'd']\", \"['a' 'd' 't' 'd']\"), (\"['d' 'a' 't']\", \"['d' 't' 'a' 't']\"), (\"['d' 't' 'a']\", \"['d' 'a' 't' 'a']\"), (\"['t' 'a' 'd']\", \"['t' 'd' 'a' 'd']\"), (\"['t' 'd' 'a']\", \"['t' 'a' 'd' 'a']\")]", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

[🎥 Bigrams](https://www.youtube.com/watch?v=OrLjMVjpryY)

Which one of these decoders should we use? To make this decision, we have to know something about the frequency of letter transitions in English. Our goal will be to pick the decoder according to the frequency of the decoded word.

We have put together some data on the frequency of the different *bigrams*, or two-letter combinations, in English. Here is a transition matrix called `bigrams` that is a gross simplification of available information about bigrams in English; we used Peter Norvig's bigrams table and restricted it to our three-letter alphabet. The row corresponding to the letter 'a' assumes that about 2% of the bigrams that start with 'a' are 'aa', about 22% are 'ad', and the remaining 76% are 'at'.

It makes sense that the 'aa' transitions are rare; we don't use words like aardvark very often. Even 2% seems large until you remember that it is the proportion of 'aa' transitions only among transitions 'aa', 'ad', and 'at', because we have restricted the alphabet. If you look at its proportion among all $26\times26$ bigrams, that will be much lower.

```py-cell
{"n": 2, "code": "print(\"Rows and columns: a, d, t\")\nbigrams", "output": "Rows and columns: a, d, t\narray([[0.0180986, 0.2194579, 0.7624435],\n       [0.570995 , 0.1597722, 0.2692328],\n       [0.6534772, 0.0498665, 0.2966563]])", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

[🎥 Score of a Decoder](https://www.youtube.com/watch?v=pi36R1lN8ww)

Now think of the true text as a path of a Markov Chain that has this transition matrix. An interesting historical note is that this is what Markov did when he first came up with the process that now bears his name – he analyzed the transitions between vowels and consonants in *Eugene Onegin*, Alexander Pushkin's novel written in verse.

According to our `decoding` table above, tada is the result we get by applying the decoder ['t', 'd', 'a'] to our data atdt. It makes sense to consider this decoder to be a good decoder if the decoded text tada is likely to appear in our language.

To quantify this idea, remember that if the true text is tada, then we can think of the sequence tada as the path of a Markov chain. Let's define the *score* of the decoder ['t', 'd', 'a'] to be the probability of the path tada given the starting point. So the score is $P(t, a)P(a, d)P(d, a)$. Later we will introduce more formal calculations and terminology to go deeper into this choice.

In the same way, we can give each decoder a score based on the probability of its decoded text. Higher scores correspond to better decoders.

```py-cell
{"n": 3, "code": "# score of decoder ['t', 'd', 'a']\n0.653477 * 0.219458 * 0.570995", "output": "0.08188682431730866", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

```py-cell
{"n": 4, "code": "def path_probability(sequence):\n    ids = np.array([letters.index(letter) for letter in sequence])\n    return bigrams[ids[:-1], ids[1:]].prod()\n\npath_probability(\"tada\")", "output": "0.08188681629194244", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

[🎥 The Best Decoder](https://www.youtube.com/watch?v=zCAeQUaPf1E)

Should we decide that our message atdt should be decoded as tada? Perhaps, if we think that 8% is a high likelihood. But what if some other possible decoder has a higher likelihood? In that case it would be natural to prefer that one.

So we are going to need the probabilities of each of the six "decoded" paths.

Let's define a function `score` that will take a list or array of characters and return the probability of the corresponding path using the `bigrams` transition matrix. In our example, this is the same as returning the score of the corresponding decoder.

```py-cell
{"n": 5, "code": "scores = [path_probability(text) for text in decoded]", "output": "", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

Here are the results in decreasing order of score. There is a clear winner: the decoder ['d', 't', 'a'] corresponding to the message 'data' has more than twice the score of any other decoder.

```py-cell
{"n": 6, "code": "ranking = sorted(zip(decoding,scores), key=lambda row: row[1], reverse=True)\nranked = [(key, text, score) for (key, text), score in ranking]\nranked", "output": "[(\"['d' 't' 'a']\", \"['d' 'a' 't' 'a']\", np.float64(0.28449218871668547)), (\"['d' 'a' 't']\", \"['d' 't' 'a' 't']\", np.float64(0.1341424078156986)), (\"['t' 'd' 'a']\", \"['t' 'a' 'd' 'a']\", np.float64(0.08188681629194244)), (\"['a' 'd' 't']\", \"['a' 't' 'd' 't']\", np.float64(0.010236344862702312)), (\"['t' 'a' 'd']\", \"['t' 'd' 'a' 'd']\", np.float64(0.006248744934001224)), (\"['a' 't' 'd']\", \"['a' 'd' 't' 'd']\", np.float64(0.0029463785809171195))]", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

[🎥 Larger Alphabet](https://www.youtube.com/watch?v=XLd2MuMIlR4)

### The Size of the Problem
What we have been able to do with an alphabet of three characters becomes daunting when the alphabet is larger. The 52 lower case and upper case letters, along with a space character and all the punctuations, form an alphabet of around 70 characters. That gives us 70! different decoders to consider. In theory, we have to find the likelihood of each of these 70! candidates and sort them.

Here is the number 70!. That's a lot of decoders. Our computing system can't handle that many, and other systems will have the same problem.

```py-cell
{"n": 7, "code": "# The book uses a floating-point approximation. Python can compute 70! exactly.\nprint(\"Exact 70!:\", factorial(70))\nint(special.factorial(70))", "output": "Exact 70!: 11978571669969891796072783721689098736458938142546425857555362864628009582789845319680000000000000000\n11978571669969890269925854460558840225267029209529303278944419871214396524861374498691473966836482048", "figure": null, "page": "d140-ch11-markov-chain-monte-carlo/11.2"}
```

One potential solution is to sample at random from these 70! possible decoders and just pick from among the sampled permutations. But how should we draw from 70! items?

It's not a good idea to choose uniform random permutations of the alphabet, as those are unlikely to get us quickly to the desired solution.

What we really want our sampling procedure to do is to choose *good* decoders with high probability. A good decoder is one that generates text that has higher probability in our language than text produced by almost all other decoders. In other words, a good decoder is one that has a high score.

Even when the alphabet is large, for any particular decoder $j$ we can find its score by multiplying transition probabilities sequentially, as we did in our small example. But we can't list all the decoders because there are too many of them. So we can't list all the scores.

So it seems we have a problem.

- For an individual decoder, we can calculate the score.
- We want to find the decoder that has the highest score.
- We can't list all the decoders (and their scores) because there are too many of them.

This seems like an impossible situation: we have to find the mode of a function we can't write down. But as you will see in the next section, detailed balance comes to the rescue.

**Technical Note**

Formally, a good decoder has higher likelihood than other decoders, given the data.

You can write down this likelihood using Bayes' Rule. Let $S$ represent the space of all possible permutations; if the alphabet has $N$ characters, then $S$ has $N!$ elements. For any randomly picked permutation $j$, the likelihood of that decoder given the data is:

$$
\begin{align*}
\text{Likelihood of decoder } j \text{ given the encoded text}
&= \frac{\frac{1}{N!} P(\text{encoded text} \mid \text{decoder = }j)}
{ {\sum_{i \in S} } \frac{1}{N!} P(\text{encoded text} \mid \text{decoder = }i)} \\ \\
&=\frac{P(\text{encoded text} \mid \text{decoder = }j)}
{ {\sum_{i \in S} } P(\text{encoded text} \mid \text{decoder = }i)}
\end{align*}
$$

For the given encoded text, the denominator is the normalizing constant that makes all the likelihoods sum to 1. It appears in the likelihood of every decoder. So it's not necessary for comparing two likelihoods. In our example with the three-letter alphabet, we ignored it because we could figure out the numerators for all six decoders and just compare them.

The numerator is what we have been calling the *score* of the decoder. For any particular decoder, we can find that.

But with a large alphabet we can't do this for all possible decoders, so we can't list all possible scores and we can't add them all up. Therefore we don't know the denominator of the likelihoods, not even up to a decent approximation.

What we need now is a method that helps us draw from a probability distribution even when we don't know the normalizing constant. That is what Markov Chain Monte Carlo helps us to do.

*Source: Adhikari & Pitman, Data 140 Textbook, §11.2 Code Breaking, rev 251e102.*

## 11.3 Metropolis Algorithm

The goal of Markov Chain Monte Carlo (MCMC) is to generate random samples from complicated high dimensional distributions about which we have incomplete information. For example, it might be that we don't know the normalizing constant of the distribution, as we saw in the code breaking example of the previous section.

[🎥 Metropolis: Setup](https://www.youtube.com/watch?v=LwkIn66bkXc)

Imagine a large state space $S$. In our code-breaking example it is the space of all decoders, that is, all permutations of the alphabet.

Now suppose we are interested in a particular probability distribution on this space. We are going to call this probability distribution $\pi$. In the code-breaking example, $\pi$ is the distribution of scores of the decoders. Remember that while we can find the score of any particular decoder, we can't list them all, so we don't have a computational formula for $\pi$.

In the code-breaking setting, we are interested in the mode of $\pi$. That is, we are looking for the decoder that has the highest score.

Since can't compute $\pi$, the idea is to see if we can instead simulate a random variable that has distribution $\pi$.

That is what MCMC does. The procedure relies on a few observations.

- Suppose we can create a Markov Chain $\{X_n\}$ that has our specified distribution $\pi$ as its stationary distribution. Then for large $n$ the distribution of $X_n$ will be approximately $\pi$.

- Suppose we can construct such a chain. By the definition of a mode, $X_n$ is most likely to be at or near the mode of $\pi$, when $n$ is large. So by running the chain for a long time we will be able to identify the mode of $\pi$.

- Creating a chain involves creating a transition matrix. To create a transition matrix that results in $\pi$ as the stationary distribution, the easiest way is to try to ensure that the detailed balance equations are solved.

- The detailed balance equations are equivalent to

$$
\frac{\pi(j)}{\pi(i)} ~ = ~  \frac{P(i, j)}{P(j, i)}, ~~ i \ne j
$$

The right hand side only involves the transition probabilities of the chain that we want to create. The left hand side only involves ratios of the terms in $\pi$, and therefore can be checked even if we don't know the constant that normalizes $\pi$.

### Metropolis Algorithm
Exactly who proposed the first algorithm to create such a Markov Chain is the subject of some debate. A general version was proposed by Hastings. Here we will describe an earlier version attributed to Metropolis and co-authors in 1953.

The goal is to create a transition matrix $\mathbb{P}$ so that $\pi$ and $\mathbb{P}$ together solve the detailed balance equations.

The algorithm starts with any symmetric, irreducible transition matrix $\mathbb{Q}$ on the state space. For example, if the state space is numerical you could start with, "Wherever the chain is, it picks one of the three closest values (including itself) with probability $1/3$ each." For a pair of states $i$ and $j$, the transition probability $Q(i, j)$ is called the *proposal probability*.

The algorithm then introduces additional randomization to create a new chain that is irreducible and aperiodic and has $\pi$ as its stationary distribution.

Here are the rules that determine the transitions of the new chain.

- Suppose the chain is at $i$ at time $n$, that is, suppose $X_n = i$. Pick a state $j$ according to the proposal probability $Q(i, j)$. This $j$ is the candidate state to which your chain might move.

- Define the *acceptance ratio*

$$
r(i, j) = \frac{\pi(j)}{\pi(i)}
$$

- If $r(i, j) \ge 1$, set $X_{n+1} = j$.

- If $r(i, j) < 1$, toss a coin that lands heads with chance $r(i, j)$.
     - If the coin lands heads, set $X_{n+1} = j$.
     - If the coin lands tails, set $X_{n+1} = i$.
- Repeat all the steps, with $X_{n+1}$ as the starting value.

Thus the new chain either moves to the state picked according to $\mathbb{Q}$, or it stays where it is. We say that it *accepts a move to a new state* based on $\mathbb{Q}$ and $r$, and otherwise it doesn't move.

The new chain is irreducible because the proposal chain is irreducible. It is aperiodic because it can stay in place. So it has a steady state distribution.

The algorithm says that this steady state distribution is the same as the distribution $\pi$ that was used to define the ratios $r(i, j)$.

[🎥 Metropolis Algorithm](https://www.youtube.com/watch?v=0_JsYu1NpBo)

### How to Think About the Algorithm
Before we prove that the algorithm works, let's examine what it is doing in the context of decoders.

First notice that we are requiring $\mathbb{Q}$ to be symmetric as well as irreducible. The symmetry requirement makes sense as each detailed balance equation involves transitions $i \to j$ as well as $j \to i$.

Fix any starting decoder and call it $i$. Now you have to decide where the chain is going to move next, that is, what the next decoder is going to be. The algorithm starts this process off by picking a decoder $j$ according to $\mathbb{Q}$. We say that *$\mathbb{Q}$ proposes a move to $j$*.

To decide whether or not the chain should move to $j$, remember that the distribution $\pi$ contains the likelihoods of all the decoders. You want to end up with decoders that have high likelihood, so it is natural to compare $\pi(i)$ and $\pi(j)$.

The algorithm does this by comparing the *acceptance ratio* $r(i, j) = \pi(j)/\pi(i)$ to 1.

- If $r(i, j) \ge 1$, the likelihood of $j$ is at least as large that of $i$, so you *accept the proposal* and move to $j$.

- If $r(i, j) < 1$, the proposed decoder $j$ has *less* likelihood than the current $i$, so it is tempting to stay at $i$. But this risks the chain getting stuck at a local maximum. The algorithm provides a chance to avoid this, by tossing a biased coin. If the coin lands heads, the chain moves to $j$ even though $j$ has a *lower* likelihood than the current decoder $i$. The idea is that from this new position there might be paths to decoders that have the highest likelihoods of all.

### The Algorithm Works
We will now show that the detailed balance equations are solved by the desired limit distribution $\pi$ and the transition matrix $\mathbb{P}$ of the chain created by the Metropolis algorithm.

Take any two distinct states $i$ and $j$.

#### Case 1: $\pi(i) = \pi(j)$
Then $r(i, j) = 1$. By the algorithm, $P(i, j) = Q(i, j)$ and also $P(j, i) = Q(j, i) = Q(i, j)$ by the symmetry of $Q$.

Therefore $P(i, j) = P(j, i)$ and the detailed balance equation $\pi(i)P(i, j) = \pi(j)P(j, i)$ is satisfied.

#### Case 2: $\pi(j) < \pi(i)$
Then $r(i, j) < 1$, so

$$
P(i, j) ~=~ Q(i, j)r(i, j)
~=~ Q(j, i)\frac{\pi(j)}{\pi(i)} ~~~~ \text{ by the symmetry of } Q \text{ and definition of }r
$$

Now $r(j, i) > 1$, so the algorithm says $P(j, i) = Q(j, i)$.

Therefore

$$
P(i, j) ~ = ~ P(j, i)\frac{\pi(j)}{\pi(i)}
$$

which is the same as

$$
\pi(i)P(i, j) ~ = ~ \pi(j)P(j, i)
$$

#### Case 2: $\pi(j) > \pi(i)$
Reverse the roles of $i$ and $j$ in Case 2.

That's it! A simple and brilliant idea that provides a solution to a difficult problem. In lab, you will see it in action when you implement the algorithm to decode text.

*Source: Adhikari & Pitman, Data 140 Textbook, §11.3 Metropolis Algorithm, rev 251e102.*

## 11.4 Exercises

> [!quiz] Exercise 1
> Let $X_0, X_1, X_2, \ldots$ be a Markov chain with time-homogeneous transition probabilities. Suppose that for a fixed state $i$, the transition probability $P(i, i)$ is positive. In other words, the chain has positive probability of staying put at this state $i$.
>
> Suppose the chain starts at this state $i$. That is, suppose you are given $X_0 = i$. Let $T$ be the first time the chain leaves $i$. Formally, $T = \min\{n \ge 1: X_n \ne i\}$.
>
> Find the distribution of $T$. Recognize it as one of the famous ones and provide its name and parameters.

> [!quiz] Exercise 2
> Let $X_0, X_1, \ldots$ be an irreducible, aperiodic Markov Chain on a finite state space $S$. Let $\mathbb{P}$ be the transition matrix of the chain. Let $\lambda$ be the initial distribution of the chain. That is, let $\lambda$ be a vector containing the distribution of $X_0$.
>
> (a) Find the distribution of $X_n$ in terms of $\lambda$, $\mathbb{P}$, and $n$.
>
> (b) What happens to the distribution of $X_n$ as $n \to \infty$? Prove your answer.

> [!quiz] Exercise 3
> Fix $p \in (0, 1)$ and a positive integer $N$, and let $q = 1-p$. Consider the Markov Chain with transition probabilities given by:
>
> - $P(0, 1) ~ = ~ p$ and $P(0, 0) = q$.
> - $P(N, N) = p$ and $P(N, N-1) = q$.
> - For $1 \le i \le N-1$, $P(i, i+1) ~ = ~ p$ and $P(i, i-1) = q$
>
> (a) Is there a probability distribution that satisfies the detailed balance equations?
>
> (b) Find the stationary distribution of the chain.

> [!quiz] Exercise 4
> Every transition matrix is a *stochastic matrix* because all its rows sum to 1. If all the columns also sum to 1, the matrix is called *doubly stochastic*.
>
> (a) Suppose an irreducible, aperiodic Markov chain on a finite state space has a doubly stochastic transition matrix. Show that the stationary distribution is uniform on the state space.
>
> [Use uniqueness and the balance equations.]
>
> (b) For $n \ge 1$, let $S_n$ be the total number of spots on $n$ rolls of a die. For large $n$, approximately what is the probability that $S_n$ is a multiple of 7? [Think about remainders and use Part **a**.]

> [!quiz] Exercise 5
> I don’t know why this problem has become a classic. But versions of it appear in many texts and exercise sets with diverse people getting wet.
>
> It’s essentially an exercise in setting up a useful chain based on which you can easily find the desired proportion.
>
> A professor has two umbrellas, each of which could either be in her office or in her car. The professor walks from her car to her office; she also walks from her office to her car. Assume that on each of these walks:
>
> - It rains with probability 0.7, independently of all other walks.
> - If it is not raining, the professor ignores the umbrellas.
> - If it is raining, she uses an umbrella if there is one, and gets wet if there isn’t.
>
> In the long run, what is the expected proportion of walks on which the professor gets wet?

**Selections from Konstantopoulos**

Emeritus Prof. David Aldous' former student Takis Konstantopoulos created a great [resource](https://www.stat.berkeley.edu/~aldous/150/takis_exercises.pdf) of exercises on Markov Chains. Selected problems are listed below.

The exercises are numerous. Here are some to try. Resist the impulse to read the answers before you try the exercises yourself.

- 7 ('topological properties' means whether it is irreducible and what its period is; for the irreducible aperiodic ones, find the long run proportion of time spent at each state)
- 16

- 21

- 25

- 27 (you can do this one without calculation)

- 36

*Source: Adhikari & Pitman, Data 140 Textbook, §11.4 Exercises, rev 251e102.*
