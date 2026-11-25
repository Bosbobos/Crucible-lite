# Мост: простейшее волновое уравнение

## Characteristic coordinates

For the one-dimensional wave equation $y_{tt}=a^2y_{xx}$, put $\xi=x-at$ and $\eta=x+at$. The chain rule gives $\partial_x=\partial_\xi+\partial_\eta$ and $\partial_t=-a\partial_\xi+a\partial_\eta$. Thus the differential equation reduces to $y_{\xi\eta}=0$. Integration gives
$$
y(x,t)=A(x-at)+B(x+at).
$$
The terms represent profiles traveling at speed $a$ in opposite directions.

*Source: Jiří Lebl, Notes on Diffy Qs, §4.8.1, Change of variables.* [Original source](https://www.jirka.org/diffyqs/html/dalemb_section.html#dalemb:changeofvars).

## D’Alembert’s formula

The initial values give $A+B=F$ and $-aA'+aB'=G$. Integrating the second equation and using the first gives
$$
y(x,t)=\frac{F(x-at)+F(x+at)}{2}
+\frac1{2a}\int_{x-at}^{x+at}G(s)\,ds.
$$
For $F$ twice continuously differentiable and $G$ continuously differentiable the two profiles are twice continuously differentiable and satisfy the equation. At $t=0$ the integral vanishes and the two copies of $F$ give $F(x)$. For the velocity, the fundamental theorem of calculus gives the sum $\tfrac12(G(x-at)+G(x+at))$ from the moving endpoints. The terms in $F'$ cancel at $t=0$.

*Source: Jiří Lebl, Notes on Diffy Qs, §4.8.2 and §4.8.4, equation (4.17) and the discussion of differentiability.* [Original source](https://www.jirka.org/diffyqs/html/dalemb_section.html).

## Fixed endpoints and domain of dependence

On $[0,L]$ with both ends fixed, take odd $2L$-periodic extensions of the initial displacement and velocity. At either end the two displacement terms cancel by oddness about that end, and the velocity integrand is odd on the interval centered there. Thus the formula satisfies both endpoint conditions. Smooth initial data on $[0,L]$ can lose differentiability under extension if their endpoint values or derivatives do not match. The formula at $(x,t)$ only uses data between $x-at$ and $x+at$.

*Source: Jiří Lebl, Notes on Diffy Qs, §4.8.3–4.8.4, exercise 4.8.1 and the smoothness and propagation remarks.* [Original source](https://www.jirka.org/diffyqs/html/dalemb_section.html).
