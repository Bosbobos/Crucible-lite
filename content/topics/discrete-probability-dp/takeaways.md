> [!definition] State retaining necessary history
> The current state must supply all information needed to predict the next state.
> - *Weather example:* when tomorrow depends on today and yesterday, retain the ordered pair of the last two days as states $(R,R), (R,S), (S,R), (S,S)$ to obtain a Markov chain (e.g., after $(R,R)$ the next state is $(R,S)$ with probability $1$).

> [!definition] Transition matrix
> For one-step transition matrix $Q = (q_{ij})$, each row lists the transition probabilities from state $i$ and sums to $1$:
> $$
> q_{ij} = P(X_{t+1} = j \mid X_t = i), \qquad \sum_j q_{ij} = 1
> $$

> [!formula] Layer-by-layer propagation
> Starting from an initial row vector $u_0$ (all mass on a known initial state), propagate probabilities one step at a time:
> $$
> \begin{gathered}
> u_{t+1}(j) = \sum_i u_t(i)\,q_{ij} \\[4pt]
> u_{t+1} = u_t Q, \qquad u_t = u_0 Q^t \quad (\text{fixed } Q)
> \end{gathered}
> $$
> Each update sums disjoint cases indexed by the previous state and remains a probability distribution because every row of $Q$ sums to $1$.

> [!trap] Row-vector convention & fixed matrix
> - Distribution vectors $u_t$ are **row vectors** multiplying $Q$ on the left ($u_{t+1} = u_t Q$), matching rows summing to $1$.
> - The power form $u_t = u_0 Q^t$ requires a **fixed** transition matrix $Q$.
