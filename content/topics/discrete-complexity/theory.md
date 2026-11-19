# Asymptotic growth and recurrences

## Little o, big O, and Theta

For eventually positive $f$ and $g$, $f=o(g)$ if $f(n)/g(n)\to0$. The statement $f=O(g)$ means that $f(n)\le Cg(n)$ for some constant $C$ and all sufficiently large $n$. The statement $f=\Theta(g)$ means that $f=O(g)$ and $g=O(f)$.

For positive $\epsilon$ and $b>1$, $\log n=o(n^\epsilon)$ and each fixed power of $n$ is $o(b^n)$. Powers of $n$ are ordered by their exponents.

*Source: MIT 6.042J, Fall 2005, Week 8: Sums, Products & Asymptotics, §§7.1–7.3; PDF pp. 16, 17, 18.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/0287cc25b80969d0e83c5ea3e854c227_ln8.pdf).

## Geometric costs

For $r\ne1$, $1+r+\cdots+r^k=(1-r^{k+1})/(1-r)$. If $0<r<1$ the sum lies between $1$ and $1/(1-r)$; a sum of $k+1$ equal terms is $k+1$ times one term. In a geometrically increasing sum with fixed ratio greater than one, the sum is within a constant factor of its largest term.

*Source: MIT 6.042J, Fall 2005, Week 8: Sums, Products & Asymptotics, §1.2, Geometric Sums and Series; PDF pp. 3, 4, 5.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2005/0287cc25b80969d0e83c5ea3e854c227_ln8.pdf).

## Expanding a recurrence

Expand a recursive call into the work at its node and the calls below it. A recursion tree groups calls by depth. The total work is the sum of the costs of all levels, including the base cases. For example, $T(n)=2T(n/2)+cn$ with constant base-case cost gives work $cn$ at each internal level and has logarithmic depth. The total is $\Theta(n\log n)$. With different node costs, the levels can instead form a geometric sum dominated by the top or bottom levels.

*Source: MIT 6.006, Fall 2011, Lecture 3: Insertion Sort, Merge Sort, Recursion tree; PDF pp. 35, 43, 44, 45, 46.* [Original source](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/90a37c49b07b105ea7a027abc67eddc6_MIT6_006F11_lec03.pdf).
