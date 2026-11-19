# Scalar fields, gradients and differentials

## Partial and directional derivatives

A scalar field assigns a real number to each point of its domain in $\mathbb R^n$. The derivative at $a$ with respect to a vector $y$ is the derivative at $t=0$ of $f(a+ty)$. For $y=e_k$ this gives the $k$th partial derivative, obtained by varying the $k$th coordinate while the others are fixed.

For differentiable $f$, the gradient $\nabla f(a)=(D_1f(a),\ldots,D_nf(a))$ gives
$$
f'(a;y)=\nabla f(a)\cdot y.
$$
In particular, directional derivatives specify the action of a linear map on the direction vectors.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§8.1, 8.6–8.8, 8.12, pp. 243, 252, 254, 255, 259; PDF pp. 265, 274, 276, 277, 281.*

## Total derivative and linearization

Differentiability at $a$ means that a linear transformation $T_a$ gives the approximation
$$
f(a+v)=f(a)+T_a(v)+\|v\|E(a,v),\qquad E(a,v)\to0\quad(\|v\|\to0).
$$
For a scalar field, $T_a(v)=\nabla f(a)\cdot v$. The linear term approximates the change in $f$.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§8.11–8.12, pp. 258, 259; PDF pp. 280, 281.*

## Level surfaces and tangent planes

The points with $f(x)=c$ form a level set. If a differentiable curve $r(t)$ lies on the level set, then $f(r(t))$ is constant, so its derivative is $\nabla f(r(t))\cdot r'(t)=0$. When $\nabla f(a)\ne0$, this vector is normal to the surface and the tangent plane is given by $\nabla f(a)\cdot(x-a)=0$.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §8.16, pp. 266, 267; PDF pp. 288, 289.*
