# Continuous random variables

## 5.1 Probability density functions

**Definitions 5.1.1–5.1.2.** In this book, a continuous distribution has a differentiable CDF, allowing endpoints or finitely many exceptional points where the CDF is continuous but not differentiable. The probability density function is the derivative of the CDF:

$$
f(x)=F'(x).
$$

For a continuous random variable, $P(X=x)=0$ at every individual point: the CDF has no jumps. A PDF value is not a probability, and can exceed 1. To obtain a probability, integrate the PDF.

**Proposition 5.1.3.**

$$
F(x)=\int_{-\infty}^{x}f(t)\,dt.
$$

This follows from the fundamental theorem of calculus and $F(-\infty)=0$. Consequently,

$$
P(a<X\le b)=F(b)-F(a)=\int_a^b f(x)\,dx.
$$

Including or excluding the endpoints makes no difference for a continuous r.v. This freedom does not apply to discrete r.v.s.

**Theorem 5.1.5 (Valid PDFs).** A PDF is nonnegative and integrates to 1:

$$
f(x)\ge0,\qquad\int_{-\infty}^{\infty}f(x)\,dx=1.
$$

*Source: §5.1, pp. 195–197; PDF pp. 213–215.*

## 5.1 Expectation and LOTUS

**Definition 5.1.9.** For a continuous r.v. $X$ with PDF $f$,

$$
E(X)=\int_{-\infty}^{\infty}xf(x)\,dx,
$$

provided the expectation exists. This replaces the sum and PMF in the discrete definition with an integral and PDF.

**Theorem 5.1.10 (LOTUS, continuous).**

$$
E(g(X))=\int_{-\infty}^{\infty}g(x)f(x)\,dx,
$$

when the expectation exists. We use the distribution of $X$ directly; we need not first find the distribution of $g(X)$.

The expected value retains its interpretation as a center of mass, and linearity of expectation continues to hold.

*Source: §5.1, p. 200; PDF p. 218.*

## 5.2 Uniform

**Definition 5.2.1.** A random variable $U\sim\operatorname{Unif}(a,b)$, with $a<b$, has PDF

$$
f(x)=\begin{cases}\dfrac1{b-a},&a<x<b,\\0,&\text{otherwise},\end{cases}
$$

and CDF

$$
F(x)=\begin{cases}0,&x\le a,\\\dfrac{x-a}{b-a},&a<x<b,\\1,&x\ge b.\end{cases}
$$

The PDF is valid because its graph is a rectangle of width $b-a$ and height $1/(b-a)$. For the standard Uniform, $U\sim\operatorname{Unif}(0,1)$, the PDF is 1 and the CDF is $x$ on $(0,1)$.

**Proposition 5.2.2.** For a subinterval $(c,d)\subseteq(a,b)$,

$$
P(c<U<d)=\frac{d-c}{b-a}.
$$

Probability is proportional to length. This is a special property of the Uniform distribution.

**Proposition 5.2.3.** Given $c<U<d$, the conditional distribution of $U$ is $\operatorname{Unif}(c,d)$.

*Proof.* For $c<u<d$, the conditional CDF is

$$
P(U\le u\mid c<U<d)=\frac{P(c<U\le u)}{P(c<U<d)}=\frac{u-c}{d-c}.
$$

It is 0 for $u\le c$ and 1 for $u\ge d$, which is the required Uniform CDF.

*Source: §5.2, pp. 201–202; PDF pp. 219–220.*

## 5.4 Standard Normal

**Definition 5.4.1.** A standard Normal random variable $Z\sim N(0,1)$ has PDF

$$
\varphi(z)=\frac1{\sqrt{2\pi}}e^{-z^2/2},\qquad -\infty<z<\infty.
$$

Its CDF is

$$
\Phi(z)=\int_{-\infty}^{z}\varphi(t)\,dt.
$$

The PDF is symmetric about 0. It follows that $\Phi(z)=1-\Phi(-z)$ and that $-Z$ has the same distribution as $Z$.

To verify the normalizing constant, write the Gaussian integral twice and change to polar coordinates:

$$
\begin{aligned}
\left(\int_{-\infty}^{\infty}e^{-z^2/2}\,dz\right)^2
&=\int_{-\infty}^{\infty}\int_{-\infty}^{\infty}e^{-(x^2+y^2)/2}\,dx\,dy\\
&=\int_0^{2\pi}\int_0^{\infty}e^{-r^2/2}r\,dr\,d\theta=2\pi.
\end{aligned}
$$

The extra $r$ is the Jacobian of the transformation. Substituting $u=r^2/2$ makes the inner integral elementary.

Symmetry gives $E(Z)=0$. Integration by parts gives $E(Z^2)=1$, so $\operatorname{Var}(Z)=1$. More generally, all odd moments of the standard Normal are zero.

*Source: §5.4, pp. 211–214; PDF pp. 229–232.*

## 5.4 Location, scale, and standardization

**Definition 5.4.3.** If $Z\sim N(0,1)$, then $X=\mu+\sigma Z$, with $\sigma>0$, has distribution $N(\mu,\sigma^2)$.

Linearity and the variance scaling rule give $E(X)=\mu$ and $\operatorname{Var}(X)=\sigma^2$. We multiply $Z$ by the standard deviation $\sigma$, not the variance $\sigma^2$.

Conversely,

$$
\frac{X-\mu}{\sigma}\sim N(0,1).
$$

**Theorem 5.4.4.** Standardizing in the CDF, and then differentiating, gives

$$
F_X(x)=\Phi\left(\frac{x-\mu}{\sigma}\right),
$$
$$
f_X(x)=\frac1\sigma\varphi\left(\frac{x-\mu}{\sigma}\right)=\frac1{\sqrt{2\pi}\sigma}\exp\left(-\frac{(x-\mu)^2}{2\sigma^2}\right).
$$

> [!quiz] Example 5.4.6
> Let $X\sim N(-1,4)$. What is $P(|X|<3)$, exactly in terms of $\Phi$ and approximately?
>
> > [!solution]- Solution
> > Standardize with $Z=(X+1)/2$. Then
> > $$
> > P(|X|<3)=P(-1<Z<2)=\Phi(2)-\Phi(-1)\approx0.8186.
> > $$
> > The 68–95–99.7% rule gives the quick approximation $0.68+(0.95-0.68)/2=0.815$.

*Source: §5.4, pp. 215–217; PDF pp. 233–235.*

## 6.4 and 6.6 Sums of independent Normals

**Definition 6.4.1.** The moment generating function is $M_X(t)=E(e^{tX})$, if this is finite on an open interval containing 0. Otherwise the MGF does not exist.

**Example 6.6.3.** If $X_1\sim N(\mu_1,\sigma_1^2)$ and $X_2\sim N(\mu_2,\sigma_2^2)$ independently, then

$$
X_1+X_2\sim N(\mu_1+\mu_2,\sigma_1^2+\sigma_2^2).
$$

The MGF of the sum is the product of the individual MGFs:

$$
e^{\mu_1t+\sigma_1^2t^2/2}e^{\mu_2t+\sigma_2^2t^2/2}
=e^{(\mu_1+\mu_2)t+(\sigma_1^2+\sigma_2^2)t^2/2}.
$$

This is the MGF of the displayed Normal distribution. The means and variances add because the variables are independent.

*Source: Definition 6.4.1 and Example 6.6.3, pp. 255, 262; PDF pp. 273, 280.*

## 5.5 Exponential and the memoryless property

**Definition 5.5.1.** For $\lambda>0$, an r.v. $X\sim\operatorname{Expo}(\lambda)$ has PDF and CDF

$$
f(x)=\lambda e^{-\lambda x},\qquad F(x)=1-e^{-\lambda x}\quad(x>0),
$$

with PDF and CDF zero for $x\le0$. Its story is a waiting time in continuous time, with arrivals at rate $\lambda$.

For $X\sim\operatorname{Expo}(1)$, integration by parts gives $E(X)=1$ and $E(X^2)=2$, so $\operatorname{Var}(X)=1$. Scaling by $1/\lambda$ yields

$$
E(X)=\frac1\lambda,\qquad\operatorname{Var}(X)=\frac1{\lambda^2}\quad\text{for }X\sim\operatorname{Expo}(\lambda).
$$

**Definition 5.5.2 (Memoryless property).**

$$
P(X\ge s+t\mid X\ge s)=P(X\ge t),\qquad s,t>0.
$$

For the Exponential, the definition of conditional probability verifies this directly:

$$
\frac{P(X\ge s+t)}{P(X\ge s)}=\frac{e^{-\lambda(s+t)}}{e^{-\lambda s}}=e^{-\lambda t}.
$$

After waiting $s$ units without an arrival, the additional wait still has distribution $\operatorname{Expo}(\lambda)$. In particular, $E(X\mid X\ge s)=s+1/\lambda$.

*Source: §5.5, pp. 217–219; PDF pp. 235–237. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
