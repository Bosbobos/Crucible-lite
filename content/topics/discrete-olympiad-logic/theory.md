# Olympiad Logic: Well Ordering, Invariants, Pigeonhole Principle, and Tournaments

## Well Ordering Principle and minimal counterexample

Every nonempty subset of the nonnegative integers $\mathbb{N}$ contains a smallest element. This foundational property—called the **Well Ordering Principle** (WOP)—powers minimal-counterexample proofs in discrete mathematics and olympiad logic, where we show a claim holds everywhere by assuming a smallest counterexample exists and reaching a contradiction.

*Source: DM-text-0, §§2.1–2.2 (pp. 29–31; PDF pp. 37–39)*

To prove a universal predicate $\forall n \in \mathbb{N},\; P(n)$ using the Well Ordering Principle template from Lehman–Leighton–Meyer (§2.2):

1. Define the set of counterexamples
   $$C ::= \{n \in \mathbb{N} \mid \text{NOT}(P(n))\}.$$
2. Assume for the sake of contradiction that $C$ is nonempty.
3. By the Well Ordering Principle, $C$ has a smallest element $n_0 \in C$.
4. Derive a contradiction—either by directly contradicting a property of $n_0$, or by constructing an element $n' < n_0$ that also lies in $C$.

In the textbook's fraction-reduction example (§2.1), every positive fraction $m/n$ can be written in lowest terms with no common factor greater than $1$ between numerator and denominator: consider the set of positive integer denominators $d$ occurring in representations equal to $m/n$. By WOP this nonempty set has a least denominator $n_0$, giving a pair $(m_0, n_0)$; if $\gcd(m_0, n_0) > 1$, dividing both by a common prime yields a strictly smaller denominator in the set, contradicting the minimality of $n_0$. The same minimal-denominator argument underlies proofs of irrationality (such as $\sqrt{2} \notin \mathbb{Q}$).

## State machines and the Invariant Principle

A **state machine** models a discrete process that moves through states via allowed transitions; a property that holds at the start state and is preserved by every transition must hold in every reachable state.

*Source: DM-text-0, §6.2, §§6.2.1–6.2.3 (pp. 174–182; PDF pp. 182–190); MIT 6.042J Recitation 3 Solution, §3 (PDF pp. 4–7)*

Formally (Definitions 6.2.4–6.2.5):

- A **state** $q$ is *reachable* if it can be reached by a sequence of zero or more valid transitions from the start state $q_0$.
- A predicate $P(q)$ is a **preserved invariant** of a state machine if whenever $P(q)$ holds and $q \to r$ is a valid transition, $P(r)$ also holds.
- **Invariant Principle:** If a preserved invariant $P$ holds in the start state $q_0$, then $P(q)$ holds in every reachable state $q$.

Equally important is a warning emphasized in DM-text-0 (§6.2.3): the negation $\text{NOT}(P)$ of a preserved invariant need not be a preserved invariant itself—a machine can move from a state satisfying $\text{NOT}(P)$ into a state satisfying $P$.

### Diagonally-moving robot (§§6.2.1–6.2.2)

Suppose a robot begins at $(0, 0)$ on the integer grid $\mathbb{Z}^2$ and each step moves diagonally: $(m, n) \to (m \pm 1, n \pm 1)$. Define
$$\text{Even-sum}(m, n) ::= (m + n \text{ is even}).$$
At the start state $(0, 0)$, $0 + 0 = 0$ is even. Under each of the four allowed transitions, $m + n$ changes by $-2$, $0$, or $+2$, preserving parity. Hence $\text{Even-sum}$ is a preserved invariant, so by the Invariant Principle $(1, 0)$ (where $1 + 0 = 1$ is odd) is unreachable.

### Die Hard Once and For All (§6.2.3)

With a $9$-gallon big jug ($b$) and a $3$-gallon little jug ($l$) starting from $(0, 0)$, where valid moves completely fill a jug, completely empty a jug, or pour from one jug into the other until the source is empty or the destination is full, consider the predicate:
$$P((b, l)) ::= \bigl(b, l \in 3\mathbb{Z}_{\ge 0}\bigr)$$
meaning both $b$ and $l$ are nonnegative integer multiples of $3$.
In every transition (filling to $3$ or $9$, emptying to $0$, or pouring $b - (3 - l)$ or $l - (9 - b)$), integer combinations of multiples of $3$ remain multiples of $3$. Thus $P$ holds at $(0, 0)$ and is preserved by every transition, proving no reachable state has $b = 4$. (Note also the negation caveat: state $(1, 0)$ satisfies $\text{NOT}(P)$ yet transitions to $(0, 0)$ where $P$ holds.)

### The Temple of Forever (MIT 6.042J Recitation 3, §3)

An urn starts at $(r, g) = (15, 12)$ with two allowed operations:

- **Exchange:** $(r, g) \to (r - 3, g + 2)$ when $r \ge 3$;
- **Swap:** $(r, g) \to (g, r)$.

Consider the difference modulo $5$. Initially $15 - 12 = 3$. An Exchange decreases $r - g$ by $5$, leaving $(r - g) \bmod 5$ unchanged; a Swap replaces $r - g$ by $-(r - g)$, toggling residue $2 \pmod 5 \leftrightarrow 3 \pmod 5$. Therefore the invariant
$$I(r, g) ::= \bigl((r - g) \equiv 2 \pmod 5 \;\text{ or }\; (r - g) \equiv 3 \pmod 5\bigr)$$
holds initially and is preserved by every move. Consequently the state $(5, 5)$—for which $5 - 5 = 0 \equiv 0 \pmod 5$—can never be reached.

## Pigeonhole Principle and generalized pigeonholes

Whenever more objects are placed into fewer containers, at least one container receives multiple objects; the **Generalized Pigeonhole Principle** quantifies how crowded the fullest container must be.

*Source: DM-text-0, §15.8, §§15.8.1–15.8.2, Problems 15.38 & 15.47 (pp. 676–680, 713, 715; PDF pp. 684–688, 721, 723)*

Every Pigeonhole Principle argument in DM-text-0 (§15.8) rests on naming three explicit ingredients:

1. a finite set $A$ of **pigeons**,
2. a finite set $B$ of **pigeonholes**, and
3. a **total function** $f : A \to B$ assigning every pigeon to a hole.

**Basic Pigeonhole Principle:** If $|A| > |B|$, then for any total function $f: A \to B$, there exist distinct $a_1 \neq a_2 \in A$ with $f(a_1) = f(a_2)$.

**Rule 15.8.2 (Generalized Pigeonhole Principle):** If $|A| > k|B|$ for a nonnegative integer $k$, then for every total function $f: A \to B$, there exists a hole $b \in B$ containing at least $k + 1$ elements of $A$.

- **Threshold form (Problem 15.38(d)):** To guarantee at least $4$ people in a group were born in the same month ($|B| = 12$ months, $k = 3$), we require $|A| > 3 \cdot 12 = 36$, so the minimum number of people is $37$.
- **Subsets with the same sum (§15.8.2):** Take $90$ distinct $25$-digit integers (nonnegative integers strictly less than $10^{25}$). Each subset sum ranges from $0$ to $90 \cdot 10^{25}$ (at most $90 \cdot 10^{25} + 1$ possible sums), whereas there are $2^{90}$ subsets. Since
  $$2^{90} > 90 \cdot 10^{25} + 1,$$
  some two distinct subsets share the same sum—a purely nonconstructive existence proof.
- **Odd-part pigeonholes (Problem 15.47):** Any $n + 1$ integers selected from $\{1, 2, \dots, 2n\}$ can each be factored uniquely as $2^k \cdot m$ with odd part $m \in \{1, 3, \dots, 2n - 1\}$. There are $|B| = n$ odd parts and $|A| = n + 1$ chosen numbers, so two chosen numbers share the same odd part $m$ and hence have quotient a power of $2$.

## Tournaments and extremal degree

When a counting or greedy strategy reaches a deadlock, focusing on an **extremal element**—such as a vertex of maximum out-degree—often unlocks local structural guarantees across the whole graph.

*Source: DM-text-0, Chapter 10, Problem 10.13 (pp. 455–456; PDF pp. 463–464)*

In DM-text-0 (Problem 10.13), a **tournament digraph** is a directed graph with exactly one directed edge between every pair of distinct vertices (modeling a round-robin competition with no ties). Given vertices (chickens) $u$ and $v$:

- $u$ *pecks* $v$ if there is a directed edge $u \to v$;
- $u$ *virtually pecks* $v$ if either $u \to v$, or there exists an intermediate vertex $w$ such that $u \to w$ and $w \to v$ (a directed walk of length $1$ or $2$);
- $u$ is a **king chicken** (a king) if $u$ virtually pecks every other vertex in the tournament.

As illustrated in Figure 10.11 of the textbook for a $4$-vertex tournament, a king need not beat everyone directly, and multiple vertices can simultaneously be kings—even ones with fewer direct wins than the top winner. However, Problem 10.13(c) highlights a universal guarantee about the extremal vertex:

> **King Chicken Theorem:** Any vertex with maximum out-degree in a tournament digraph is a king.

In the textbook, this theorem is left as an exercise (`Problem 10.13(c)`); the short contradiction argument—showing that if an outsider $x$ beat a maximum-out-degree vertex $u$ and dominated all of $u$'s victims as well, then $x$ would have strictly larger out-degree than $u$—is worked out directly in practice problem `P-226`.
