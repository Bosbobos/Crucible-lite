# Propositions, predicates, and proofs

## Propositions and truth values

A proposition is a statement with a truth value. The conjunction $P\land Q$ is true when both propositions are true. The disjunction $P\lor Q$ is true when at least one is true. The implication $P\Rightarrow Q$ is false in the case that $P$ is true and $Q$ is false.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §1.1 and §§3.1.1–3.1.3; PDF pp. 13, 56, 57, 58.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## Quantifiers and countermodels

A predicate becomes a proposition when its arguments are specified. In a domain $D$, $\forall x\,P(x)$ asserts that $P(x)$ holds for every $x\in D$, while $\exists x\,P(x)$ asserts that some $x\in D$ makes $P(x)$ true. To establish that an implication between predicate formulas is valid, consider an arbitrary domain and interpretation and derive the conclusion under the hypothesis. To refute validity, exhibit one domain and interpretation in which the hypothesis is true and the conclusion is false. Such an interpretation is a countermodel.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §§3.6.1 and 3.6.6; PDF pp. 72, 73, 75, 76.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).
