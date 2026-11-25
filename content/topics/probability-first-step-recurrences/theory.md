# First-step probability recurrences

## States, first steps and boundary values

Choose a state that determines the remaining problem and write a success probability for each starting state. Condition on the possible first moves and combine the probabilities from the resulting states using the law of total probability. States where the outcome has already been decided supply boundary values.

In gambler's ruin, with wealth $i$ and total wealth $N$, one step goes to $i+1$ with probability $p$ and to $i-1$ with probability $q=1-p$. The probability $p_i$ of reaching $N$ before $0$ satisfies
$$
p_i=p\,p_{i+1}+q\,p_{i-1}\quad(1\le i<N),\qquad p_0=0,\qquad p_N=1.
$$
For $0<p<1$, the characteristic polynomial has roots $1$ and $q/p$. In the fair case the root $1$ is repeated, and the general solution is affine in $i$. The boundary values then give $p_i=i/N$.

*Source: Joseph K. Blitzstein and Jessica Hwang, Introduction to Probability, 1st ed., §2.7, Example 2.7.3 (Gambler’s ruin), pp. 64, 65; PDF pp. 82, 83.*
