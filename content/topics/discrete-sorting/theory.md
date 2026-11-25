# Adjacent exchanges and inversions

## Inversions and exchange sorting

An inversion is a pair in which the larger key appears before the smaller key. An exchange swaps adjacent records. Swapping an inverted adjacent pair removes one inversion without changing the relative order of any other pair. A sort based on comparisons and adjacent exchanges therefore makes at least as many comparisons as there were initial inversions when each exchange requires a comparison.

*Source: Virginia Tech OpenDSA, Data Structures and Algorithms Modules, §13.6.1, The Cost of Exchange Sorting.* [Original source](https://opendsax.cs.vt.edu/OpenDSA/Books/Everything/html/ExchangeSort.html#id1).

## Counting inversions while merging

Split the array into left and right halves. Inversions lie wholly in one half or cross the split, so add the two recursive counts and the cross count. The recursive calls also return the halves in sorted order.

With sorted halves $P[1:p]$ and $Q[1:q]$, compare their first unprocessed entries $P[i]$ and $Q[j]$. If $P[i]>Q[j]$, then every remaining entry of $P$ forms a cross inversion with $Q[j]$. Add $p-i+1$ and advance $j$. Otherwise advance $i$. The already processed right-hand entries have all their cross inversions counted. This scan and the merge need linear work per recursive call. Returning the sorted lists together with the counts keeps the total at $O(n\log n)$.

*Source: Deeparnab Chakrabarty, Dartmouth CS 31, Divide and Conquer: Counting Inversions, §1, Theorems 1–2 and Sort-and-Count; PDF pp. 1, 2, 4.* [Original source](https://cs.dartmouth.edu/~deepc/LecNotes/cs31/lec5.pdf).

## Sweep-line counting for orthogonal segments

Suppose no two horizontal segments intersect and no two vertical segments intersect. Sweep a vertical line across the endpoints in increasing $x$ order. The maintained data are the heights of the horizontal segments that cross the sweep line. Compress the relevant heights to sorted indices and use a segment tree of counts. Insert a horizontal segment at its left endpoint and remove it at its right endpoint. For a vertical segment, add the range sum across its closed interval of heights to the answer.

To count endpoint intersections, process all left endpoints before vertical queries at the same $x$, and process right endpoints afterward. Then a vertical query sees precisely the horizontal segments whose $x$ intervals contain the query coordinate. Sorting the events and processing each update or range query takes $O(n\log n)$ in total.

*Source: Carnegie Mellon 15-451/651, Lecture 26, April 2016, §3, Counting Intersections of Horizontal and Vertical Segments; PDF pp. 4, 5.* [Original source](https://www.cs.cmu.edu/afs/cs/academic/class/15451-s16/www/lectures/lec26-segments-intersect.pdf).
