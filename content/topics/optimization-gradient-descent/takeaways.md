> [!summary] Ключевые выводы
> - Descent iteration: $x^{(k+1)} = x^{(k)} + \alpha^{(k)} d^{(k)}$; a strict descent direction has $\nabla_{d^{(k)}} f(x^{(k)}) < 0$.
> - Step size is $\alpha^{(k)}\|d^{(k)}\|$; it equals the step factor only when $\|d^{(k)}\| = 1$.
> - Exponential decay $\alpha^{(k)} = \gamma^k\alpha^{(0)}$ bounds the total travel by $\delta\alpha^{(0)}/(1-\gamma)$.
> - Line search: minimize $f(x + \alpha d)$ over $\alpha$.
> - Sufficient decrease: $f(x^{(k+1)}) \le f(x^{(k)}) + \beta\alpha\nabla_{d^{(k)}} f(x^{(k)})$ with $\beta \in [0, 1)$; backtracking shrinks $\alpha$ until it holds.
> - Gradient descent: $d^{(k)} = -g^{(k)}/\|g^{(k)}\|$, or unnormalized $x^{(k+1)} = x^{(k)} - \alpha g^{(k)}$; with exact line search successive directions are orthogonal.
