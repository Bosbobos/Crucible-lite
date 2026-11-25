# Power series and radius of convergence

## Radius of convergence

A power series $\sum_{n=0}^\infty a_n(z-a)^n$ converges absolutely inside its circle of convergence and diverges outside. Its radius $r$ can be zero or infinite. The behavior at boundary points must be examined separately.

The ratio or root test often gives the radius. In Example 1, for $\sum z^n/n!$ at $z\ne0$, the absolute ratio is $|z|/(n+1)$, which tends to zero. The series converges also at zero, so the radius is infinite.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §11.6, pp. 428, 429; PDF pp. 448, 449.*

## Termwise integration and differentiation

Let $F(x)=\sum_{n=0}^{\infty}a_n(x-c)^n$ have radius of convergence $R>0$. On any closed interval $[c-r,c+r]$ with $0<r<R$, convergence is uniform. Integration on such an interval can be performed term by term. For $|x-c|<R$ the formulas are
$$
F'(x)=\sum_{n=1}^{\infty}n a_n(x-c)^{n-1},
\qquad
\int_c^x F(t)\,dt=\sum_{n=0}^{\infty}\frac{a_n}{n+1}(x-c)^{n+1}.
$$
Both new series have radius $R$. At each endpoint, convergence of each series must be examined on its own.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §11.8, Theorems 11.8–11.9, pp. 431, 432, 433; PDF pp. 451, 452, 453.*
