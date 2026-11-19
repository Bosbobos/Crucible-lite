# Gamma and Gaussian integrals

## 8.4 Gamma function

**Definition 8.4.1.** For real $a>0$, the gamma function is defined by

$$
\Gamma(a)=\int_0^\infty x^a e^{-x}\frac{dx}{x}.
$$

Integration by parts gives

$$
\begin{aligned}
\Gamma(a+1)
&=\int_0^\infty x^a e^{-x}\,dx\\
&=\left[-x^a e^{-x}\right]_0^\infty
  +a\int_0^\infty x^{a-1}e^{-x}\,dx\\
&=a\Gamma(a).
\end{aligned}
$$

Starting at $\Gamma(1)=1$, the recurrence gives $\Gamma(n)=(n-1)!$ for positive integers $n$.

*Source: §8.4, Definition 8.4.1, p. 357; PDF p. 375.*

## 5.4 Standard Normal integrals

**Definition 5.4.1.** The standard Normal $Z\sim\mathcal{N}(0,1)$ has PDF

$$
\varphi(z)=\frac{1}{\sqrt{2\pi}}e^{-z^2/2},\qquad -\infty<z<\infty.
$$

The normalizing constant makes $\varphi$ integrate to 1. Symmetry gives $E(Z)=0$. By LOTUS and the fact that $z^2e^{-z^2/2}$ is even, the variance can be written as

$$
\operatorname{Var}(Z)=E(Z^2)=\frac{2}{\sqrt{2\pi}}\int_0^\infty z^2e^{-z^2/2}\,dz.
$$

> [!solution]- Variance calculation
> Use integration by parts with $u=z$ and $dv=ze^{-z^2/2}\,dz$, so $du=dz$ and $v=-e^{-z^2/2}$.
>
> $$
> \begin{aligned}
> \operatorname{Var}(Z)
> &=\frac{2}{\sqrt{2\pi}}\left(
> \left[-ze^{-z^2/2}\right]_0^\infty+\int_0^\infty e^{-z^2/2}\,dz
> \right)\\
> &=\frac{2}{\sqrt{2\pi}}\left(0+\frac{\sqrt{2\pi}}2\right)=1.
> \end{aligned}
> $$

*Source: §5.4, Definition 5.4.1 and variance calculation, pp. 211, 214; PDF pp. 229, 232.*

## 6.4 Normal MGF

**Example 6.4.12.** The MGF of a standard Normal $Z$ is

$$
M_Z(t)=E(e^{tZ})=\int_{-\infty}^\infty e^{tz}\frac1{\sqrt{2\pi}}e^{-z^2/2}\,dz.
$$

Completing the square gives

$$
M_Z(t)=e^{t^2/2}\int_{-\infty}^\infty
\frac1{\sqrt{2\pi}}e^{-(z-t)^2/2}\,dz=e^{t^2/2},
$$

since the $\mathcal{N}(t,1)$ PDF integrates to 1.

*Source: §6.4, Example 6.4.12, p. 258; PDF p. 276.*
