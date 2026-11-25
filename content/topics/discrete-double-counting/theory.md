# Double counting and binomial identities

## Counting a set in two ways

A combinatorial proof starts by identifying one set of objects. Count that set in two ways, establishing that each rule counts exactly the required objects. Equating the two counts proves the identity.

For Pascal's identity, the objects are size-$k$ subsets of an $n$-element set. Fix one distinguished element. A subset containing it is completed by choosing $k-1$ other elements; a subset omitting it is chosen wholly from the other $n-1$ elements. These two disjoint classes give
$$
\binom nk=\binom{n-1}{k-1}+\binom{n-1}{k},\qquad 1\le k<n.
$$

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §15.10, Lemma 15.10.1 and Giving a Combinatorial Proof; PDF pp. 698, 699, 700.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## Sequences with prescribed multiplicities

A selection from a fixed set of types can be specified by the count of each type. Place zeros for the chosen items and insert ones as separators between types. The lengths of the runs recover all counts, with an empty run giving count zero. With $m$ items and $k$ types, the word has $m$ zeros and $k-1$ ones, and the separator positions determine it.

If the objects themselves are distinct and assigned to distinct positions, use a word of type labels in the order of those positions. The number of words with specified multiplicities is the factorial of the total length divided by the product of the factorials of the multiplicities.

*Source: MIT OpenCourseWare 6.042J, Fall 2010, Notes for Recitation 15, §3, More Counting Problems, problems 2–3; PDF pp. 4.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/a784497ca2bfa98ecb310214329c9b7e_MIT6_042JF10_rec15_sol.pdf). Adapted under CC BY-NC-SA 4.0.

## Counting with forbidden events

To count objects avoiding two forbidden events, subtract the number having the first event and the number having the second from the unrestricted count. Add back the number having both, since those objects were subtracted twice. When an event specifies that a monotone path passes through a point, split the path at that point and multiply the numbers of choices for the resulting pieces.

Another application starts from orderings to count partitions into equal blocks. If the blocks have no labels, both the orders inside the blocks and the order of the blocks give the same partition. Each partition has the same number of representing orderings, so divide the count of all orderings by both factors.

*Source: MIT OpenCourseWare 6.042J, Fall 2010, Notes for Recitation 16, §3, Counting, counting, counting, problems 8–9; PDF pp. 5.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/92126efe49394a8564aa0bf70aea3f37_MIT6_042JF10_rec16_sol.pdf). Adapted under CC BY-NC-SA 4.0.
