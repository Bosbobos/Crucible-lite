> [!definition] Propositions & connectives
> A **proposition** is a statement with a truth value.
>
> | Connective | Truth condition |
> |---|---|
> | $P \land Q$ | True when both $P$ and $Q$ are true |
> | $P \lor Q$ | True when at least one of $P, Q$ is true |
> | $P \Rightarrow Q$ | False when $P$ is true and $Q$ is false |

> [!definition] Predicates & quantifiers
> A **predicate** becomes a proposition once its arguments are specified. Over a domain $D$:
> $$
> \begin{gathered}
> \forall x\,P(x) \quad\text{asserts } P(x) \text{ holds for every } x \in D \\[4pt]
> \exists x\,P(x) \quad\text{asserts some } x \in D \text{ makes } P(x) \text{ true}
> \end{gathered}
> $$

> [!steps] Proving validity of an implication
> To establish that an implication between predicate formulas is valid:
> 1. Take an **arbitrary** domain and interpretation.
> 2. Derive the conclusion under the hypothesis.

> [!tip] Refuting validity by countermodel
> To refute validity, exhibit **one** domain and interpretation (a **countermodel**) in which the hypothesis is true and the conclusion is false.
