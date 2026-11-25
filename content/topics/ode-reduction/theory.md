# Changes of variable and reduction of order

## The Euler–Cauchy equation

In an equidimensional equation the coefficient of $y^{(j)}$ is a constant times $x^j$. On $x>0$ put $x=e^t$. In the variable $t$ the equation has constant coefficients. On substituting back, real modes $e^{\lambda t}$ give $x^\lambda$, and modes $e^{\mu t}\cos(\nu t)$ and $e^{\mu t}\sin(\nu t)$ give $x^\mu\cos(\nu\log x)$ and $x^\mu\sin(\nu\log x)$.

*Source: MIT OCW 18.034 Honors Differential Equations, Spring 2009, Lecture 12, The Euler-Cauchy equation; PDF pp. 4.* [Original source](https://ocw.mit.edu/courses/18-034-honors-differential-equations-spring-2009/13e52f2db55e8a9b8f9893418630aee6_MIT18_034s09_lec12.pdf).

## When the dependent variable is absent

If $y$ itself is absent from $y^{(n)}=f(x,y',\ldots,y^{(n-1)})$, set $z=y'$. The resulting equation for $z$ is of order $n-1$. In the second-order case $y''=f(x,y')$ becomes $z'=f(x,z)$. After solving for $z$, obtain $y$ by integration with respect to $x$.

*Source: McGill University Math 325A, Differential Equations, Lecture 10, §1.1 Case I; PDF pp. 1.* [Original source](https://www.math.mcgill.ca/jakobson/courses/ma261/lecture10.pdf).

## Reduction using a known nonzero solution

For a homogeneous second-order equation, suppose a solution $y_1$ is known. Seek $y=y_1v$ on an interval on which $y_1$ and the leading coefficient are nonzero. In standard form $y''+p(x)y'+q(x)y=0$, substitution cancels the terms with factor $v$ because $y_1$ solves the equation. The remaining equation is
$$
y_1 v''+(2y_1'+p y_1)v'=0.
$$
Solve this first-order homogeneous equation for $v'$, choosing a nonzero solution, then integrate to find $v$. The additive constant in $v$ contributes a multiple of $y_1$ and can be set to zero when constructing an independent second solution.

*Source: Paul Dawkins, Differential Equations, Lamar University, §3.5, Reduction of Order, Examples 1–2.* [Original source](https://tutorial.math.lamar.edu/classes/de/ReductionofOrder.aspx).

## Euler equations on each side of zero

For $ax^2y''+bxy'+cy=0$, with $a\ne0$, the substitution $y=x^r$ on $x>0$ gives the indicial equation $ar(r-1)+br+c=0$. On $x<0$, set $\eta=-x$ and write $u(\eta)=y(-\eta)$. The equation for $u$ has the same Euler form on $\eta>0$, so its solutions can be written with $|x|$ in place of $x$.

The leading coefficient vanishes at zero. The formulas on the two open half-lines describe solutions on those intervals. Extending a solution through zero requires examining its limits and derivatives in the original equation.

*Source: Paul Dawkins, Differential Equations, Lamar University, §6.4, Euler Equations, equation (3) and the substitution for negative x after Example 3.* [Original source](https://tutorial.math.lamar.edu/classes/DE/eulerequations.aspx).
