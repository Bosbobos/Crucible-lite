# Permutations, stars and bars, and counting with PIE

## Permutations and combinations

The number $P(n,k)$ is the number of $k$-permutations of $n$ elements, the number of ways to arrange $k$ objects chosen from $n$ distinct objects:
$$
P(n,k)=\frac{n!}{(n-k)!}=n(n-1)(n-2)\cdots(n-(k-1)).
$$
When $n=k$ we have $P(n,n)=n!$. The number of injective functions $f\colon A\to B$, where $|A|=k$ and $|B|=n$, is $P(n,k)$.

Another way to find the number of $k$-permutations: first select which $k$ elements will be in the permutation, then arrange them in $k!$ ways, so $P(n,k)=\binom{n}{k}\cdot k!$. Dividing by $k!$ gives the closed formula
$$
\binom{n}{k}=\frac{n!}{(n-k)!\,k!}.
$$

*Source: Oscar Levin, Discrete Mathematics: An Open Introduction, 3rd edition, §1.3, pp. 83–84; PDF pp. 99–100.*

## Stars and bars

To count the ways to distribute $7$ identical cookies to $4$ kids, represent an outcome by a chart such as $***\,|\,*\,|\,*\,|\,**$: one star for each cookie and one bar for each switch between kids, so one fewer bars than there are kids. Any string of $7$ stars and $3$ bars corresponds to exactly one distribution, so there are $\binom{10}{3}$ ways to distribute $7$ cookies to $4$ kids.

If each kid must get at least one cookie, first give each kid one cookie; the remaining $3$ cookies can be distributed without restrictions, using $3$ stars and $3$ bars, in $\binom{6}{3}$ ways. Stars and bars also counts multisets (selections with repetition where order does not matter) and solutions of equations $x_1+\cdots+x_k=n$ in non-negative integers.

*Source: Oscar Levin, Discrete Mathematics: An Open Introduction, 3rd edition, §1.5, pp. 104–106; PDF pp. 120–122.*

## Advanced counting using PIE

When the variables have upper bounds, subtract the outcomes in which one or more of the variables is too large, using the Principle of Inclusion/Exclusion. For example, the number of solutions to $x_1+x_2+x_3+x_4+x_5=13$ with $0\le x_i\le 3$ starts from all $\binom{17}{4}$ solutions; the solutions where $x_1>3$ are counted by giving $x_1$ four units first and distributing the remaining $9$ units, which gives $\binom{13}{4}$; then add back the overcounted cases, and so on.

A derangement of $n$ elements $\{1,2,\dots,n\}$ is a permutation in which no element is fixed. For $n=5$ we subtract from all $5!$ permutations those in which one or more elements are fixed:
$$
5!-\left[\binom{5}{1}4!-\binom{5}{2}3!+\binom{5}{3}2!-\binom{5}{4}1!+\binom{5}{5}0!\right].
$$
The same idea counts surjective functions: subtract from all functions those that miss one or more elements of the codomain.

*Source: Oscar Levin, Discrete Mathematics: An Open Introduction, 3rd edition, §1.6, pp. 115–117; PDF pp. 131–133.*
