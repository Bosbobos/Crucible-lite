> [!formula] Integrating factor & general solution
> For $\dot x + p(t)x = q(t)$, multiplying by $u(t) = e^{\int p(t)\,dt}$ (so $\dot u = pu$) turns the left-hand side into the derivative of $ux$:
> $$
> \begin{gathered}
> u(t) = e^{\int p(t)\,dt} \\[6pt]
> x(t) = \frac{1}{u(t)}\!\left(\int u(t)q(t)\,dt + c\right)
> \end{gathered}
> $$
> - The term $c/u$ solves the associated homogeneous equation; choose $c$ to meet the given initial value.

> [!steps] Well-mixed tank model
> Let $u(t)$ be the amount of solute in the tank:
> - **Balance law:** rate of change of $u(t)$ equals incoming rate minus outgoing rate (both in amount per unit time).
> - **Incoming rate:** incoming concentration $\times$ incoming volume per unit time.
> - **Outgoing rate:** tank concentration $\times$ outgoing volume per unit time, where tank concentration is amount divided by volume.

> [!formula] Series RC circuit
> From $V = V_R + V_C$ with $V_R = RI$ and $V_C' = I/C$, differentiating gives:
> $$
> R I' + \frac{I}{C} = V'
> $$
> - Input voltage $V$ is prescribed; current $I$ is the response.
