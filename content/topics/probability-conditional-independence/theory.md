# Conditional independence and mixtures

## Independence given an event

For an event $E$ of positive probability, events $A$ and $B$ are conditionally independent given $E$ when
$$
P(A\cap B\mid E)=P(A\mid E)P(B\mid E).
$$

In Example 2.5.9 a single coin is selected and then tossed repeatedly. Given the identity of the coin the tosses are independent. If one coin is fair and the other has Heads probability $3/4$, seeing Heads changes the probabilities assigned to the two coins and hence the prediction for the next toss.

In Example 2.5.10 Alice and Bob decide independently whether to call. Given that the phone rang and Alice did not call, Bob must have called. Given just that the phone rang, either caller is possible. Conditioning on the ring can thus destroy independence.

*Source: Joseph K. Blitzstein and Jessica Hwang, Introduction to Probability, 1st ed., §2.5, Definition 2.5.7 and Examples 2.5.9–2.5.10, pp. 58; PDF pp. 76.*
