> [!definition] Directional derivatives & gradient
> For a scalar field $f$ on a domain in $\mathbb{R}^n$, the directional derivative at $a$ along $y$ is $\left.\frac{d}{dt} f(a + ty)\right|_{t=0}$; taking $y = e_k$ gives the $k$th partial derivative $D_k f(a)$.
>
> When $f$ is differentiable at $a$:
> $$
> \begin{gathered}
> \nabla f(a) = \bigl(D_1 f(a), \ldots, D_n f(a)\bigr) \\[4pt]
> f'(a; y) = \nabla f(a) \cdot y
> \end{gathered}
> $$

> [!definition] Total derivative & linearization
> Differentiability at $a$ means there is a linear transformation $T_a$ such that:
> $$
> \begin{gathered}
> f(a + v) = f(a) + T_a(v) + \|v\|\,E(a, v) \\[4pt]
> E(a, v) \to 0 \quad \text{as } \|v\| \to 0
> \end{gathered}
> $$
> For a scalar field, $T_a(v) = \nabla f(a) \cdot v$ approximates the change in $f$.

> [!formula] Level sets, normals & tangent planes
> For a differentiable curve $r(t)$ lying on a level set $f(x) = c$, and at a point $a$ where $\nabla f(a) \ne 0$:
> $$
> \begin{gathered}
> \nabla f(r(t)) \cdot r'(t) = 0 \\[4pt]
> \text{Tangent plane at } a: \quad \nabla f(a) \cdot (x - a) = 0
> \end{gathered}
> $$
> Where $\nabla f(a) \ne 0$, the gradient $\nabla f(a)$ is normal to the level surface.
