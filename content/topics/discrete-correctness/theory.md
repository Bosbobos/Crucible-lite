# Invariants, correctness and termination

## Reachability and partial correctness

An invariant is a predicate on states that is preserved by every transition from a state satisfying it. Show that it holds initially. Induction on the number of transitions then shows that it holds in all reachable states.

To establish partial correctness, combine the invariant at termination with the exit condition to derive the required output property. This proves the output property whenever a terminal state is reached.

*Source: MIT 6.042J, Fall 2005, Week 7: State Machines, Invariants and Termination, §2, Definition 2.1 and Theorem 2.2, and §3.1; PDF pp. 3, 5.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/9ecca71877aba37f609292c8ff94d44e_ln7.pdf).

## Termination by a decreasing quantity

Assign a nonnegative integer to each reachable state so that it strictly decreases at every transition. From a state with value $m$, at most $m$ such transitions are possible. This establishes termination. Together with partial correctness it establishes that the process finishes and gives the required result.

In Euclid's algorithm the second operand $y$ is such a quantity, because in a nonterminal step it is replaced by $x\bmod y$, which lies between zero and $y-1$.

*Source: MIT 6.042J, Fall 2005, Week 7: State Machines, Invariants and Termination, §§3.2.2 and 4, Theorem 4.2 and Corollary 4.3; PDF pp. 6, 8.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/9ecca71877aba37f609292c8ff94d44e_ln7.pdf).
