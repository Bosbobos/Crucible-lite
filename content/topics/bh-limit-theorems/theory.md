# Inequalities and limit theorems

## 10.1 Cauchy–Schwarz

**Theorem 10.1.1.** For random variables $X,Y$ with finite second moments,

$$
|E(XY)|\le\sqrt{E(X^2)E(Y^2)}.
$$

*Proof for $E(X^2)>0$.* For every real $t$,

$$
0\le E((Y-tX)^2)=E(Y^2)-2tE(XY)+t^2E(X^2).
$$

Minimizing the right side at $t=E(XY)/E(X^2)$ yields the inequality.

Applying the inequality to centered variables gives $|\operatorname{Corr}(X,Y)|\le1$ when both variances are positive.

*Source: §10.1.1, pp. 422–423; PDF pp. 440–441.*

## 10.1 Jensen

**Theorem 10.1.5.** For a convex function $g$,

$$
E(g(X))\ge g(E(X)),
$$

with the inequality reversed for concave $g$, when the expectations exist.

For a differentiable convex function, a tangent line at $\mu=EX$ lies below the curve. Write the tangent as $a+bx$. Then $g(X)\ge a+bX$, so

$$
E(g(X))\ge a+bE(X)=a+b\mu=g(\mu).
$$

For concave $g$, apply the result to $-g$. For example, $g(x)=x^2$ gives $E(X^2)\ge(EX)^2$.

*Source: §10.1.2, p. 425; PDF p. 443.*

## 10.1 Markov, Chebyshev, and Chernoff

**Theorem 10.1.10 (Markov).** For $a>0$,

$$
P(|X|\ge a)\le\frac{E|X|}{a}.
$$

*Proof.* $I(|X|/a\ge1)\le|X|/a$. Taking expectations and using the fundamental bridge proves the bound.

**Theorem 10.1.11 (Chebyshev).** If $EX=\mu$ and $\operatorname{Var}(X)=\sigma^2<\infty$, then for $a>0$,

$$
P(|X-\mu|\ge a)\le\frac{\sigma^2}{a^2}.
$$

*Proof.* Apply Markov to the nonnegative variable $(X-\mu)^2$ at the threshold $a^2$.

**Theorem 10.1.12 (Chernoff).** For $a>0$ and $t>0$,

$$
P(X\ge a)\le e^{-ta}E(e^{tX}).
$$

Apply Markov to $e^{tX}$. When the MGF exists, it supplies the expectation in the bound, and we can optimize over $t$.

> [!quiz] Example 10.1.13 (Bounds on a Normal tail probability)
> Let $Z\sim N(0,1)$. Compare the bounds on $P(|Z|>3)$ from Markov, Chebyshev, and Chernoff. The exact probability is $2\Phi(-3)$.
>
> > [!solution]- Solution
> > Markov gives $P(|Z|>3)\le\sqrt{2/\pi}/3\approx0.27$.
> >
> > Chebyshev gives $P(|Z|>3)\le1/9\approx0.11$.
> >
> > By symmetry and the Normal MGF, Chernoff gives $P(|Z|>3)\le2e^{-3t+t^2/2}$. This is minimized at $t=3$, giving $2e^{-9/2}\approx0.022$.

A bound is not an approximation. The Markov bound $0.27$ is correct, but calling the probability approximately $0.27$ would be a serious error: the true probability is about $0.003$.

*Source: §10.1.3, pp. 429–431; PDF pp. 447–449.*

## 10.2 Law of large numbers

Let $X_1,X_2,\ldots$ be i.i.d. with finite mean $\mu$ and finite variance $\sigma^2$. Define the sample mean

$$
\overline X_n=\frac{X_1+\cdots+X_n}{n}.
$$

Linearity and independence give

$$
E(\overline X_n)=\mu,\qquad\operatorname{Var}(\overline X_n)=\frac{\sigma^2}{n}.
$$

**Theorem 10.2.1 (Strong law).** The event $\overline X_n\to\mu$ has probability 1.

**Theorem 10.2.2 (Weak law).** For every $\varepsilon>0$,

$$
P(|\overline X_n-\mu|>\varepsilon)\longrightarrow0.
$$

*Proof of the weak law under the stated finite-variance assumptions.* Chebyshev gives

$$
P(|\overline X_n-\mu|>\varepsilon)\le\frac{\sigma^2}{n\varepsilon^2},
$$

and the right side tends to 0.

**Example 10.2.3.** For i.i.d. $\operatorname{Bern}(1/2)$ variables, the sample mean is the running proportion of Heads. The strong law says that this proportion converges to $1/2$ with probability 1. The weak law says that the chance of a fixed-size discrepancy can be made arbitrarily small by increasing $n$.

*Source: §10.2, pp. 431–432; PDF pp. 449–450.*

## 10.3 Central limit theorem

Continue to assume i.i.d. variables with finite mean $\mu$ and finite, positive variance $\sigma^2$.

**Theorem 10.3.1.**

$$
\sqrt n\,\frac{\overline X_n-\mu}{\sigma}\xrightarrow{d}N(0,1).
$$

The CDF of the standardized sample mean approaches $\Phi$. The law of large numbers describes convergence of the mean to a constant; the CLT describes the distribution after standardization.

**Approximation 10.3.2.** For large $n$, the distribution of $\overline X_n$ is approximately $N(\mu,\sigma^2/n)$.

The shape of the original distribution affects how large $n$ must be before the approximation is accurate. Highly skewed or multimodal distributions can require much larger samples. If the original variables are Normal, the sample mean is exactly Normal for every $n$.

**Example 10.3.3.** For fair coin indicators, $E(\overline X_n)=1/2$ and $\operatorname{Var}(\overline X_n)=1/(4n)$. With $n=100$, the standard deviation is $0.05$. The Normal approximation and the 68–95–99.7% rule give an approximate 95% interval $[0.40,0.60]$ for the running proportion of Heads.

*Source: §10.3, pp. 435–437; PDF pp. 453–455. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
