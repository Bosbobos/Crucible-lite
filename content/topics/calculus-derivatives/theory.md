# Derivatives and the mean-value theorem

## Derivative and product rule

Fix $x$ in an open interval on which $f$ is defined. The derivative is the limit of the difference quotient when that limit exists,

$$
f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}h.
$$

Where $f$ and $g$ have derivatives, the derivative of their sum is $f'+g'$, that of the product is $fg'+gf'$, and the derivative of $f/g$ is $(gf'-fg')/g^2$ where $g\ne0$. We use $f''$ and $f^{(n)}$ for higher derivatives.

At an interior point the derivative exists when the difference quotient has equal finite limits as $h\to0^-$ and $h\to0^+$. The two limits can be computed from their respective branches if the formula for the function changes at that point.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§4.2–4.3, 4.5, 4.8, pp. 159, 164, 171; PDF pp. 179, 184, 191.*

## Rolle and the mean-value theorem

At an interior point where a differentiable function attains an extremum, its derivative is zero. The sign of the difference quotient on one side is opposite to its sign on the other side, unless that quotient vanishes.

**Rolle’s theorem.** Let $f$ be continuous throughout $[a,b]$ and differentiable throughout $(a,b)$. If $f(a)=f(b)$, then $f'(c)=0$ for at least one $c\in(a,b)$.

Without the equal-endpoint assumption, the mean-value theorem gives an interior point $c$ with

$$
f(b)-f(a)=f'(c)(b-a).
$$

To reduce the second assertion to the first, apply Rolle’s theorem to $h(x)=(b-a)f(x)-x[f(b)-f(a)]$, which has equal endpoint values.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§4.13–4.14, pp. 183, 184, 185; PDF pp. 203, 204, 205.*
