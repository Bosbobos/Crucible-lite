> [!steps] Double counting (combinatorial proof)
> 1. Identify one set of objects.
> 2. Count that set in two ways, establishing that each rule counts exactly the required objects.
> 3. Equate the two counts to prove the identity.

> [!formula] Pascal's identity
> Partition size-$k$ subsets of an $n$-element set by whether they contain or omit a fixed distinguished element:
> $$
> \binom{n}{k} = \binom{n-1}{k-1} + \binom{n-1}{k}, \qquad 1 \le k < n
> $$

> [!formula] Type counts & prescribed multiplicities
> - **Separator encoding ($m$ items, $k$ types):** encode type counts with $m$ zeros for chosen items and $k-1$ ones as separators between types (an empty run gives count $0$); the separator positions determine the word.
> - **Words of type labels:** when distinct objects are assigned to distinct positions by type labels with specified multiplicities,
> $$
> \text{number of words} = \frac{(\text{total length})!}{\prod (\text{multiplicity})!}
> $$

> [!steps] Avoiding two forbidden events
> - Subtract the count having the first forbidden event and the count having the second from the unrestricted count, then add back the count having both (subtracted twice).
> - **Monotone path through a point:** split the path at that point and multiply the numbers of choices for the resulting pieces.

> [!tip] Unlabeled equal-size partitions
> Starting from all orderings, both the orders inside the blocks and the order of the blocks yield the same partition. Because every partition has the same number of representing orderings, divide the count of all orderings by both factors.
