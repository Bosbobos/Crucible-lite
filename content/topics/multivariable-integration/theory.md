# Double integrals, regions and coordinates

## Iterated integration over a region

For continuous $f$ on a rectangle a double integral may be evaluated by first integrating with respect to one variable and then the other. For a region of Type I bounded vertically by $\varphi_1(x)\le y\le\varphi_2(x)$ and horizontally by $a\le x\le b$, the formula is
$$
\iint_S f(x,y)\,dx\,dy
=\int_a^b\left(\int_{\varphi_1(x)}^{\varphi_2(x)}f(x,y)\,dy\right)dx.
$$
For Type II use horizontal slices $\psi_1(y)\le x\le\psi_2(y)$, then integrate in $y$. Regions may be split into finitely many pieces of these types. The integral of $1$ gives area; for $f\ge0$ the integral of $f$ gives the volume under its graph.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§11.6–11.7, 11.12–11.13, pp. 358, 359, 365, 366, 367, 368; PDF pp. 380, 381, 387, 388, 389, 390.*

## Change of variables and polar coordinates

Under a one-to-one differentiable change of variables $(u,v)\mapsto(X(u,v),Y(u,v))$, the new domain is the set of points mapping into the old one. With the change-of-variables hypotheses, the area element is multiplied by
$$
|J(u,v)|=\left|\frac{\partial(X,Y)}{\partial(u,v)}\right|.
$$
In the integral, replace $x,y$ by $X,Y$ and integrate over the transformed region. Coordinate curves are the images of lines with one parameter held constant.

For $X=r\cos\theta$, $Y=r\sin\theta$, the Jacobian determinant is $r$. Radial lines correspond to constant $\theta$, and circles to constant $r$. Choose the range of $\theta$ and the radial bounds from the region.

*Source: Tom M. Apostol, Calculus, vol. 2, 2nd edition, 1969, §§11.26–11.27, pp. 392, 395, 396, 397; PDF pp. 414, 417, 418, 419.*
