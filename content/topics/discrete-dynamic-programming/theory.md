# States and dynamic programming

## Memoization and evaluation order

Identify subproblems that can recur during a recursive computation. Specify the arguments that determine each subproblem, the base cases, and the recurrence using smaller subproblems. Memoization stores each computed value and reuses it on later calls with the same arguments. Bottom-up evaluation computes the same values in an order in which dependencies have already been evaluated.

For Fibonacci numbers with $F_1=F_2=1$, the value of $F_k$ depends on $F_{k-1}$ and $F_{k-2}$, so the index $k$ is the state and increasing order of $k$ works. In general the dependency graph determines an order. The running time is the sum, over computed subproblems, of the work for each subproblem excluding recursive evaluations already counted elsewhere.

*Source: MIT 6.006, Fall 2011, Lecture 19: Dynamic Programming I, Memoized and bottom-up DP, and DAG view of subproblems; PDF pp. 2, 3, 4, 5.* [Original source](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/b6d4083131dd16e7d97f56d04b6e858f_MIT6_006F11_lec19.pdf).
