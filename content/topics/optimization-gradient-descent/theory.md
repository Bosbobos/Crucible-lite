# Gradient descent and step factors

## Descent direction iteration

Descent direction methods incrementally improve a design point $x$ by taking a step that attempts to minimize the objective value based on a local model, for example a first- or second-order Taylor approximation. They start with a design point $x^{(1)}$ and generate a sequence of iterates that converge to a local minimum. Each iteration:

1. Check whether $x^{(k)}$ satisfies the termination conditions. If it does, terminate; otherwise proceed.
2. Determine the descent direction $d^{(k)}$ using local information such as the gradient or Hessian. A strict definition of descent direction requires $\nabla_{d^{(k)}} f(x^{(k)})<0$, which guarantees that moving an infinitesimal amount in direction $d^{(k)}$ decreases the objective.
3. Determine the step factor $\alpha^{(k)}$, sometimes referred to as a learning rate.
4. Compute the next design point according to
$$
x^{(k+1)} \leftarrow x^{(k)} + \alpha^{(k)} d^{(k)}.
$$

*Source: Mykel J. Kochenderfer, Tim A. Wheeler, Algorithms for Optimization, 2nd edition, MIT Press, 2026 (PDF of 2026-09-05), §4.1, pp. 61–62; PDF pp. 81–82.*

## Step factors and line search

The step size at iteration $k$ is the distance from $x^{(k)}$ to $x^{(k+1)}$. If $\|d^{(k)}\|=1$, the step size is the same as the step factor; otherwise it is $\alpha^{(k)}\|d^{(k)}\|$. Large fixed steps tend to converge faster but risk overshooting the minimum; smaller steps are more stable but can converge more slowly.

A common decay scheme multiplies the step factor by a constant $\gamma$ with $0<\gamma<1$ at each iteration:
$$
\alpha^{(k)} = \gamma^k\alpha^{(0)} = \gamma\,\alpha^{(k-1)}.
$$
If $\|d^{(k)}\|\le\delta$ for all $k$, the total distance travelled is bounded by $\sum_{k=0}^{\infty}\delta\alpha^{(0)}\gamma^k=\dfrac{\delta\alpha^{(0)}}{1-\gamma}$, so the iteration can stall before reaching a minimum.

Instead of a fixed or decaying step factor, line search directly optimizes the step factor along a direction $d$:
$$
\underset{\alpha}{\text{minimize}}\; f(x+\alpha d).
$$
This is a univariate optimization problem; its derivative is the directional derivative along $d$ at $x+\alpha d$.

*Source: Mykel J. Kochenderfer, Tim A. Wheeler, Algorithms for Optimization, 2nd edition, MIT Press, 2026 (PDF of 2026-09-05), §§4.2–4.3, pp. 62–64; PDF pp. 82–84.*

## Sufficient decrease

Approximate line search looks for a step size that satisfies the Wolfe conditions with a small number of evaluations. A first-order approximation of the objective at $x^{(k+1)}=x^{(k)}+\alpha d^{(k)}$ is $f(x^{(k)})+\alpha\nabla_{d^{(k)}}f(x^{(k)})$. The first Wolfe condition (sufficient decrease) requires a fraction $\beta\in[0,1)$ of the decrease predicted by this approximation:
$$
f(x^{(k+1)}) \le f(x^{(k)}) + \beta\alpha\nabla_{d^{(k)}} f(x^{(k)}).
$$
If $\beta=0$, any decrease is acceptable. If $\beta=1$, the line search could fail to find a step factor that satisfies the condition.

Backtracking line search starts with a large value of $\alpha$ and decreases it by a constant factor until the sufficient decrease condition is satisfied.

*Source: Mykel J. Kochenderfer, Tim A. Wheeler, Algorithms for Optimization, 2nd edition, MIT Press, 2026 (PDF of 2026-09-05), §4.4.1, pp. 65–66; PDF pp. 85–86.*

## Gradient descent

The gradient descent method uses the gradient $g^{(k)}=\nabla f(x^{(k)})$ to select the descent direction. From the first-order Taylor approximation
$$
f(x^{(k)}+\alpha d)\approx f(x^{(k)})+\alpha d^\top g^{(k)},
$$
the direction with $\|d\|=1$ that minimizes this approximation is the direction of steepest descent, opposite the gradient:
$$
d^{(k)}=-\frac{g^{(k)}}{\|g^{(k)}\|}.
$$
Some implementations do not normalize the descent direction; then the step is $x^{(k+1)}=x^{(k)}-\alpha g^{(k)}$, and $\alpha$ does not correspond to the step length.

Following the direction of steepest descent leads to improvement provided the objective is smooth, $\alpha$ is sufficiently small, and the gradient is not zero. If the step size is optimized at each step, $\nabla f(x^{(k)}+\alpha d^{(k)})^\top d^{(k)}=0$, hence $d^{(k+1)\top}d^{(k)}=0$: successive directions are orthogonal and the search path is jagged in narrow valleys.

*Source: Mykel J. Kochenderfer, Tim A. Wheeler, Algorithms for Optimization, 2nd edition, MIT Press, 2026 (PDF of 2026-09-05), §5.1, pp. 77–78; PDF pp. 97–98.*
