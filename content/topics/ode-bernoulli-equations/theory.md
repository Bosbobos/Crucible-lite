# Bernoulli equations and solution branches

## Reducing a Bernoulli equation to linear form

In a Bernoulli equation $y'+p(x)y=q(x)y^n$ with $n\ne0,1$, work first on an interval where the powers of $y$ are defined and the change of variable is valid. Multiplication by $y^{-n}$ followed by $v=y^{1-n}$ gives
$$
v'+(1-n)p(x)v=(1-n)q(x).
$$
Solve the linear equation for $v$, then invert the substitution on the branch compatible with the initial value. Check the domain of the inverse when determining the interval of validity.

*Source: Paul Dawkins, Differential Equations, Lamar University, §2.4, Bernoulli Differential Equations, equations (1)–(4) and Examples 2–4.* [Original source](https://tutorial.math.lamar.edu/classes/de/bernoulli.aspx).

## Solutions excluded by a substitution

Dividing by a power of $y$ restricts the calculation to nonzero solutions. Test $y\equiv0$ in the original equation whenever the right-hand side is defined at zero.

In the example $y'=y+e^{-2t}y^2$, the substitution $v=1/y$ gives $v'+v=-e^{-2t}$. It yields the family $y=(Ce^{-t}+e^{-2t})^{-1}$ on intervals where the denominator is nonzero. The original equation also has the equilibrium $y\equiv0$, which the substitution cannot recover.

*Source: Marshall Hampton, Introduction to ODEs and Linear Algebra, University of Minnesota Duluth, First Order ODE Fundamentals, Bernoulli equation example.* [Original source](https://www.d.umn.edu/~mhampton/ODELA/FirstOrder/).
