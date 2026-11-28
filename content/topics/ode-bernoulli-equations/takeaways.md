> [!definition] Bernoulli equation
> $$
> y' + p(x)y = q(x)y^n, \qquad n \ne 0, 1
> $$
> - Work first on an interval where the powers of $y$ are defined and the change of variable is valid.

> [!formula] Reduction to linear form
> Multiply by $y^{-n}$ and substitute $v = y^{1-n}$:
> $$
> v' + (1-n)p(x)v = (1-n)q(x)
> $$

> [!steps] Branch & interval of validity
> 1. Solve the reduced linear equation for $v$.
> 2. Invert $v = y^{1-n}$ on the **branch** compatible with the initial value.
> 3. Check the domain of the inverse when determining the interval of validity.

> [!trap] Excluded zero solution
> - Dividing by a power of $y$ restricts the calculation to **nonzero** solutions.
> - Test $y \equiv 0$ in the original equation whenever the right-hand side is defined at zero.
> - Example: for $y' = y + e^{-2t}y^2$, setting $v = 1/y$ gives $v' + v = -e^{-2t}$ and $y = (Ce^{-t} + e^{-2t})^{-1}$ where the denominator is nonzero, missing the equilibrium $y \equiv 0$.
