# Conditional expectation

## 9.1 Conditional expectation given an event

Conditional expectation is expectation using conditional probabilities. It lets us decompose complicated expectation problems by conditioning on what we wish we knew, or on the first step of an experiment.

**Definition 9.1.1.** Let $A$ be an event with positive probability. For a discrete random variable $Y$,

$$
E(Y\mid A)=\sum_y yP(Y=y\mid A).
$$

For a continuous variable,

$$
E(Y\mid A)=\int_{-\infty}^{\infty}yf(y\mid A)\,dy,
$$

where the conditional PDF is the derivative of the conditional CDF. In both cases we assume the expectation exists.

To interpret this through repeated experiments, keep only runs in which $A$ occurs and average the corresponding $Y$ values. Conditional expectation given an event is a number.

**Theorem 9.1.5 (Law of total expectation).** If $A_1,\ldots,A_n$ partition the sample space, with each $P(A_i)>0$, then

$$
E(Y)=\sum_{i=1}^{n}E(Y\mid A_i)P(A_i).
$$

*Source: §9.1, pp. 383–385; PDF pp. 401–403.*

## 9.1 First-step analysis for waiting times

**Example 9.1.8 (Geometric expectation redux).** Let $X\sim\operatorname{Geom}(p)$ count Tails before the first Heads, where each toss has probability $p$ of Heads and $q=1-p$ of Tails.

If the first toss is Heads, $X=0$. If it is Tails, one toss has been wasted and the experiment is back where it started. Thus

$$
E(X)=0\cdot p+(1+E(X))q,
$$

which gives $E(X)=q/p$.

> [!quiz] Example 9.1.9 (Time until HH vs. HT)
> Toss a fair coin repeatedly. What is the expected number of tosses until HT first appears? What about HH?
>
> > [!solution]- Solution
> > The waiting time for HT is the time for the first Heads plus the additional time to the first Tails. Each has distribution $\operatorname{FS}(1/2)$ and mean 2, so $E(W_{HT})=4$.
> >
> > For HH, condition first on the first toss, and then on the second toss if the first was Heads. With $m=E(W_{HH})$, a first Tails costs one toss and resets the experiment. After a first Heads, another Heads ends the experiment in two tosses, while Tails costs two tosses and resets it. Therefore
> > $$
> > m=\frac12\left(\frac12\cdot2+\frac12(2+m)\right)+\frac12(1+m).
> > $$
> > Solving gives $E(W_{HH})=6$.

*Source: Examples 9.1.8–9.1.9, pp. 389–390; PDF pp. 407–408.*

## 9.2 Conditional expectation given a random variable

First compute the function

$$
g(x)=E(Y\mid X=x).
$$

Use the conditional PMF or PDF of $Y$ for a fixed value $x$. Then plug in the random variable $X$.

**Definition 9.2.1.**

$$
E(Y\mid X)=g(X).
$$

This is a random variable, and specifically a function of $X$. After the experiment, when $X$ crystallizes into $x$, this random variable crystallizes into $g(x)$.

The distinction matters: $E(Y\mid A)$ is a number, but $E(Y\mid X)$ is a random variable. It makes sense to compute the mean and variance of the latter.

**Example 9.2.4.** Break a stick of length 1 at a uniformly chosen point $X$. Given $X=x$, choose $Y$ uniformly on $[0,x]$. Then

$$
E(Y\mid X=x)=x/2,\qquad E(Y\mid X)=X/2.
$$

Consequently, $E(E(Y\mid X))=1/4$, and $\operatorname{Var}(E(Y\mid X))=1/48$.

*Source: §9.2, pp. 392–393; PDF pp. 410–411.*

## 9.3 Properties of conditional expectation

The following properties apply when the indicated expectations exist.

**Theorem 9.3.1 (Dropping what’s independent).** If $X,Y$ are independent, then

$$
E(Y\mid X)=E(Y).
$$

**Theorem 9.3.2 (Taking out what’s known).**

$$
E(h(X)Y\mid X)=h(X)E(Y\mid X).
$$

When conditioning on $X$, treat $X$ and any function of it as known. In particular, $E(h(X)\mid X)=h(X)$.

**Theorem 9.3.4 (Linearity).**

$$
E(Y_1+Y_2\mid X)=E(Y_1\mid X)+E(Y_2\mid X).
$$

Linearity applies to the left side of the conditioning bar. It does not allow us to split a condition such as $X_1+X_2$.

**Example 9.3.3.** If $Z\sim N(0,1)$ and $Y=Z^2$, then $E(Y\mid Z)=Z^2$, since $Y$ is known given $Z$. But $E(Z\mid Y)=0$: given $Z^2=y$, the two possible signs have equal probabilities. Thus $E(Z\mid Y)=E(Z)$ does not imply independence.

*Source: §9.3, pp. 394–395; PDF pp. 412–413.*

## 9.3 Adam’s law

**Theorem 9.3.7 (Adam’s law).**

$$
E(E(Y\mid X))=E(Y).
$$

*Proof in the discrete case.* Apply LOTUS to $g(X)=E(Y\mid X)$, and then use total probability:

$$
\begin{aligned}
E(g(X))&=\sum_x\sum_y yP(Y=y\mid X=x)P(X=x)\\
&=\sum_y y\sum_xP(X=x,Y=y)\\
&=\sum_y yP(Y=y)=E(Y).
\end{aligned}
$$

This is also called the law of iterated expectation or tower property. It is a more compact and general form of the law of total expectation, applying in the continuous case too.

The strategy is to condition on a variable we wish we knew, obtain $E(Y\mid X)$ while treating $X$ as known, and then take its expectation.

**Theorem 9.3.8 (Extra conditioning).**

$$
E(E(Y\mid X,Z)\mid Z)=E(Y\mid Z).
$$

*Source: §9.3, pp. 395–396; PDF pp. 413–414.*

## 9.5 Conditional variance and Eve’s law

**Definition 9.5.1.**

$$
\operatorname{Var}(Y\mid X)=E\bigl((Y-E(Y\mid X))^2\mid X\bigr)=E(Y^2\mid X)-(E(Y\mid X))^2.
$$

Like conditional expectation, conditional variance is a random variable and a function of $X$.

**Example 9.5.3.** For $Z\sim N(0,1)$ and $Y=Z^2$, $\operatorname{Var}(Y\mid Z)=0$, because $Y$ is known given $Z$. In the opposite direction,

$$
\operatorname{Var}(Z\mid Y)=E(Z^2\mid Y)-(E(Z\mid Y))^2=Y.
$$

**Theorem 9.5.4 (Eve’s law).** For $Y$ with finite second moment,

$$
\operatorname{Var}(Y)=E(\operatorname{Var}(Y\mid X))+\operatorname{Var}(E(Y\mid X)).
$$

*Proof.* Let $g(X)=E(Y\mid X)$. Adam’s law gives $Eg(X)=EY$. Then

$$
E(\operatorname{Var}(Y\mid X))=E(Y^2)-E(g(X)^2),
$$

$$
\operatorname{Var}(E(Y\mid X))=E(g(X)^2)-(EY)^2.
$$

Add these equations. The two terms represent average within-group variation and variation between group means.

*Source: §9.5, pp. 400–401; PDF pp. 418–419. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
