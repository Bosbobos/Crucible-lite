# Multidimensional Gaussian integrals

## Orthogonal diagonalization and convergence

For a real symmetric positive definite $n\times n$ matrix $A$ and real $b$,
$$
\int_{\mathbb R^n} e^{-x^{\mathsf T}Ax+b^{\mathsf T}x}\,dx
=\frac{\pi^{n/2}}{\sqrt{\det A}}\exp\!\left(\frac14 b^{\mathsf T}A^{-1}b\right).
$$
Choose an orthogonal $R$ with $R^{\mathsf T} A R=\operatorname{diag}(\lambda_1,\dots,\lambda_n)$. The substitution $x=Ry$ has absolute Jacobian $1$. In the new coordinates the integral factors into ordinary Gaussian integrals. For $b=0$ their product is $\prod_{i=1}^n\sqrt{\pi/\lambda_i}$.

For the centered real integral, a zero eigenvalue gives a constant factor along one coordinate and a negative eigenvalue gives an exponentially growing factor. Either makes the integral over all of $\mathbb R^n$ diverge.

*Source: Robert G. Littlejohn, Berkeley Physics 221, Appendix C: Gaussian Integrals, §1, equation (1) and the real convergence cases, and §3, equations (10), (13)–(14); PDF pp. 1, 3.* [Original source](https://bohr.physics.berkeley.edu/classes/221/s16/notes/gaussint.pdf).
