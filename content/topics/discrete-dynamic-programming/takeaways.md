> [!steps] Specifying a dynamic program
> Identify subproblems that can recur during a recursive computation and specify:
> 1. **State:** the arguments determining each subproblem.
> 2. **Base cases:** values known directly.
> 3. **Recurrence:** each subproblem in terms of smaller subproblems.

> [!definition] Memoization vs. bottom-up evaluation
> - **Memoization:** stores each computed value and reuses it on later calls with the same arguments.
> - **Bottom-up evaluation:** computes the same values in an order where all dependencies have already been evaluated.

> [!tip] Dependency order
> The subproblem dependency graph determines a valid evaluation order.
> - *Fibonacci example:* with $F_1 = F_2 = 1$, $F_k$ depends on $F_{k-1}$ and $F_{k-2}$, so state $k$ is evaluated in increasing order.

> [!formula] Running time
> Sum the work over all computed subproblems, excluding recursive evaluations already counted elsewhere:
> $$
> \text{Total time} = \sum_{\text{computed subproblems}} \bigl(\text{non-recursive work per subproblem}\bigr)
> $$
