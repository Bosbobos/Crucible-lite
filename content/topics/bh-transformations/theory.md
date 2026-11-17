# Transformations

## 8.1 Change of variables in one dimension

**Theorem 8.1.1.** Let $X$ have PDF $f_X$, and let $Y=g(X)$, where $g$ is differentiable and strictly increasing or strictly decreasing. With $x=g^{-1}(y)$,

$$
f_Y(y)=f_X(x)\left|\frac{dx}{dy}\right|.
$$

The support of $Y$ consists of the values $g(x)$ with $x$ in the support of $X$. The final expression must be a function of $y$.

*Proof.* If $g$ is increasing,

$$
F_Y(y)=P(g(X)\le y)=P(X\le g^{-1}(y))=F_X(g^{-1}(y)).
$$

Differentiate by the chain rule. For decreasing $g$, reversing the inequality produces a minus sign; the absolute value covers both cases.

**Example 8.1.2 (Log-Normal PDF).** If $X\sim N(0,1)$ and $Y=e^X$, then $x=\log y$, so

$$
f_Y(y)=\frac{\varphi(\log y)}y,\qquad y>0.
$$

The same result follows by differentiating $F_Y(y)=\Phi(\log y)$.

*Source: §8.1, pp. 341–342; PDF pp. 359–360.*

## 8.1 A transformation that is not one-to-one

**Example 8.1.3 (Chi-Square PDF).** Let $X\sim N(0,1)$ and $Y=X^2$. The transformation is not one-to-one, so Theorem 8.1.1 cannot be applied directly. Start from the CDF instead. For $y>0$,

$$
\begin{aligned}
F_Y(y)&=P(-\sqrt y\le X\le\sqrt y)\\
&=\Phi(\sqrt y)-\Phi(-\sqrt y)=2\Phi(\sqrt y)-1.
\end{aligned}
$$

Differentiating gives

$$
f_Y(y)=\varphi(\sqrt y)y^{-1/2},\qquad y>0.
$$

**Example 8.1.4 (Location-scale transformation).** If $Y=a+bX$, with $b\ne0$,

$$
f_Y(y)=\frac1{|b|}f_X\left(\frac{y-a}b\right).
$$

The derivative factor is required for densities. Discrete probability masses transform by matching events, without a Jacobian.

*Source: Examples 8.1.3–8.1.4 and Biohazard 8.1.6, pp. 342, 344; PDF pp. 360, 362.*

## 8.1 Change of variables in several dimensions

**Theorem 8.1.5.** Let $\mathbf X$ be a continuous random vector with joint PDF $f_{\mathbf X}$. Let $\mathbf Y=g(\mathbf X)$, where $g$ is invertible on a domain containing the support of $\mathbf X$. Assume the partial derivatives of the inverse transformation are continuous and its Jacobian determinant is nonzero. Then

$$
f_{\mathbf Y}(\mathbf y)=f_{\mathbf X}(\mathbf x)\left|\det\frac{\partial\mathbf x}{\partial\mathbf y}\right|,\qquad\mathbf x=g^{-1}(\mathbf y).
$$

The absolute determinant of the inverse Jacobian is the reciprocal of that of the forward Jacobian. Compute whichever is easier, but express the result in the new variables and specify their support.

The idea is preservation of probability: if $B=g(A)$, then $\{\mathbf X\in A\}$ and $\{\mathbf Y\in B\}$ are the same event. The change-of-variables formula for integrals converts one probability integral into the other.

*Source: Theorem 8.1.5, p. 343; PDF p. 361.*

## 8.1 Box–Muller

> [!quiz] Example 8.1.7 (Box–Muller)
> Let $U\sim\operatorname{Unif}(0,2\pi)$ and $T\sim\operatorname{Expo}(1)$ be independent. Define
> $$
> \begin{aligned}
> X&=\sqrt{2T}\cos U,\\
> Y&=\sqrt{2T}\sin U.
> \end{aligned}
> $$
> Find the joint PDF of $(X,Y)$. Are they independent? What are their marginal distributions?
>
> > [!solution]- Solution
> > The joint PDF of $(U,T)$ is $e^{-t}/(2\pi)$ for $0<u<2\pi$, $t>0$. We have $X^2+Y^2=2T$, and $U$ is the angle.
> >
> > The forward Jacobian matrix is
> > $$
> > \frac{\partial(x,y)}{\partial(u,t)}=
> > \begin{pmatrix}
> > -\sqrt{2t}\sin u&\cos u/\sqrt{2t}\\
> > \sqrt{2t}\cos u&\sin u/\sqrt{2t}
> > \end{pmatrix}.
> > $$
> > Its determinant has absolute value 1. Changing variables therefore gives
> > $$
> > f_{X,Y}(x,y)=\frac1{2\pi}e^{-(x^2+y^2)/2}=\varphi(x)\varphi(y).
> > $$
> > This holds for all real $x,y$. The density factors into two standard Normal PDFs, so $X,Y$ are independent standard Normals.

*Source: Example 8.1.7, pp. 344–345; PDF pp. 362–363.*

## 8.2 Convolutions

**Theorem 8.2.1.** For independent discrete random variables $X,Y$, the PMF of $T=X+Y$ is

$$
P(T=t)=\sum_x P(Y=t-x)P(X=x).
$$

For independent continuous variables,

$$
f_T(t)=\int_{-\infty}^{\infty}f_Y(t-x)f_X(x)\,dx.
$$

The analogous formulas conditioning on $Y$ are obtained by swapping $X$ and $Y$.

*Proof in the discrete case.* Condition on $X$ and apply total probability:

$$
\begin{aligned}
P(T=t)&=\sum_x P(X+Y=t\mid X=x)P(X=x)\\
&=\sum_x P(Y=t-x\mid X=x)P(X=x)\\
&=\sum_x P(Y=t-x)P(X=x).
\end{aligned}
$$

Independence is used in the last equality. Substituting $x$ for $X$ does not, by itself, justify dropping the condition.

For continuous variables, first obtain

$$
F_T(t)=\int_{-\infty}^{\infty}F_Y(t-x)f_X(x)\,dx,
$$

and differentiate to obtain the convolution integral. The supports of both factors determine the actual integration range.

*Source: §8.2, pp. 346–347; PDF pp. 364–365.*

## 8.4 Gamma

**Definition 8.4.1 (Gamma function).** For $a>0$,

$$
\Gamma(a)=\int_0^{\infty}x^{a-1}e^{-x}\,dx.
$$

Integration by parts gives $\Gamma(a+1)=a\Gamma(a)$. In particular, $\Gamma(n)=(n-1)!$ for positive integers $n$.

**Definition 8.4.2 (Gamma distribution).** For $a,\lambda>0$, $Y\sim\operatorname{Gamma}(a,\lambda)$ has PDF

$$
f_Y(y)=\frac{\lambda^a}{\Gamma(a)}y^{a-1}e^{-\lambda y},\qquad y>0.
$$

The second parameter is a rate. If $X\sim\operatorname{Gamma}(a,1)$, then $X/\lambda\sim\operatorname{Gamma}(a,\lambda)$. The case $a=1$ is $\operatorname{Expo}(\lambda)$.

For $X\sim\operatorname{Gamma}(a,1)$, recognizing the defining Gamma integrals gives

$$
E(X)=\frac{\Gamma(a+1)}{\Gamma(a)}=a,\qquad E(X^2)=\frac{\Gamma(a+2)}{\Gamma(a)}=a(a+1).
$$

Thus $\operatorname{Var}(X)=a$. Scaling yields

$$
E(Y)=\frac a\lambda,\qquad\operatorname{Var}(Y)=\frac a{\lambda^2},\qquad
E(Y^c)=\lambda^{-c}\frac{\Gamma(a+c)}{\Gamma(a)}\quad(c>-a).
$$

*Source: §8.4, pp. 357–359; PDF pp. 375–377.*

## 8.6 Order statistics

**Definition 8.6.1.** Sorting $X_1,\ldots,X_n$ gives order statistics $X_{(1)}\le\cdots\le X_{(n)}$, where $X_{(1)}$ is the minimum and $X_{(n)}$ the maximum.

Even if the original variables are independent, the order statistics are dependent. Sorting is not an invertible transformation, so the invertible change-of-variables theorem cannot be applied directly.

Assume now that $X_1,\ldots,X_n$ are i.i.d. continuous variables with CDF $F$ and PDF $f$. The maximum is at most $x$ exactly when all observations are at most $x$. The minimum exceeds $x$ exactly when all observations exceed $x$. Hence

$$
F_{X_{(n)}}(x)=F(x)^n,\qquad F_{X_{(1)}}(x)=1-(1-F(x))^n.
$$

**Theorem 8.6.3.** The number of observations at most $x$ has distribution $\operatorname{Bin}(n,F(x))$. Therefore

$$
P(X_{(j)}\le x)=\sum_{k=j}^{n}\binom nk F(x)^k(1-F(x))^{n-k}.
$$

**Theorem 8.6.4.**

$$
f_{X_{(j)}}(x)=n\binom{n-1}{j-1}f(x)F(x)^{j-1}(1-F(x))^{n-j}.
$$

To obtain this density, choose one observation in a tiny interval around $x$, then choose $j-1$ of the remaining $n-1$ observations to lie to its left. The rest lie to its right.

**Example 8.6.5 (Order statistics of Uniforms).** For i.i.d. standard Uniforms,

$$
f_{U_{(j)}}(x)=n\binom{n-1}{j-1}x^{j-1}(1-x)^{n-j},\qquad0<x<1.
$$

*Source: §8.6, pp. 367–370; PDF pp. 385–388. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
