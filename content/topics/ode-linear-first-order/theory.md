# First-order linear equations and models

## Integrating factors and initial values

For $\dot x+p(t)x=q(t)$, multiply by $u=e^{\int p(t)\,dt}$. Since $\dot u=pu$, the left-hand side becomes the derivative of $ux$. Thus

$$
x(t)=\frac1{u(t)}\left(\int u(t)q(t)\,dt+c\right).
$$

The constant term $c/u$ solves the associated homogeneous equation. Choose $c$ to meet the given initial value.

*Source: MIT OCW 18.03SC Differential Equations, Fall 2011, Solutions to Linear First Order ODEs, §§1–3; PDF pp. 1, 2, 3.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/539a2280949de0de6ec2d420067af6b2_MIT18_03SCF11_s5_1text.pdf).

## Inflow and outflow

Let $u(t)$ be the amount of solute in the tank. Its rate of change is the rate at which solute enters minus the rate at which it leaves. Multiply the incoming concentration by the incoming volume per unit time. For the outgoing rate, multiply the outgoing volume per unit time by the tank concentration. In a well-mixed tank that concentration is the amount divided by the volume. Both rates in the differential equation have units of amount per unit time.

*Source: OpenStax Calculus Volume 2, §4.3, Solution concentrations, equation (4.5).* [Original source](https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations).

## Resistor and capacitor in series

The voltage rise across the source is the sum $V_R+V_C$ of the two drops. For a resistor $V_R=RI$ and for a capacitor $V_C'=I/C$. Differentiate the voltage equation to obtain $RI'+I/C=V'$. The input voltage is prescribed and the current is the response.

*Source: MIT OCW 18.03SC Differential Equations, Fall 2011, Terminology: Systems and Signals, §3 RC Circuits; PDF pp. 3, 4.* [Original source](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/1096f3ea18dbd2458015154f03df2796_MIT18_03SCF11_s4_4text.pdf).
