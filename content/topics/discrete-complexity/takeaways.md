> [!definition] Asymptotic notation
> For eventually positive functions $f$ and $g$:
>
> | Notation | Condition |
> |---|---|
> | $f = o(g)$ | $f(n)/g(n) \to 0$ |
> | $f = O(g)$ | $f(n) \le Cg(n)$ for some constant $C$ and all sufficiently large $n$ |
> | $f = \Theta(g)$ | $f = O(g)$ and $g = O(f)$ |

> [!theorem] Standard growth hierarchy
> For any $\epsilon > 0$ and $b > 1$:
> $$
> \begin{gathered}
> \log n = o(n^\epsilon) \\[4pt]
> \text{every fixed power of } n \text{ is } o(b^n)
> \end{gathered}
> $$
> Powers of $n$ are ordered by their exponents.

> [!formula] Geometric sums
> For $r \ne 1$:
> $$
> 1 + r + \cdots + r^k = \frac{1 - r^{k+1}}{1 - r}
> $$
>
> | Regime | Behavior of $1 + r + \cdots + r^k$ |
> |---|---|
> | $0 < r < 1$ | Lies between $1$ and $1/(1-r)$ |
> | Equal terms ($r = 1$) | $k + 1$ times one term |
> | Fixed $r > 1$ | Within a constant factor of its largest term |

> [!steps] Recursion-tree method
> 1. Expand each recursive call into the work at its node and the calls below it.
> 2. Group calls by depth to find each level's cost.
> 3. Sum the costs of all levels, **including the base cases**.

> [!tip] Level-cost regimes
> - **Balanced levels:** $T(n) = 2T(n/2) + cn$ with constant base-case cost has work $cn$ at each internal level across logarithmic depth, giving $\Theta(n \log n)$.
> - **Geometric levels:** with different node costs, the levels can form a geometric sum dominated by the top or bottom levels.
