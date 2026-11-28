> [!definition] Invariant
> A predicate on states that is preserved by every transition from a state satisfying it.

> [!theorem] Reachability & partial correctness
> - **Reachability:** if an invariant holds initially, induction on the number of transitions establishes that it holds in all reachable states.
> - **Partial correctness:** combining the invariant at termination with the exit condition derives the required output property whenever a terminal state is reached.

> [!theorem] Termination by a decreasing quantity
> - Assign a nonnegative integer to each reachable state that **strictly decreases** at every transition.
> - From a state with value $m$, at most $m$ transitions are possible, proving termination.
> - Combined with partial correctness, the process finishes and produces the required result.

> [!tip] Euclid's algorithm termination
> The second operand $y$ is a nonnegative integer that strictly decreases at every nonterminal step:
> $$
> y \;\longmapsto\; x \bmod y, \qquad 0 \le x \bmod y \le y - 1
> $$
