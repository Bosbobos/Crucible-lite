> [!definition] Conditional probability
> For events $A$ and $B$ with $P(B)>0$:
> $$
> P(A\mid B) = \frac{P(A\cap B)}{P(B)}
> $$
> $P(A)$ is the **prior** probability and $P(A\mid B)$ is the **posterior** probability given evidence $B$.

> [!formula] Multiplication rule, Bayes' rule & total probability
> For events with positive conditioning probabilities:
> $$
> \begin{gathered}
> P(A\cap B) = P(B)P(A\mid B) = P(A)P(B\mid A) \\[4pt]
> P(A_1,\ldots,A_n) = P(A_1)P(A_2\mid A_1)\cdots P(A_n\mid A_1,\ldots,A_{n-1}) \\[4pt]
> P(A\mid B) = \frac{P(B\mid A)P(A)}{P(B)}
> \end{gathered}
> $$
> If $A_1,\ldots,A_n$ partition $S$ with $P(A_i)>0$ for every $i$ (**law of total probability**):
> $$
> P(B) = \sum_{i=1}^{n} P(B\mid A_i)P(A_i)
> $$

> [!formula] Odds & odds form of Bayes' rule
> With positive denominators, posterior odds equal prior odds times the likelihood ratio:
> $$
> \begin{gathered}
> \operatorname{odds}(A) = \frac{P(A)}{P(A^c)}, \qquad P(A) = \frac{\operatorname{odds}(A)}{1+\operatorname{odds}(A)} \\[6pt]
> \frac{P(A\mid B)}{P(A^c\mid B)} = \frac{P(B\mid A)}{P(B\mid A^c)}\,\frac{P(A)}{P(A^c)}
> \end{gathered}
> $$

> [!definition] Independence of events
> Events $A$ and $B$ are **independent** if:
> $$
> P(A\cap B) = P(A)P(B)
> $$
> - When $P(A),P(B)>0$, this is equivalent to $P(A\mid B)=P(A)$ (and $P(B\mid A)=P(B)$).
> - Independence of $A,B$ implies independence of $(A,B^c)$, $(A^c,B)$, and $(A^c,B^c)$.
> - Three events $A,B,C$ are **independent** iff all three pairwise factorizations and $P(A\cap B\cap C)=P(A)P(B)P(C)$ hold.

> [!steps] First-step analysis & Gambler's ruin
> For recursive experiments, condition on the first step and apply total probability. In **Gambler's ruin** ($0<p<1$, $q=1-p$, $1\le i\le N-1$, $p_0=0$, $p_N=1$):
> $$
> \begin{gathered}
> p_i = p\,p_{i+1} + q\,p_{i-1} \\[6pt]
> p_i = \begin{cases}
> \dfrac{1-(q/p)^i}{1-(q/p)^N}, & p\ne 1/2, \\[8pt]
> \dfrac{i}{N}, & p=1/2.
> \end{cases}
> \end{gathered}
> $$

> [!trap] Conditioning & independence pitfalls
> - **No event $A\mid B$:** conditioning reflects information, not causation or chronology.
> - **Prior vs. posterior:** observing $A$ makes $P(A\mid A)=1$, not $P(A)=1$.
> - **Disjoint $\ne$ independent:** disjoint events are independent only if at least one has probability $0$.
> - **Pairwise $\not\Rightarrow$ mutual:** pairwise independence of $A,B,C$ does not imply independence.
