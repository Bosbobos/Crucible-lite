# The chain rule and implicit functions

## Jacobian matrix and chain rule

Let $h=f\circ g$, with $g$ differentiable at $a$ and $f$ differentiable at $b=g(a)$. Each derivative is a linear transformation represented by a Jacobian matrix. Composition corresponds to matrix multiplication, giving
$$
Dh(a)=Df(g(a))\,Dg(a).
$$
For a scalar field $f$, its Jacobian is one row with entries given by its partial derivatives. For a curve $g$ the result consists of the dot product of this row with the velocity $g'(a)$.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§8.20–8.21, pp. 272, 273; PDF pp. 294, 295.*

## Implicit partial derivatives

Suppose $F(x,y,z)=0$ defines $z$ as a differentiable function of $x,y$. Differentiate the identity $F(x,y,z(x,y))=0$ with respect to one independent variable at a time. Where $F_z\ne0$ this gives
$$
z_x=-\frac{F_x}{F_z},\qquad z_y=-\frac{F_y}{F_z}.
$$
All derivatives of $F$ are evaluated at $(x,y,z(x,y))$.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §9.6, pp. 294, 295, 296; PDF pp. 316, 317, 318.*
