> [!steps] First-step recurrence recipe
> 1. Choose a **state** that determines the remaining problem and assign a success probability to each starting state.
> 2. **Condition on the possible first moves** and combine the resulting state probabilities via the law of total probability.
> 3. Read off **boundary values** from states where the outcome has already been decided.

> [!formula] Gambler's ruin recurrence
> With wealth $i$, total wealth $N$, and one-step moves to $i+1$ (prob. $p$) or $i-1$ (prob. $q=1-p$), the probability $p_i$ of reaching $N$ before $0$ satisfies:
> $$
> \begin{gathered}
> p_i = p\,p_{i+1} + q\,p_{i-1} \qquad (1\le i<N) \\[4pt]
> p_0 = 0, \qquad p_N = 1
> \end{gathered}
> $$

> [!theorem] Characteristic roots & fair-game solution
> For $0<p<1$, the characteristic polynomial has roots $1$ and $q/p$. In the fair case, the root $1$ is repeated, so the general solution is affine in $i$ and the boundary values give:
> $$
> p_i = \frac{i}{N}
> $$
