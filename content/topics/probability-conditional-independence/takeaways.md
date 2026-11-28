> [!definition] Conditional independence given an event
> For an event $E$ with $P(E)>0$, events $A$ and $B$ are **conditionally independent given $E$** when:
> $$
> P(A\cap B\mid E) = P(A\mid E)P(B\mid E)
> $$

> [!theorem] Neither direction implies the other
> - **Conditional $\not\Rightarrow$ unconditional (coin mixture):** selecting one coin (fair or $3/4$ Heads) and tossing it repeatedly makes tosses conditionally independent given the coin's identity, yet observing Heads updates the coin probabilities and the prediction for the next toss.
> - **Unconditional $\not\Rightarrow$ conditional (Alice & Bob calling):** Alice and Bob decide independently whether to call, yet given the phone rang and Alice did not call, Bob must have called—conditioning on the ring destroys independence.

> [!trap] Always track the conditioning event
> Conditioning on an event $E$ ($P(E)>0$) can either create or destroy independence; always keep track of what is conditioned on.
