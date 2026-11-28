> [!theorem] Principle of ordinary induction
> To prove $P(n)$ for every nonnegative integer $n$, establish two parts:
> $$
> \begin{gathered}
> \text{Base case: } P(0) \\[4pt]
> \text{Inductive step: } P(n) \Rightarrow P(n+1) \quad (n \ge 0)
> \end{gathered}
> $$

> [!steps] Executing the inductive step
> 1. Fix an arbitrary integer $n \ge 0$.
> 2. Assume $P(n)$ as the **induction hypothesis**.
> 3. Prove $P(n+1)$ from $P(n)$.

> [!tip] Shifted starting index
> For an assertion starting at an integer other than $0$, shift the index so that its first value corresponds to $0$.
