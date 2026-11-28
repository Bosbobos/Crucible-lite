> [!definition] Singular value decomposition (SVD)
> $$
> A = U\Sigma V^T
> $$
> - Uses orthonormal bases for the input space ($V$) and output space ($U$), with diagonal factor $\Sigma$.

> [!formula] Action on singular vectors
> $$
> Av_i = \sigma_i u_i \qquad (\sigma_i > 0)
> $$
> - The positive entries $\sigma_i$ of $\Sigma$ satisfy $Av_i = \sigma_i u_i$.
> - The remaining basis vectors can be chosen in the nullspaces.

> [!steps] Finding $V$, $\Sigma$, and $U$
> $$
> A^TA = V(\Sigma^T\Sigma)V^T
> $$
> 1. Obtain the columns of $V$ as eigenvectors of $A^TA$.
> 2. Obtain the singular values $\sigma_i$ as square roots of the eigenvalues of $A^TA$.
> 3. Find the orthonormal factor $U$ using $AA^T$.
