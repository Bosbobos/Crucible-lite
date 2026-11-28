> [!definition] Derivative & higher derivatives
> For $x$ in an open interval where $f$ is defined, the derivative is the limit of the difference quotient when it exists:
> $$
> f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}
> $$
> Higher derivatives are denoted $f''$ and $f^{(n)}$.

> [!formula] Sum, product & quotient rules
> Where $f$ and $g$ have derivatives:
> $$
> \begin{gathered}
> (f + g)' = f' + g' \\[4pt]
> (fg)' = fg' + gf' \\[4pt]
> \left(\frac{f}{g}\right)' = \frac{gf' - fg'}{g^2} \qquad (g \ne 0)
> \end{gathered}
> $$

> [!trap] Interior points & piecewise formulas
> - At an interior point, $f'(x)$ exists when the difference quotient has **equal finite limits** as $h \to 0^-$ and $h \to 0^+$.
> - If the formula for $f$ changes at $x$, compute each one-sided limit from its respective branch.

> [!theorem] Interior extrema & Rolle’s theorem
> - **Interior extremum:** at an interior point where a differentiable function attains an extremum, $f'(x) = 0$.
> - **Rolle’s theorem:** if $f$ is continuous on $[a,b]$, differentiable on $(a,b)$, and $f(a) = f(b)$, then $f'(c) = 0$ for at least one $c \in (a,b)$.

> [!theorem] Mean-value theorem
> If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$, then for at least one $c \in (a,b)$:
> $$
> f(b) - f(a) = f'(c)(b - a)
> $$
> Reduces to Rolle’s theorem via $h(x) = (b - a)f(x) - x[f(b) - f(a)]$, which has equal endpoint values.
