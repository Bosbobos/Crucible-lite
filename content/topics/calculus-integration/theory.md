# Definite integrals and methods of integration

## Integral averages and the fundamental theorem

For $f$ continuous on $[a,b]$, its average is $(b-a)^{-1}\int_a^b f(x)\,dx=f(c)$ for some $c\in[a,b]$. If $m$ and $M$ are the minimum and maximum values of $f$, integrating $m\le f(x)\le M$ bounds this average between $m$ and $M$.

For continuous $f$, the function $A(x)=\int_c^x f(t)\,dt$ has derivative $f(x)$. For any primitive $P$ on the interval, the second fundamental theorem gives $\int_c^x f(t)\,dt=P(x)-P(c)$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§3.19, 5.1, 5.3, pp. 154, 203, 205; PDF pp. 174, 223, 225.*

## Substitution and integration by parts

When the integrand has form $f[g(x)]g'(x)$, the substitution $u=g(x)$ transforms the integral into $\int f(u)\,du$. Find a primitive in $u$, and replace $u$ by $g(x)$.

For a definite integral, the product rule leads to

$$
\int_a^b f(x)g'(x)\,dx
=f(b)g(b)-f(a)g(a)-\int_a^b f'(x)g(x)\,dx.
$$

The choice of $f$ and $g$ determines whether the remaining integral is simpler. Sometimes the formula is applied more than once.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§5.7, 5.9, pp. 213, 218; PDF pp. 233, 238.*

## Partial fractions and trigonometric substitution

For a rational integrand, divide first if the numerator has degree at least that of the denominator. Decompose the proper fraction into simpler fractions and integrate those separately. Multiply the proposed decomposition by the denominator and determine the coefficients by equating powers or choosing suitable values of $x$.

The substitution $u=\tan(x/2)$ gives $\sin x=2u/(1+u^2)$, $\cos x=(1-u^2)/(1+u^2)$, and $dx=2\,du/(1+u^2)$. This turns rational expressions in the sine and cosine into rational functions of $u$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§6.23–6.24, pp. 258, 259, 265; PDF pp. 278, 279, 285.*

## Tangent substitution for a sum of squares

Complete the square in a quadratic to reduce it to a square plus a constant. For a radical $\sqrt{a^2+u^2}$ with $a>0$, set $u=a\tan\theta$ and $du=a\sec^2\theta\,d\theta$. Choose $-\pi/2<\theta<\pi/2$ so the radical becomes $a\sec\theta$. Use $\tan\theta=u/a$ to express the result in the original variable.

*Source: OpenStax, Calculus Volume 2, §3.3, Using Substitution with Integrals Involving a Sum of Squares, Example 3.24 and Section Exercises on completing the square.* [Original source](https://openstax.org/books/calculus-volume-2/pages/3-3-trigonometric-substitution).
