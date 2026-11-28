> [!formula] General & centered Gaussian integrals
> For a real symmetric **positive definite** $n \times n$ matrix $A$ and real vector $b$:
> $$
> \begin{gathered}
> \int_{\mathbb{R}^n} e^{-x^{\mathsf T} A x + b^{\mathsf T} x}\,dx = \frac{\pi^{n/2}}{\sqrt{\det A}} \exp\!\left(\frac{1}{4} b^{\mathsf T} A^{-1} b\right) \\[6pt]
> b = 0: \quad \int_{\mathbb{R}^n} e^{-x^{\mathsf T} A x}\,dx = \prod_{i=1}^{n} \sqrt{\frac{\pi}{\lambda_i}} = \frac{\pi^{n/2}}{\sqrt{\det A}}
> \end{gathered}
> $$

> [!steps] Orthogonal diagonalization
> 1. Choose an orthogonal matrix $R$ with $R^{\mathsf T} A R = \operatorname{diag}(\lambda_1, \ldots, \lambda_n)$.
> 2. Substitute $x = R y$ (absolute Jacobian $1$) to decouple the integral into ordinary 1D Gaussian integrals.

> [!trap] Divergence without positive definiteness
> For the centered real integral over $\mathbb{R}^n$:
> - A **zero eigenvalue** produces a constant factor along a coordinate.
> - A **negative eigenvalue** produces an exponentially growing factor.
> - Either causes the integral over $\mathbb{R}^n$ to diverge.
