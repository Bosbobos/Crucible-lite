# Probability propagation over states

## A state that retains the necessary history

The current state must supply the information needed to predict the next state. In the weather example, tomorrow's distribution depends on both today and yesterday. To obtain a Markov chain, retain the ordered pair of the last two days' weather. Thus the states are $(R,R),(R,S),(S,R),(S,S)$. For example, after $(R,R)$ the next day must be sunny, so the next state is $(R,S)$ with probability one. Each row of the transition matrix describes the probabilities of the possible one-step moves from its state.

*Source: Joseph K. Blitzstein and Jessica Hwang, Introduction to Probability, 1st ed., §11.1, Markov property and transition matrix, Weather example, pp. 460, 461; PDF pp. 478, 479.*

## Computing each layer from the previous one

Put the initial probabilities in a row vector $u_0$. For a known initial state this vector puts all mass on that state. With $q_{ij}=P(X_{t+1}=j\mid X_t=i)$, the total probability of reaching $j$ in the next step is
$$
u_{t+1}(j)=\sum_i u_t(i)q_{ij}.
$$
This adds the probability weights of disjoint cases indexed by the previous state. Each row of $Q=(q_{ij})$ sums to one, so each new layer is again a probability distribution. In matrix form $u_{t+1}=u_tQ$ and, for a fixed transition matrix, $u_t=u_0Q^t$.

*Source: Joseph K. Blitzstein and Jessica Hwang, Introduction to Probability, 1st ed., §11.1, Definition 11.1.2 and Proposition 11.1.6, pp. 460, 462, 463, 464; PDF pp. 478, 480, 481, 482.*
