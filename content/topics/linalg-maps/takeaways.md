> [!formula] Matrix multiplication $AB$
> - **Column view:** column $j$ of $AB$ is $A$ times column $j$ of $B$.
> - **Outer-product view:** $AB$ is assembled from outer products of columns of $A$ with their corresponding rows of $B$.

> [!steps] Inverse of a square matrix
> $$
> A^{-1}A = AA^{-1} = I
> $$
> - Apply elimination to $[A \mid I]$ to change the left half to $I$; this finds $A^{-1}$.

> [!definition] Linearity & basis determination
> - A linear transformation $T$ preserves sums and scalar multiples.
> - Its values on a basis determine its value at every vector.

> [!steps] Matrix of a linear transformation
> Given an input basis $v_1,\ldots,v_n$ and an output basis $w_1,\ldots,w_m$:
> 1. Compute $T(v_j)$ for each input basis vector $v_j$.
> 2. Write the coordinates of $T(v_j)$ in the output basis $w_1,\ldots,w_m$.
> 3. Place those coordinates in the $j$th column of the representing matrix.
