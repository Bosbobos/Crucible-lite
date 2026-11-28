> [!definition] Characteristic polynomial
> Substitute $x = e^{rt}$ into a homogeneous constant-coefficient ODE and divide by $e^{rt}$. For $m\ddot x + b\dot x + kx = 0$:
> $$
> m\ddot x + b\dot x + kx = 0 \;\longrightarrow\; mr^2 + br + k
> $$

> [!formula] Real modes by characteristic roots
> The general solution of a second-order constant-coefficient homogeneous equation is a linear combination of two independent real modes:
>
> | Characteristic roots | Independent real modes |
> |---|---|
> | Distinct real $r_1, r_2$ | $e^{r_1 t},\quad e^{r_2 t}$ |
> | Repeated real $r$ | $e^{rt},\quad t e^{rt}$ |
> | Complex pair $a \pm bi$ | $e^{at}\cos(bt),\quad e^{at}\sin(bt)$ |
>
> - In the complex case, the two real modes are the real and imaginary parts of $e^{(a+bi)t}$.

> [!formula] Undamped harmonic oscillator
> $$
> \ddot x + \omega^2 x = 0
> $$
> - Solutions are spanned by $\cos(\omega t)$ and $\sin(\omega t)$ (equivalently, a cosine with an amplitude and a phase).
> - Coefficients are determined from initial displacement and velocity.

> [!theorem] Order-$n$ basis & initial data
> For an $n$th-order homogeneous linear equation in normal form with continuous coefficients:
> - Any $n$ independent solutions form a **basis**.
> - Prescribing $y(t_0), y'(t_0), \ldots, y^{(n-1)}(t_0)$ determines the coefficients in their linear combination.
