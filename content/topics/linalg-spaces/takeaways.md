> [!definition] Span, independence, basis & dimension
> - **Span:** vectors span a space if every vector in the space is a linear combination of them.
> - **Linear independence:** the only linear combination yielding zero uses all zero coefficients.
> - **Basis:** a set of vectors that both spans the space and is independent.
> - **Dimension:** the number of vectors in a basis.

> [!theorem] Four fundamental subspaces
> For an $m \times n$ matrix $A$ of rank $r$:
>
> | Subspace | Notation | Ambient space | Dimension |
> |---|---|---|---|
> | Column space | $C(A)$ | $\mathbb{R}^m$ | $r$ |
> | Row space | $C(A^T)$ | $\mathbb{R}^n$ | $r$ |
> | Nullspace | $N(A)$ | $\mathbb{R}^n$ | $n - r$ |
> | Left nullspace | $N(A^T)$ | $\mathbb{R}^m$ | $m - r$ |

> [!formula] Dimensions via rank $r$
> $$
> \begin{gathered}
> \dim C(A) = \dim C(A^T) = r \\[4pt]
> \dim N(A) = n - r, \qquad \dim N(A^T) = m - r
> \end{gathered}
> $$

> [!trap] Bases from elimination
> - **Column space $C(A)$:** take the pivot columns of the **original** matrix $A$.
> - **Row space $C(A^T)$:** take the **nonzero rows** of its echelon form.
