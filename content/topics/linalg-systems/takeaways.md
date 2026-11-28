> [!definition] Row & column pictures of $Ax = b$
> $$
> Ax = b
> $$
> - $A$ contains the coefficients, $x$ the unknowns, and $b$ the right-hand sides.
> - **Row picture:** a solution lies on all lines or planes described by the equations.
> - **Column picture:** $x$ gives the coefficients of a linear combination of the columns of $A$ yielding $b$.

> [!definition] Elimination, pivots & rank
> - Row elimination modifies rows without changing the solution set.
> - In echelon form, leading entries mark the **pivot columns**; the remaining columns correspond to **free variables**.
> - The **rank** is the number of pivots.

> [!steps] Special solutions & complete solution
> - **Special solutions of $Ax = 0$:** for each free variable, set it to $1$ and all other free variables to $0$, then solve for the pivot variables. Every solution of $Ax = 0$ is a linear combination of these vectors.
> - **Particular solution of $Ax = b$:** set all free variables to $0$ and solve for the pivot variables.
> $$
> \text{complete solution} = \text{particular solution} + \text{solutions of } Ax = 0
> $$

> [!trap] Solvability condition
> - Apply the **same row operations** to the right-hand side $b$.
> - Whenever an entire row of the reduced coefficient matrix is zero, the corresponding entry on the right-hand side **must also be zero** for $Ax = b$ to be solvable.
