> [!steps] Polynomial undetermined coefficients
> For $p(D)y = q(x)$ with polynomial $q$ of degree $n$ and $p(0) \ne 0$:
> 1. Form a trial polynomial of degree $n$ with unknown coefficients.
> 2. Compute its derivatives and substitute into $p(D)y = q(x)$.
> 3. Equate coefficients of each power to determine the unknowns.

> [!formula] Exponential response formula
> For $p(D)x = B e^{at}$, the particular response is:
> $$
> \begin{gathered}
> \text{Non-resonant } (p(a) \ne 0):\quad \frac{B e^{at}}{p(a)} \\[6pt]
> \text{Simple resonance } (p(a) = 0,\ p'(a) \ne 0):\quad \frac{B t e^{at}}{p'(a)}
> \end{gathered}
> $$

> [!tip] Real cosine forcing
> - Replace the real cosine input with the corresponding complex exponential forcing.
> - Solve for the complex response, then take its **real part**.

> [!trap] Applicability conditions
> - **Polynomial trial of degree $n$** requires $p(0) \ne 0$.
> - **Non-resonant formula** requires $p(a) \ne 0$; **simple-resonance formula** requires $p(a) = 0$ and $p'(a) \ne 0$.
