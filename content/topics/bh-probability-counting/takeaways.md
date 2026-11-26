> [!definition] Sample space & events
> - **Sample space** $S$: set of all possible outcomes (finite, countably infinite, or uncountably infinite).
> - **Event** $A \subseteq S$: a subset of outcomes.
>
> | English | Sets |
> |---|---|
> | $A$ or $B$ (inclusive) | $A \cup B$ |
> | $A$ and $B$ | $A \cap B$ |
> | not $A$ | $A^c$ |
> | $A$ implies $B$ | $A \subseteq B$ |
> | mutually exclusive (disjoint) | $A \cap B = \varnothing$ |

> [!formula] Naive probability
> For a finite sample space $S$ of **equally likely** outcomes:
> $$
> P_{\mathrm{naive}}(A) = \frac{|A|}{|S|}
> $$

> [!trap] Before you count
> - **Check equal likelihood** before using $P_{\mathrm{naive}}(A) = |A|/|S|$.
> - **Label objects** instead of treating them as indistinguishable (e.g., two dice $(5,6)$ vs. $(6,5)$).
> - **Overcounting:** divide by $c$ **only** when every possibility is counted the exact same number of times $c$.

> [!formula] Multiplication rule, sampling & binomial coefficients
> If Experiment $A$ has $a$ outcomes and Experiment $B$ has $b$ outcomes for each outcome of $A$, the compound experiment has $ab$ outcomes.
>
> | $k$ choices from $n$ objects | Formula | Condition |
> |---|---|---|
> | Ordered, with replacement | $n^k$ | — |
> | Ordered, without replacement | $n(n-1)\cdots(n-k+1)$ | $k \le n$ ($0$ if $k > n$) |
> | Permutations ($k = n$) | $n!$ | $0! = 1$ |
> | Unordered subsets ($k$-subsets) | $\displaystyle\binom{n}{k} = \frac{n!}{(n-k)!\,k!}$ | $k \le n$ ($0$ if $k > n$) |

> [!definition] Probability axioms
> A probability function $P$ assigns each event $A \subseteq S$ a number in $[0,1]$ such that:
> $$
> P(\varnothing) = 0, \qquad P(S) = 1
> $$
> $$
> P\!\left(\bigcup_{j=1}^{\infty} A_j\right) = \sum_{j=1}^{\infty} P(A_j) \qquad \text{for disjoint } A_1, A_2, \ldots
> $$

> [!theorem] Basic properties
> For any events $A$ and $B$:
> $$
> \begin{gathered}
> P(A^c) = 1 - P(A) \\[4pt]
> A \subseteq B \implies P(A) \le P(B) \\[4pt]
> P(A \cup B) = P(A) + P(B) - P(A \cap B)
> \end{gathered}
> $$

> [!formula] Inclusion–exclusion
> For any events $A_1, \ldots, A_n$:
> $$
> \begin{gathered}
> P\!\left(\bigcup_{i=1}^{n} A_i\right) = \sum_i P(A_i) - \sum_{i<j} P(A_i \cap A_j) \\[4pt]
> {} + \sum_{i<j<k} P(A_i \cap A_j \cap A_k) - \cdots + (-1)^{n+1} P(A_1 \cap \cdots \cap A_n)
> \end{gathered}
> $$
