# Chain rule, logarithm and exponential

## Chain rule and implicit differentiation

For the composite $f(x)=u[v(x)]$, if both derivatives exist at the relevant points, $f'(x)=u'[v(x)]v'(x)$. In Leibniz notation the rule is $dz/dx=(dz/dy)(dy/dx)$ for $z=u(y)$, $y=v(x)$.

For the branches of $x^2+y^2=r^2$, implicit differentiation gives $2x+2y\,dy/dx=0$ wherever the branch has a derivative. Thus $dy/dx=-x/y$ at points where $y\ne0$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§4.10–4.11, pp. 174, 177, 178, 179; PDF pp. 194, 197, 198, 199.*

## Logarithmic differentiation and real powers

The natural logarithm is $L(x)=\int_1^x dt/t$ for $x>0$. It satisfies $L(1)=0$, $L'(x)=1/x$, and $L(ab)=L(a)+L(b)$ for positive $a,b$. The exponential is the inverse of the logarithm. For $a>0$ we write $a^x=e^{x\log a}$.

For a differentiable $f$ with $f(x)\ne0$, the derivative of $\log|f(x)|$ is $f'(x)/f(x)$. If the logarithm has a simpler form, its derivative can be calculated first and then multiplied by $f(x)$ to obtain $f'(x)$.

*Source: Tom M. Apostol, Calculus, vol. 1, 2nd edition, 1967, §§6.3, 6.8, 6.14–6.16, pp. 229, 235, 245; PDF pp. 249, 255, 265.*
