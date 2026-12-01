> [!summary] Key takeaways
> - **Well Ordering Principle:** To prove $\forall n \in \mathbb{N},\; P(n)$, define counterexamples $C ::= \{n \in \mathbb{N} \mid \text{NOT}(P(n))\}$, assume $C \neq \emptyset$, pick its minimum $n_0$, and reach a contradiction—either directly or by constructing $n' \in C$ with $n' < n_0$.
> - **Invariant Principle:** Find a predicate $P$ true at $q_0$ and preserved across every transition ($P(q) \land q \to r \implies P(r)$); any target state violating $P$ is unreachable. Do not confuse this with $\text{NOT}(P)$ being invariant.
> - **Pigeonhole Principle:** Always name pigeons $A$, holes $B$, and total map $f: A \to B$. Under $|A| > k|B|$, some hole receives at least $k+1$ pigeons; e.g., $n+1$ numbers from $\{1, \dots, 2n\}$ share an odd part $m \in \{1, 3, \dots, 2n-1\}$.
> - **Extremal element in tournaments:** Taking a vertex $u$ of maximum out-degree yields a king chicken—every rival either loses to $u$ or loses to some vertex beaten by $u$.
