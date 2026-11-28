> [!definition] Inversions & adjacent exchanges
> - An **inversion** is a pair in which the larger key precedes the smaller key.
> - Swapping an inverted adjacent pair removes **one** inversion without changing the relative order of any other pair.

> [!theorem] Exchange-sort lower bound
> Any sort based on comparisons and adjacent exchanges (where each exchange requires a comparison) makes at least as many comparisons as the initial number of inversions.

> [!steps] Divide-and-conquer inversion counting
> Split into halves, recursively count and sort each half, and count cross inversions during the merge ($O(n \log n)$ total time). For sorted halves $P[1:p]$ and $Q[1:q]$, compare first unprocessed entries $P[i]$ and $Q[j]$:
> $$
> \begin{gathered}
> P[i] > Q[j] \implies \text{add } p - i + 1 \text{ and advance } j \\[4pt]
> P[i] \le Q[j] \implies \text{advance } i
> \end{gathered}
> $$

> [!steps] Sweep-line for orthogonal segments
> Sweep a vertical line in increasing $x$ order, coordinate-compress relevant heights, and maintain active horizontal segment counts in a segment tree ($O(n \log n)$ total time):
>
> | Event | Segment-tree action |
> |---|---|
> | Horizontal left endpoint | Insert segment's height |
> | Vertical segment | Add closed-interval range sum of heights to answer |
> | Horizontal right endpoint | Remove segment's height |

> [!trap] Sweep-line assumptions & tie-breaking
> - **Disjointness assumption:** no two horizontal segments intersect and no two vertical segments intersect.
> - **Endpoint tie-breaking at the same $x$:** to count endpoint intersections, process **left endpoints** before **vertical queries**, and **right endpoints** afterward.
