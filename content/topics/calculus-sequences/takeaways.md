> [!theorem] Monotone convergence
> A monotonic sequence converges **if and only if** it is bounded:
> $$
> \begin{gathered}
> \text{Increasing } \bigl(f(n) \le f(n+1)\bigr) \implies \lim_{n \to \infty} f(n) = \sup\{f(n) : n \ge 1\} \\[4pt]
> \text{Decreasing } \bigl(f(n) \ge f(n+1)\bigr) \implies \lim_{n \to \infty} f(n) = \inf\{f(n) : n \ge 1\}
> \end{gathered}
> $$

> [!formula] Partial sums & telescoping series
> A series is evaluated as the limit of its partial sums. When $a_k = b_k - b_{k+1}$:
> $$
> \sum_{k=1}^{n} (b_k - b_{k+1}) = b_1 - b_{n+1}
> $$
> The series converges iff $b_n \to L$ (finite), with sum $b_1 - L$.

> [!theorem] Convergence tests for series
> | Test | Hypotheses | Conclusion |
> |---|---|---|
> | **Comparison** | $0 \le a_n \le c\,b_n$ ($c > 0$) | $\sum b_n$ converges $\implies \sum a_n$ converges |
> | **Ratio** | $a_n > 0$ and $a_{n+1}/a_n \to L$ | Converges if $L < 1$; diverges if $L > 1$; inconclusive if $L = 1$ |
> | **Absolute convergence** | $\sum |a_n|$ converges | $\sum a_n$ converges |

> [!trap] Sign & boundary conditions
> - The **ratio test** requires positive terms and gives **no conclusion** when $L = 1$.
> - The **comparison test** requires nonnegative terms ($0 \le a_n \le c\,b_n$, $c > 0$).

> [!steps] Second-order linear recurrences
> 1. **Homogeneous part:** substitute $r^n$ to get the characteristic quadratic.
>    - Distinct roots $r_1, r_2 \implies$ combine $r_1^n$ and $r_2^n$.
>    - Repeated nonzero root $r \implies$ combine $r^n$ and $n r^n$.
> 2. **Inhomogeneous part:** add one particular solution (for a constant forcing term, try a constant and check the equation).
> 3. **Coefficients:** use the two starting values in the complete expression to determine its two coefficients.
