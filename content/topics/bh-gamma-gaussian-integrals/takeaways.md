> [!definition] Gamma function & recurrence
> For real $a>0$, integration by parts yields the recurrence and factorial values (positive integers $n$):
> $$
> \begin{gathered}
> \Gamma(a) = \int_0^\infty x^a e^{-x}\,\frac{dx}{x} \\[6pt]
> \Gamma(a+1) = a\Gamma(a), \qquad \Gamma(1) = 1, \qquad \Gamma(n) = (n-1)!
> \end{gathered}
> $$

> [!formula] Standard Normal PDF & variance integral
> For $Z\sim\mathcal{N}(0,1)$, $\varphi$ integrates to $1$ on $(-\infty,\infty)$ and symmetry gives $E(Z)=0$:
> $$
> \begin{gathered}
> \varphi(z) = \frac{1}{\sqrt{2\pi}}e^{-z^2/2} \qquad (-\infty<z<\infty) \\[6pt]
> \operatorname{Var}(Z) = E(Z^2) = \frac{2}{\sqrt{2\pi}}\int_0^\infty z^2 e^{-z^2/2}\,dz = 1
> \end{gathered}
> $$
> The variance integral is evaluated by integration by parts with $u=z$ and $dv=ze^{-z^2/2}\,dz$.

> [!formula] Standard Normal MGF
> Completing the square reduces the integral to the $\mathcal{N}(t,1)$ PDF, which integrates to $1$:
> $$
> \begin{aligned}
> M_Z(t) = E(e^{tZ}) &= \int_{-\infty}^{\infty} e^{tz}\frac{1}{\sqrt{2\pi}}e^{-z^2/2}\,dz \\[6pt]
> &= e^{t^2/2}\int_{-\infty}^{\infty} \frac{1}{\sqrt{2\pi}}e^{-(z-t)^2/2}\,dz = e^{t^2/2}
> \end{aligned}
> $$
