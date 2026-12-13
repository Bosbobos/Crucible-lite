# Chapter 2: Calculating Chances

## Calculating Chances

Once you start working with probabilities, you quickly realize that the assumption of all possible outcomes being equally likely isn't always reasonable. For example, if you think a coin is biased then you won't want to assume that it lands heads with the same chance as tails.

To deal with settings in which some outcomes have a higher chance than others, a more general theory is needed. In the 1930's, the Russian mathematician [Andrey Kolmogorov](https://en.wikipedia.org/wiki/Andrey_Kolmogorov) (1903-1987) formulated some ground rules, known as *axioms*, that covered a rich array of settings and became the foundation of modern probability theory.

The axioms start out with an outcome space $\Omega$. We will assume $\Omega$ to be finite for now. Probability is a function $P$ defined on events, which as you know are subsets of $\Omega$. The first two axioms just set the scale of measurement: they define probabilites to be numbers between 0 and 1.

- Probabilities are non-negative: for each event $A$, $P(A) \ge 0$.
- The probability of the whole space is 1: $P(\Omega ) = 1$.

The third and final axiom is the key to probability being a "measure" of an event. We will study it after we have developed some relevant terminology.

*Source: Adhikari & Pitman, Data 140 Textbook, Calculating Chances, rev 251e102.*

## 2.1 Addition

The third axiom is about events that are *mutually exclusive*. Two events $A$ and $B$ are mutually exclusive if at most one of them can happen; in other words, they can't both happen.

For example, suppose you are selecting one student at random from a class in which 40% of the students are freshmen and 20% are sophomores. Each student is either a freshman or a sophomore or neither; but no student is both a freshman and a sophomore. So if $A$ is the event "the student selected is a freshman" and $B$ is the event "the student selected is a sophomore", then $A$ and $B$ are mutually exclusive.

What's the big deal about mutually exclusive events? To understand this, start by thinking about the event that the selected student is a freshman or a sophomore. In the language of set theory, that's the *union* of the two events "freshman" and "sophomore". It is a great idea to use Venn diagrams to visualize events. In the diagram below, imagine $A$ and $B$ to be two mutually exclusive events shown as blue and gold circles. Because the events are mutually exclusive, the corresponding circles don't overlap. The union is the set of all the points in the two circles.

![Two mutually exclusive events shown as blue and gold circles](/source-figures/d140-ch02-s01-fig1.png)

What's the chance that the student is a freshman or a sophomore? In the population, 40% are freshmen and 20% are sophomores, so a natural answer is 60%. That's the percent of students who satisfy our criterion of "freshman or sophomore". The simple addition works because the two groups are disjoint.

Kolmogorov used this idea to formulate the third and most important axiom of probability. Formally, $A$ and $B$ are mutually exclusive events if their intersection is empty:

$$
A \cap B = \phi
$$

### The Third Axiom: Addition Rule
In the context of finite outcome spaces, the axiom says:

- If $A$ and $B$ are mutually exclusive events, then $P(A \cup B) = P(A) + P(B)$.

You will show in an exercise that the axiom implies something more general:

- For any fixed $n$, if $A_1, A_2, \ldots, A_n$ are mutually exclusive (that is, if $A_i \cap A_j = \phi$ for all $i \ne j$), then

$$
P\big( \bigcup_{i=1}^n A_i \big) = \sum_{i=1}^n P(A_i)
$$

This is sometimes called the axiom of *finite additivity*. Kolmogorov actually specified countable additivity. We'll come to that later.

[🎥 Axioms](https://www.youtube.com/watch?v=KaOriB3Zep8)

The typical use of the addition rule is when you *list the ways* an event can occur, splitting it up into disjoint pieces whose probabilities you know how to find. This is called *partitioning* the event, a fundamentally important technique to master.

> [!quiz] Quick Check
> A box contains two red tickets and one blue ticket. If you draw two tickets at random with replacement, what is the chance that the same color appears on both draws?
>
> > [!answer]- Answer
> > $P(RR \text{ or } BB) = \frac{2^2}{3^2} + \frac{1^2}{3^2}$

> [!quiz] Quick Check
> At a school, 5% of students are Data Science majors and 12% of students are Economics majors. True or false: We don't need additional assumptions to conclude that 17% of students at the school are majoring in Data Science or Economics.
>
> > [!answer]- Answer
> > False; we need to assume a student can't major in both, which isn't true in Berkeley.

The deceptively simple axiom of additivity has tremendous power, especially when it is extended to account for infinitely many mutually exclusive events. For a start, it can be used to create some handy computational tools.

### Nested Events
Suppose that 50% of the students in a class have Data Science as one of their majors, and 40% are majoring in Data Science as well as Computer Science (CS). If you pick a student at random, what is the chance that the student is majoring in Data Science but not in CS?

The Venn diagram below shows a dark blue circle corresponding to the event $A =$ "Data Science as one of the majors", and a gold circle (not drawn to scale) corresponding $B =$ "majoring in both Data Science and CS". The two events are *nested* because $B$ is a subset of $A$: everyone in $B$ has Data Science as one of their majors.

So $B \subseteq A$, and those who are majoring in Data Science but not CS is the *difference* "$A$ and not $B$":

$$
A \backslash B = A \cap B^c
$$

where $B^c$ is the complement of $B$. The difference is the bright blue ring on the right.

![Nested events and their difference, shown as a bright blue ring](/source-figures/d140-ch02-s01-fig2.png)

What's the chance that the student is in the bright blue difference? If you answered, "50% - 40% = 10%", you are right, and it's great that your intuition is saying that probabilities behave just like areas. They do. In fact the calculation follows from the axiom of additivity, which we also motivated by looking at areas.

[🎥 Differences](https://www.youtube.com/watch?v=eEoogMY8z60)

### Difference Rule
Suppose $A$ and $B$ are events such that $B \subseteq A$. Then $P(A \backslash B) = P(A) - P(B)$.

**Proof.** Because $B \subseteq A$,

$$
A = B \cup (A \backslash B)
$$

which is a disjoint union. By the axiom of additivity,

$$
P(A) = P(B) + P(A \backslash B)
$$

and so

$$
P(A \backslash B) = P(A) - P(B)
$$

> [!quiz] Quick Check
> In 2019, 95% of US women owned a cell phone of some kind; 81% owned a smartphone. If you picked a US woman at random in 2019, what is the chance that she owned a cell phone but it wasn't a smartphone?
>
> > [!answer]- Answer
> > $0.14$

> [!quiz] Quick Check
> A survey organization asks respondents for their age in completed years. Of the respondents, 90% were more than 20 years old, 85% were more than 21 years old, and and 78% were more than 22 years old. What is the chance that a randomly picked respondent is 21 years old?
>
> > [!answer]- Answer
> > $0.05$

#### The Complement
If an event has chance 40%, what's the chance that it doesn't happen? The "obvious" answer of 60% is a special case of the difference rule.

**Complement Rule**

For any event $B$, $P(B^c) = 1 - P(B)$.

**Proof.** The Venn diagram below shows what to do. Take $A = \Omega$ in the formula for the difference, and remember the second axiom $P(\Omega) = 1$. Alternatively, redo the argument for the difference rule in this special case.

![Venn diagram for the complement rule](/source-figures/d140-ch02-s01-fig3.png)

When you see a minus sign in a calculation of probabilities, as in the Complement Rule above, you will often find that the minus sign is due to a rearrangement of terms in an application of the addition rule.

When should you use the complement to find the probability of an event? The answer seems rather irritating at first: use the complement if the complement is easier to work with than the original event. For example, if the event can happen in numerous different ways, whereas its complement is more straighforward, you should try the complement as in the exercise below.

> [!quiz] Quick Check
> A die is rolled three times. What is the probability that at least one of the faces that appears has more than one spot?
>
> > [!answer]- Answer
> > $1 - \frac{1}{216}$

*Source: Adhikari & Pitman, Data 140 Textbook, §2.1 Addition, rev 251e102.*

## 2.2 Examples

Let's see if we can use the results we've developed to calculate some chances. Some of the steps will be clear without calculation; others will require more work.

### Example 1: Both Heads and Tails in $n$ Tosses
A coin is tossed $n$ times so that all $2^n$ possible sequences of heads and tails are equally likely.

**Question.** What is the chance of getting at least one head and at least one tail?

> [!answer]- Answer
> There are many sequences in which each face appears at least once. For example, if $n=4$, such sequences include HTTT, HTHT, TTHT, and so on.
>
> **Method: Complement.**
> When an event can happen in many different ways, it might be a good idea to look at the ways in which it *doesn't* happen, in case there are fewer of those.
>
> For $n=4$, the only sequences in which we *don't* get at least one occurrence of each face are HHHH and TTTT. Indeed, for any $n$, there are only two sequences in which we don't get both faces: all heads, and all tails. These are the two sequences in which all the elements are the same.
>
> Let $A$ be the event that we get at least one head and at least one tail. The question asks for $P(A)$. Because $A^c$ is the event "all the elements of the sequence are the same", we have
>
> $$
> P(A^c) = \frac{2}{2^n} = \frac{1}{2^{n-1}}
> $$
>
> By the complement rule,
>
> $$
> P(A) = 1 - \frac{1}{2^{n-1}}
> $$
>
> Notice that the answer tends to 1 as $n$ gets large. With a large number of tosses, you are almost certain to see both heads and tails.

### Example 2: Maximum of 12 Rolls of a Die
A die is rolled 12 times so that all $6^{12}$ sequences of faces are equally likely. Define the *maximum* of the 12 rolls to be the largest of the numbers that appear on the 12 faces. For example, the maximum of the sequence "354222143351" is 5.

**Question 1.** What is the chance that the maximum is less than 5?

> [!answer]- Answer 1
> The key is to observe that the event "the maximum is less than 5" is the same as the event "all the 12 faces are less than 5". For this to occur, each of the 12 faces has to have one of the four values 1 through 4. So
>
> $$
> P(\text{maximum is less than 5}) = \frac{4^{12}}{6^{12}}
> $$
>
> Yes, we could simplify that further, but we're not going to, for reasons that will soon become clear.

**Question 2.** What is the chance that the maximum is less than 4?

> [!answer]- Answer 2
> Nothing new here, other than replacing 5 by 4 in Question 1.
>
> $$
> P(\text{maximum is less than 4}) = \frac{3^{12}}{6^{12}}
> $$

**Question 3.** What is the chance that the maximum is equal to 4?

> [!answer]- Answer 3
> The task of writing down all the sequences in which the maximum is equal to 4 isn't pleasant. Let's see if we can use what we already know. For the maximum to be equal to 4:
>
> - The maximum has to be less than 5,
> - and it can't be less than 4.
>
> We're thinking of the set $\{4\}$ as a difference: $\{1, 2, 3, 4\} \backslash \{1, 2, 3\}$.
>
> So by the difference rule,
>
> $$
> \begin{align*}
> P(\text{maximum is equal to 4}) &= P(\text{maximum is less than 5}) - P(\text{maximum is less than 4}) \\
> &= \frac{4^{12}}{6^{12}} - \frac{3^{12}}{6^{12}}
> \end{align*}
> $$
>
> There is nothing special about 12 rolls. You can replace 12 by $n$ throughout, and the argument will go through just as above.
>
> The maximum is an example of an *extremum*, the other being the minimum.
>
> **Problem solving technique:** When you work with extrema, remember the observation we used in this example: saying that the maximum is small is the same as saying that all the elements are small. Analogously, saying the minimum is large is the same as saying that all the elements are large.

### Example 3: Second Random Digit Greater than the First
A random number generator produces two digits so that all the 100 pairs of digits are equally likely.

**Question.** What is the chance that the second digit is greater than the first?

> [!answer]- Answer
> **Method I: Partition.** Make an organized list of all the ways in which the event can happen. A good way to list the pairs in which the second digit is greater than the first is to *partition* the pairs according to the value of the first digit:
>
> - first digit 0, second 1 through 9
> - first digit 1, second 2 through 9
> - first digit 2, second 3 through 9
> - and so on, down to
> - first digit 8, second digit 9
>
> This partition makes it easy to count all the pairs in which the second digit is greater than the first: there are $9+8+7+6+5+4+3+2+1 = (9\times10)/2 = 45$ of them among the 100 possible pairs. So the answer is 0.45.
>
> **Method II: Symmetry.** Convince yourself of some symmetry: the chance that the second digit is greater than the first is the same as the chance that the first digit is greater than the second. One way to do this is to partition the second event according to the value of the second digit and notice the correspondence with the partition in Method I.
>
> So if $p = P(\text{second digit is greater than the first})$, the addition rule says
>
> $$
> \begin{align*}
> 1 &= P(\text{first digit greater than second}) + P(\text{the two are equal}) + P(\text{second digit greater than first}) \\ \\
> &= p + \frac{10}{100} + p
> \end{align*}
> $$
>
> because there are 10 pairs of equal digits: 00, 11, 22, $\ldots$, 99. Now solve for $p$:
>
> $$
> p = \frac{1 - 0.1}{2} = 0.45
> $$
> as before.
>
> It is a good idea to learn both methods. Partitions and symmetry will be used throughout this course.

*Source: Adhikari & Pitman, Data 140 Textbook, §2.2 Examples, rev 251e102.*

## 2.3 Multiplication

The main axiom of probability is about mutually exclusive events, and it turns out that we don't need any further axioms to deal with events that intersect.

![The intersection of A and B is shown in bright blue](/source-figures/d140-ch02-s03-fig1.png)

Let $A$ and $B$ be two events. The *intersection* $A \cap B$ is the event that both $A$ and $B$ occur, and is shown in bright blue in the Venn diagram on the right.

Because we will encounter intersections all the time, we'll be a little lazy in our notation: we will use $AB$ to denote the intersection and not bother writing the intersection symbol $\cap$. You will have to keep in mind that $AB$ is an event, not a product.

Here is an example that will help explain some definitions we are about to make.

### Random Draws Without Replacement
Suppose I have a little deck consisting of one red card, one green, and one blue. Suppose I shuffle the cards, draw one, shuffle the remaining two, and draw one from those. This is called *drawing two cards at random without replacement* from the deck.

A reasonable outcome space is $\Omega = \{ \text{RG, RB, GB, GR, BR, BG}\}$ in which all six elements are equally likely.

The chance that we get the green card first, followed by the red, is the chance of the event consisting of the single sequence GR:

$$
P(\{ \text{GR} \}) = \frac{\#\{\text{GR}\}}{6} = \frac{1}{6}
$$

This simple calculation contains something more interesting. Notice that

$$
P(\{ \text{GR} \}) = \frac{1}{6} = \frac{1}{3} \times \frac{1}{2}
$$

[🎥 Fractions of Fractions](https://www.youtube.com/watch?v=Nd_gWqoMah4)

### Conditional Probability

Let's try to interpret the two fractions in the product. The first factor is not hard to identify.

$$
P(\text{G comes first}) = \frac{\#\{\text{GR, GB}\}}{6} = \frac{2}{6} = \frac{1}{3}
$$

What about that second factor of $1/2$? To understand that, **look only among the pairs in which G came first**. Among these, only one gives us R as the next card. The second factor in the product is

$$
\frac{\#\{\text{GR}\}}{\#\{\text{GR, GB}\}} = \frac{1}{2}
$$

This fraction is called *the conditional probability that R comes second, given that G came first*.

It is denoted $P(\text{second card R} \mid \text{first card G})$. That's a vertical bar, not slanted.

Now our original calculation for the pair of cards can be written one card at a time:

$$
\begin{align*}
P(\{ \text{GR} \}) &= \frac{\#\{\text{GR}\}}{6} \\ \\
&= \frac{\#\{\text{GR, GB}\}}{6} \times \frac{\#\{\text{GR}\}}{\#\{\text{GR, GB}\}} \\ \\
&= P(\text{first card G}) \times P(\text{second card R} \mid \text{first card G})
\end{align*}
$$

Calculations like the one above motivate a new definition. Let $A$ and $B$ be two events. Then the *conditional probability of $B$ given $A$* is defined by the following rule.

### Division Rule
$$
P(B \mid A) = \frac{P(AB)}{P(A)}
$$

There is some abuse of notation here. "$B \mid A$" is not an event. But the notation is convenient. The entire left hand side should be read as "the probability that $B$ happens given that $A$ has happened."

The definition says: You're given that $A$ happened, so restrict your attention to the outcomes in which $A$ happens. That's your whole space now, so all chances have to be calculated relative to $P(A)$. Now what's the chance that $B$ happened as well? The answer is $\frac{P(AB)}{P(A)}$.

We are dividing by $P(A)$, and the more careful among you might be wondering what happens if $P(A) = 0$. Well, in that case we wouldn't be given that $A$ happened, because $A$ can't happen. So that's not a case we have to worry about.

[🎥 Conditional Probability](https://www.youtube.com/watch?v=YE9p2cprkOI)

> [!quiz] Quick Check
> A random number generator makes one draw at random from the 10 digits $0, 1, 2, 3, 4, 5, 6, 7, 8, 9$. Pick the correct option: Given that the number drawn is greater than 5, the chance that it is a prime number is
>
> (i) $\frac{1}{10}$ $~~~$ (ii) $\frac{1}{5}$ $~~~$ (iii) $\frac{1}{4}$
>
> > [!answer]- Answer
> > (iii)

> [!quiz] Quick Check
> In a population of students, 75% don't own a car, 10% own a car and no bike, and 15% own a car as well as a bike. Given that a randomly picked student owns a car, what is the chance that they also own a bike?
>
> > [!answer]- Answer
> > $0.6$

### Multiplication Rule
This is just a rearrangement of the definition of conditional probability, but it is perhaps the most commonly used rule of all.

Let $A$ and $B$ be two events. Then the chance that they both happen is

$$
P(AB) = P(A) \cdot P(B \mid A)
$$

Notice that the answer is "a fraction of a fraction". The chance that $A$ and $B$ both happen is *smaller* than the chance that $A$ happens – the more conditions you put on an event, the less likely it is to happen.

Since $AB \subseteq B$, you know that $P(AB)$ is smaller than $P(B)$. You also check that

$$
P(AB) = P(B) \cdot P(A \mid B)
$$

We will end this section with some quick examples. The next section contains some examples that require a little more work.

### Example 1: Two Aces in Two Cards
A standard deck consists of 52 cards of which 4 are aces. Two cards are dealt at random without replacement.

**Question 1.** What is the chance that the second card is an ace, given that the first card is an ace?

**Answer 1.** $\frac{3}{51}$ because now your deck has 51 cards of which 3 are aces.

**Question 2.** What is the chance that both cards are aces?

**Answer 2.** By the multiplication rule and Answer 1, the answer is

$$
\frac{4}{52} \cdot \frac{3}{51}
$$

**Question 3.** How would your answers to Questions 1 and 2 change if the cards were dealt *with* replacement instead?

**Answer 3.** (Who on earth deals cards with replacement? Only in a probability class ...) You're throwing the card back before pulling out the second one. Under this assumption you're drawing from exactly the same deck each time, so

$$
P(\text{second card is an ace} \mid \text{first card is an ace}) = \frac{4}{52}
$$
and the answer would have been the same no matter what the first card was. Also,

$$
P(\text{both aces}) = \frac{4}{52} \cdot \frac{4}{52}
$$

Notice that changing the nature of the randomization doesn't change *whether* you multiply chances. You're still finding the chance of an intersection, so you're going to multiply. The change in assumption just changes *what* you multiply.

### Example 2: 99-Year-Olds
According to Census estimates that you saw in Data 8, the population of the United States in 2014 was 318,857,056. There were 9,037 99-year-old men, and 32,791 99-year-old women.

**Question.** Suppose you picked one person at random from the US population in 2014, and that person was 99 years old. Given this information, what is the chance that the person was female?

**Answer.** The natural answer is the percent of women among 99-year-olds:

$$
\frac{32791}{32791 + 9037} = 78.4\%
$$

This is consistent with the definition of conditional probability, that says you should calculate

$$
\begin{align*}
P(\text{woman} \mid \text{99 years old}) &=
\frac{P(\text{woman and 99 years old})}{P(\text{99 years old})} \\ \\
&= \frac{32791\big/318857056}{(32791 + 9037)\big/318857056} \\ \\
&= \frac{32791}{32791 + 9037} = 78.4\%
\end{align*}
$$

The overall US population figure isn't needed; it cancels out. This is an important observation about conditioning. When you're sampling at random and you know that your selection is in a specific subgroup, the numbers within that subgroup are all that matters.

Given an age of 99 years, the person is almost four times more likely to be female than male. But as you saw in Data 8, among our youngest residents – the newborns – there are more males than females.

*Source: Adhikari & Pitman, Data 140 Textbook, §2.3 Multiplication, rev 251e102.*

## 2.4 More Examples

Just a plus rule and a times rule – that's all it takes to get going. Here are some examples of standard problem solving techniques.

### Example 1: A Fundamental Method – Start by Partitioning
A box contains 6 dark chocolates and 4 milk chocolates. I pick two at random without replacement.

**Question.** What is the chance that I get one of each kind?

> [!answer]- Answer
> You will have noticed that the problem doesn't specify whether the dark has to come first, or the milk. Either could happen. So list the distinct ways the event can happen, that is, partition the event:
> - first dark then milk: chance $(6/10)\cdot(4/9)$ by the multiplication rule
> - first milk then dark: chance $(4/10)\cdot(6/9)$
>
> (Aha! The two terms are equal! Get ready for many more such symmetries in sampling without replacement.)
>
> Now add the chances of the two bits. The answer is $2\cdot(6/10)\cdot(4/9)$.
>
> This method should become as natural as breathing. You should also redo the problem under the unnatural assumption that the chocolates are drawn with replacement, to see what changes and what stays the same.

### Example 2: Polya's Urn Scheme
An urn contains $b$ black balls and $w$ white balls. A ball is drawn at random, and then replaced in the urn along with $d$ more balls of its color. Then a ball is drawn at random from the urn.

**Question 1.** What is the chance that the first ball drawn is black?

> [!answer]- Answer 1
> Not much effort required.
>
> $$
> P(\text{first ball black}) = \frac{b}{b+w}
> $$

**Question 2.** What is the chance that the second ball drawn is black?

> [!answer]- Answer 2
> Your mind goes naturally to what the first ball was, so partition according to the color of that one, and add. The fundamental method strikes again.
>
> $$
> \begin{align*}
> P(\text{second ball black}) &= P(WB) + P(BB) \\ \\
> &= \frac{w}{b+w} \cdot \frac{b}{b+w+d} ~+~ \frac{b}{b+w} \cdot \frac{b+d}{b+w+d} \\ \\
> &= \frac{wb + b^2 + bd}{(b+w)(b+w+d)} \\ \\
> &= \frac{b(b+w+d)}{(b+w)(b+w+d)} \\ \\
> &= \frac{b}{b+w}
> \end{align*}
> $$
>
> That's the same as the chance that the first ball is black, no matter what $d$ is. This scheme is interesting!

**Question 3.** What is the chance that the second ball drawn is black, given that the first one drawn was black?

> [!answer]- Answer 3
> We already used this in the calculation above. Conditional probabilities "going forwards in time" can often just be read off the information in the question, as in this case:
>
> $$
> P(\text{second ball black} \mid \text{first ball black}) =
> \frac{b+d}{b+w+d}
> $$

**Question 4.** What is the chance that the first ball drawn is black, given that the second one drawn was black?

> [!answer]- Answer 4
> This kind of "going back in time" conditional probability isn't easy to just read off. **This is where the division rule comes in.**
>
> $$
> \begin{align*}
> P(\text{first ball black} \mid \text{second ball black}) &=
> \frac{P(BB)}{P(\text{second ball black})} \\ \\
> &= \frac{\frac{b}{b+w} \cdot \frac{b+d}{b+w+d}}{\frac{b}{b+w}} \\ \\
> &= \frac{b+d}{b+w+d}
> \end{align*}
> $$
>
> This one does depend on $d$, but it's the same as Answer 3. Forwards and backwards don't seem to make a difference.
>
> Now you begin to see why this scheme carries the name of its renowned originator [George Polya](https://en.wikipedia.org/wiki/George_Pólya) (1887-1985). You can keep repeating the scheme – replace the drawn ball with another $d$ balls of its color, and draw again – to get a *process* with beautiful and useful properties for updating opinions as data comes in. We'll see that later in the course.

*Source: Adhikari & Pitman, Data 140 Textbook, §2.4 More Examples, rev 251e102.*

## 2.5 Updating Probabilities

Data changes minds. We might start out with a set of assumptions about how the world works, but as we gather more data, we may have to update our opinions based on what we see in the data.

Opinions can be reflected by probabilities, and these too can be updated as information comes in. In this section we will set up a method of updating probabilities given some data. We will start with an example and then we will state the method in greater generality.

### Example: True Positives
In a population there is a rare disease: only 0.4% of the people have it. There is a laboratory test for the disease that has a 99% chance of returning a positive result when run on a person that has the disease. When run on someone who doesn't have the disease, it has a 99.5% chance of returning a negative result. So overall, it's a pretty good test.

One person is picked at random from this population. Given that the person tests positive, what is the chance that the person has the disease?

Here is the tree diagram like the ones we drew in Data 8, to summarize the information in the problem.

![rare disease tree diagram](/source-figures/d140-ch02-s05-fig1.png)

To solve the problem, we will use the division rule. Let $D$ be the event that the patient has the disease, and, with some abuse of math notation, let $+$ be the event that the patient tests positive. Then what we're looking for is $P(D \mid +)$. By the division rule,

$$
P(D \mid + ) = \frac{P(D \text{ and } +)}{P(+)}
= \frac{0.004 \cdot 0.99}{0.004 \cdot 0.99 + 0.996 \cdot 0.005}
= 44.3\%
$$

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses datascience.\nimport numpy as np\n\n(0.004 * 0.99) / (0.004 * 0.99 + 0.996 * 0.005)", "output": "0.44295302013422816", "figure": null, "page": "d140-ch02-calculating-chances/2.5"}
```

### Bayes' Rule
In general, if the entire outcome space can be partitioned into events $A_1, A_2 \ldots , A_n$, and $B$ is an event of positive probability, then for each $i$,

$$
\begin{align*}
P(A_i \mid B) &= \frac{P(A_iB)}{P(B)} ~~~~ \text{(division rule)} \\ \\
&= \frac{P(A_iB)}{\sum_{j=1}^n P(A_j B)} ~~~~ \text{(the }A_j\text{'s partition the whole space)} \\ \\
&= \frac{P(A_i)P(B \mid A_i)}{\sum_{j=1}^n P(A_j)P(B \mid A_j)} ~~~~
\text{(multiplication rule)}
\end{align*}
$$

This calculation, called Bayes' Rule, is an application of the division rule in a setting where the events $A_1, A_2, \ldots , A_n$ can be thought of as the results of an "earlier" stage of an experiment and $B$ the result of a "later" stage. The calculation allows us to find "backwards in time" conditional chances of an earlier event given a later one, by writing the chance in terms of the "forwards in time" conditional chances of the later event given the earlier ones.

> [!quiz] Quick Check
> You have three coins in a box. One is fair. One is biased towards heads and lands heads with chance 80%. The third is biased towards tails and lands heads with chance 10%. You pick a coin from the box at random and flip it. Given that it lands heads, what is the chance the coin is fair?
>
> > [!answer]- Answer
> > $\frac{5}{14}$

### The Effect of the Prior
Let's take a closer look at the numerical value of the answer we got in our example. It's a bit disconcerting. It says that even though the person has tested positive, there is less than 50% chance they have the disease. That seems strange, as the accuracy rates of the test are quite high.

This is not a fault of the test or of Bayes' Rule. It's due to our premise that the person "is picked at random from the population." The disease is so rare that the proportion of people who have the disease and test positive is actually a bit smaller than the people who don't have the disease and get a bad test result. This explains why the answer for a randomly picked person is less than 50%.

But people who go to get tested for a disease usually do so because they or their doctors think they should. And in that case they are no longer "randomly picked" members of the population.

For such a person, we have to rethink our assumptions about randomness. If a person thinks they might have the disease, then their subjective probability of having the disease should be larger than the probability for a random member of the population. Let's take the following steps to see how much difference the prior makes.

- We will change the "prior probability" of disease from 0.004 to other values; the prior probability of "no disease" will change correspondingly.
- We will leave the test accuracy rates unchanged.
- We will observe the changes in the "posterior probability" of disease given that the person tested positive, for different values of the prior.

```py-cell
{"n": 2, "code": "prior = np.array([0.004, 0.01, 0.05, 0.1, 0.5])\nposterior = (prior * 0.99) / (prior * 0.99 + (1 - prior) * 0.005)\nprint(\"Prior P(D)  Posterior P(D|+)\")\nfor p, q in zip(prior, posterior):\n    print(f\"{p:<12g}{q:.9f}\")", "output": "Prior P(D)  Posterior P(D|+)\n0.004       0.442953020\n0.01        0.666666667\n0.05        0.912442396\n0.1         0.956521739\n0.5         0.994974874", "figure": null, "page": "d140-ch02-calculating-chances/2.5"}
```

The table shows that the posterior chance that the person has the disease, given that they tested positive, depends heavily on the prior. For example, if the person thinks they even have a 10% chance of the disease, then, given that they test positive, their probability of having the disease gets updated to over 95%.

*Source: Adhikari & Pitman, Data 140 Textbook, §2.5 Updating Probabilities, rev 251e102.*

## 2.6 Exercises

> [!quiz] Exercise 1
> Often, the axioms and rules derived in Sections [2.1](study-material:d140-ch02-calculating-chances/theory#2-1-addition) and [2.3](study-material:d140-ch02-calculating-chances/theory#2-3-multiplication) can be combined in different ways to find the same probability.
>
> (a) Derive the *inclusion-exclusion formula* for two events:
>
> For any two events $A$ and $B$, $P(A \cup B) ~ = ~ P(A) + P(B) - P(AB)$.
>
> The formula's name reflects the fact that you include the chance of each event and then exclude the chance of the intersection.
>
> (b) A die is rolled twice. Find the chance that at least one of the rolls shows six spots, in each of the three ways below.
>
> (i) By listing the outcomes and counting how many are in the event in question
>
> (ii) By using Part (a)
>
> (iii) By the complement rule

> [!quiz] Exercise 2
> Cell phone use is spreading widely but in many places there is still a divide. For example, among adults in India in 2018,
>
> - 30% did not own a cell phone
> - 17% were non-users in that they neither owned nor shared a cell phone
> - Among the non-users, 31% said they would like to get a cell phone in the future
>
> Suppose you picked an adult at random in India in 2018.
>
> (a) What is the chance that the selected person was a non-user who didn't say they would like to get a cell phone in the future?
>
> (b) Given that the selected person didn't own a cell phone, what is the chance that they shared one?

> [!quiz] Exercise 3
> A True/False test consists of 25 questions. A student knows the answers to 18 of the questions. The remaining 7 answers they guess at random by tossing a fair coin each time. If it lands heads they answer True and if it lands tails they answer False.
>
> One of the 25 questions is picked at random. Given that the student got the right answer, what is the chance that they knew the answer?

> [!quiz] Exercise 4
> A poker hand is 5 cards dealt at random without replacement from a standard deck of 52 cards.
>
> (a) How many 5-card poker hands are there?
>
> (b) I play poker two times. Make the reasonable assumption that the hand I get the second time is unaffected by the first. What is the chance I get the same hand both times?

> [!quiz] Exercise 5
> There are three boxes, each with two drawers. Box 1 has a gold coin in each drawer and Box 2 has a silver coin in each drawer. Box 3 has a silver coin in one drawer and a gold coin in the other. One box is chosen at random, and then a drawer is chosen at random from the box. Find the probability that Box 1 is chosen, given that the chosen drawer yields a gold coin.

> [!quiz] Exercise 6
> A standard deck consists of 13 cards in each of 4 suits: clubs, spades, hearts, diamonds. Four cards are dealt at random without replacement from the 52 cards. Find the chance that at least one of the suits doesn't appear.

> [!quiz] Exercise 7
> A procedure for estimating a parameter is based on random sampling and has a 95% chance of producing a good estimate. Suppose I run this procedure $n$ times such that the results of all the different runs have no effect on each other.
>
> (a) What is the chance that at least one of the $n$ estimates is not good?
>
> (b) About how big does $n$ have to be for the chance in Part (a) to be 50%?

> [!quiz] Exercise 8
> I have two dice. Die I has 1 red face and 5 blue faces. Die II has 3 red faces and 3 blue faces. I pick one of the dice at random and roll it twice.
>
> (a) What is the chance that I roll Die II?
>
> (b) Given that I see both colors, is the chance that I rolled Die II the same as the answer to (a), greater than the answer to (a), or less than the answer to (a)? Without calculation, pick the correct option and explain your choice.
>
> (c) Now do the calculation. Given that I saw both colors, what is the chance that I rolled Die II? Is your numerical answer consistent with your answer to (b)?
>
> (d) What is the chance that I see a red face on the first roll?
>
> (e) What is the chance that I see a blue face on the second roll?
>
> (f) True or false (explain):
>
> $$
> \begin{align*}
> &P(\text{red on the first roll and blue on the second roll}) \\
> &= P(\text{red on the first roll}) \times P(\text{blue on the second roll})
> \end{align*}
> $$

> [!quiz] Exercise 9
> Assume the additivity axiom $P(A \cup B) = P(A) + P(B)$ if $A$ and $B$ are mutually exclusive. Show by induction that for integers $n \ge 1$,
>
> $$
> P(\cup_{i=1}^n A_i) ~ = ~ \sum_{i=1}^n P(A_i) ~~~ \text{if }  A_1, A_2, \ldots, A_n \text{ are mutually exclusive}
> $$

> [!quiz] Exercise 10
> The multiplication rules says $P(AB) = P(A)P(B \mid A)$. Show by induction that for integers $n \ge 1$,
>
> $$
> P(A_1A_2 \cdots A_n) ~ = ~ P(A_1)P(A_2 \mid A_1)P(A_3 \mid A_1A_2) \cdots P(A_n \mid A_1A_2 \cdots A_{n-1})
> $$

> [!quiz] Exercise 11
> Eight rooks are placed at positions sampled randomly without replacement on an $8\times8$ chessboard. Two rooks attack each other if they are in the same row or in the same column. What is the probability that none of them attacks any of the others?

> [!quiz] Exercise 12
> The Statistics Department used to have a “birthday cake” tradition: once a month, there would be a cake to celebrate the birthdays of all department members whose birthdays were in that month. Suppose this tradition continues and suppose the department has $n$ members. Assume that each member’s birthday is equally likely to be one of the 12 months of the year, independently of all others.
>
> Consider one calendar year (January through December), starting in January.
>
> (a) What is the probability that no birthday cake will be needed after September?
>
> (b) What is the probability that there will be birthday cake in September but not after that?

> [!quiz] Exercise 13
> Down's Syndrome is a chromosomal disorder (a type of unusual genetic condition) that is associated with maternal age: older mothers are more likely to have babies with this syndrome than younger mothers are. The authors of an article on this syndrome in the US define "births to older mothers" as births in which the mother's age is at least 35 years, and "births to younger mothers" as births in which the mother is younger than 35. The authors make three statements about births in the population they studied.
>
> - 1 in 700 babies is born with Down's Syndrome.
> - Among births to **older** mothers, Down's Syndrome appears more 4 times more frequently than it does among births to younger mothers.
> - Among births with Down's Syndrome, **younger** mothers appear 4 times more frequently than older mothers.
>
> (a) Use the results of this chapter to explain why the last two statements don't contradict each other.
>
> (b) If possible, find the proportion of births to older mothers in this population. If this is not possible, explain why not.
>
> (c) If possible, find the proportion older mothers among births without Down's Syndrome.

> [!quiz] Exercise 14
> I toss $n$ coins. You toss $n+1$ coins. What is the chance that you get more heads than I do?
>
> [Hint: You don't need any "$n$ choose $k$"s for this. [Example 2.2.3](https://data140.org/textbook/content/chapter-02/examples/#example-3-second-random-digit-greater-than-the-first) has a helpful idea.]

*Source: Adhikari & Pitman, Data 140 Textbook, §2.6 Exercises, rev 251e102.*
