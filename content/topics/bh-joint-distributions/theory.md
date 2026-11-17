# Joint distributions

## 7.1 Joint, marginal, and conditional

The joint distribution of $X$ and $Y$ describes the probability of the vector $(X,Y)$ falling into subsets of the plane. The marginal distribution of $X$ is its individual distribution, ignoring $Y$. The conditional distribution is the updated distribution after observing the other variable.

**Definition 7.1.1 (Joint CDF).**

$$
F_{X,Y}(x,y)=P(X\le x,Y\le y).
$$

**Definition 7.1.2 (Joint PMF).** For discrete variables,

$$
p_{X,Y}(x,y)=P(X=x,Y=y).
$$

A joint PMF must be nonnegative and sum to 1 over all pairs. Summing over the unwanted variable gives a marginal:

$$
p_X(x)=\sum_y p_{X,Y}(x,y),\qquad p_Y(y)=\sum_x p_{X,Y}(x,y).
$$

**Definition 7.1.4 (Conditional PMF).** For $P(X=x)>0$,

$$
P(Y=y\mid X=x)=\frac{P(X=x,Y=y)}{P(X=x)}.
$$

This is a function of $y$ with $x$ fixed. Its sum is 1. Marginals alone do not determine a joint distribution without further assumptions.

*Source: §7.1.1, pp. 278–281; PDF pp. 296–299.*

## 7.1 Joint and marginal PDFs

**Definition 7.1.12.** For continuous variables with a differentiable joint CDF,

$$
f_{X,Y}(x,y)=\frac{\partial^2}{\partial x\,\partial y}F_{X,Y}(x,y).
$$

A valid joint PDF is nonnegative and integrates to 1. For a region $A$ in the plane,

$$
P((X,Y)\in A)=\iint_A f_{X,Y}(x,y)\,dx\,dy.
$$

Probability is volume under the joint PDF above the region. The height at a point is not a probability.

**Definition 7.1.13 (Marginal PDF).**

$$
f_X(x)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dy,\qquad
f_Y(y)=\int_{-\infty}^{\infty}f_{X,Y}(x,y)\,dx.
$$

Conceptually, marginalization is simple: integrate over the unwanted variables. The integration limits must respect the support of the joint PDF.

*Source: §7.1.2, pp. 286–287; PDF pp. 304–305.*

## 7.1 Conditional PDFs and Bayes’ rule

**Definition 7.1.14.** For $f_X(x)>0$,

$$
f_{Y\mid X}(y\mid x)=\frac{f_{X,Y}(x,y)}{f_X(x)}.
$$

Fix $x$, take the slice of the joint PDF, and renormalize it so its area is 1. Conditioning on a precise continuous value is understood through a limit of conditioning on small intervals, rather than division by the probability-zero event $\{X=x\}$.

**Theorem 7.1.17 (Continuous Bayes’ rule and LOTP).**

$$
f_{Y\mid X}(y\mid x)=\frac{f_{X\mid Y}(x\mid y)f_Y(y)}{f_X(x)},
$$

$$
f_X(x)=\int_{-\infty}^{\infty}f_{X\mid Y}(x\mid y)f_Y(y)\,dy.
$$

These follow from the two factorizations of the joint PDF:

$$
f_{X,Y}(x,y)=f_{Y\mid X}(y\mid x)f_X(x)=f_{X\mid Y}(x\mid y)f_Y(y).
$$

*Source: §7.1.2, pp. 287–289; PDF pp. 305–307.*

## 7.1 Independence and the support

**Definition 7.1.18.** Continuous variables with a joint PDF are independent when

$$
f_{X,Y}(x,y)=f_X(x)f_Y(y)
$$

for all $x,y$. Equivalently, the conditional PDF of $Y$ is the marginal PDF of $Y$, unaffected by the observed value of $X$.

**Proposition 7.1.20.** If the joint PDF factors as $g(x)h(y)$ for all $x,y$, with nonnegative $g,h$, then $X$ and $Y$ are independent. The factorization must apply outside the support as well as inside it.

**Example 7.1.22 (Uniform on a region in the plane).** A uniform point in the unit square has joint PDF 1 on the square and 0 outside. Both marginals are $\operatorname{Unif}(0,1)$, and $X,Y$ are independent.

For a uniform point in the unit disk, the joint PDF is $1/\pi$ inside $x^2+y^2\le1$, and 0 outside. Now

$$
f_X(x)=\int_{-\sqrt{1-x^2}}^{\sqrt{1-x^2}}\frac1\pi\,dy=\frac2\pi\sqrt{1-x^2},\qquad -1\le x\le1.
$$

By symmetry, $Y$ has the same marginal shape. These marginals are not Uniform. Given $X=x$ with $|x|<1$,

$$
Y\mid X=x\sim\operatorname{Unif}\left(-\sqrt{1-x^2},\sqrt{1-x^2}\right).
$$

The range depends on $x$, so the variables are dependent. A constant joint density on a disk is not a product factorization over the whole plane.

More generally, a uniform distribution on a finite-area region $R$ has density $1/\operatorname{area}(R)$ inside $R$ and 0 outside. Geometric probabilities follow by integrating over the relevant part of $R$.

*Source: §7.1.2, pp. 290–293; PDF pp. 308–311.*

## 7.2 Two-dimensional LOTUS

**Theorem 7.2.1.** For a function $g$ and discrete $X,Y$,

$$
E(g(X,Y))=\sum_x\sum_y g(x,y)P(X=x,Y=y).
$$

For continuous $X,Y$ with joint PDF $f_{X,Y}$,

$$
E(g(X,Y))=\int_{-\infty}^{\infty}\int_{-\infty}^{\infty}g(x,y)f_{X,Y}(x,y)\,dx\,dy,
$$

when the expectation exists. This uses the joint distribution of $X,Y$ directly, without first finding the distribution of $g(X,Y)$.

*Source: §7.2, p. 298; PDF p. 316.*

## 7.5 Multivariate Normal

**Definition 7.5.1.** A random vector $(X_1,\ldots,X_k)$ is Multivariate Normal if every linear combination $t_1X_1+\cdots+t_kX_k$ is Normal. A constant linear combination is admitted as a degenerate Normal with variance 0.

Normal marginal distributions alone do not imply a Multivariate Normal joint distribution.

**Example 7.5.2 (Non-example of MVN).** Let $X\sim N(0,1)$, and let $S$ be an independent random sign, equally likely to be 1 or $-1$. Then $Y=SX$ is also standard Normal. But $P(X+Y=0)=1/2$, so $X+Y$ is not Normal. Hence $(X,Y)$ is not Bivariate Normal.

**Theorem 7.5.7.** Within a Multivariate Normal vector, uncorrelated components are independent. This conclusion requires joint Normality, not merely Normal marginals.

> [!quiz] Example 7.5.8 (Independence of sum and difference)
> Let $X,Y$ be independent standard Normal random variables. Find the joint distribution of $(X+Y,X-Y)$.
>
> > [!solution]- Solution
> > The vector $(X+Y,X-Y)$ is Bivariate Normal. Also,
> > $$
> > \operatorname{Cov}(X+Y,X-Y)=\operatorname{Var}(X)-\operatorname{Cov}(X,Y)+\operatorname{Cov}(Y,X)-\operatorname{Var}(Y)=0.
> > $$
> > Thus the sum and difference are independent. Both have distribution $N(0,2)$.

*Source: §7.5, pp. 309–310, 313–314; PDF pp. 327–328, 331–332. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
