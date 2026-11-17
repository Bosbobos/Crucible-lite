# Expectation, variance, and covariance

## 4.1 Definition of expectation

**Definition 4.1.1.** The expected value, or mean, of a discrete random variable $X$ is

$$
E(X)=\sum_x xP(X=x),
$$

where the sum is over its support. This is a weighted average of the values $X$ can take, weighted by their probabilities. For an infinite support, a finite expectation requires $\sum_x|x|P(X=x)<\infty$.

For a fair six-sided die, $E(X)=(1+2+\cdots+6)/6=3.5$. The random variable never equals its mean in this example. For $X\sim\operatorname{Bern}(p)$, $E(X)=1p+0(1-p)=p$.

The abbreviation $EX^2$ means $E(X^2)$, not $(EX)^2$. Unless parentheses explicitly indicate otherwise, expectation is taken at the very end.

*Source: §4.1, pp. 137–140; PDF pp. 155–158.*

## 4.2 Linearity of expectation

**Theorem 4.2.1.** For random variables with finite expectations and any constant $c$,

$$
E(X+Y)=E(X)+E(Y),\qquad E(cX)=cE(X).
$$

Linearity holds even if $X$ and $Y$ are dependent. In the extreme case where $X$ always equals $Y$, both sides of $E(X+Y)=E(X)+E(Y)$ equal $2E(X)$.

*Proof for a discrete sample space.* Instead of grouping outcomes by the value assigned by $X$, take the weighted average over individual outcomes $s$:

$$
E(X)=\sum_s X(s)P(\{s\}).
$$

This uses the same weights for every random variable on the sample space. Therefore

$$
\begin{aligned}
E(X)+E(Y)&=\sum_s X(s)P(\{s\})+\sum_s Y(s)P(\{s\})\\
&=\sum_s(X(s)+Y(s))P(\{s\})=E(X+Y).
\end{aligned}
$$

*Source: §4.2, pp. 140–141; PDF pp. 158–159.*

## 4.4 Indicator random variables and the fundamental bridge

The indicator $I_A$ is 1 if $A$ occurs and 0 otherwise. Theorem 4.4.1 gives

$$
I_A^k=I_A\quad(k=1,2,\ldots),\qquad I_{A^c}=1-I_A,
$$
$$
I_{A\cap B}=I_AI_B,\qquad I_{A\cup B}=I_A+I_B-I_AI_B.
$$

**Theorem 4.4.2 (Fundamental bridge).** The probability of an event is the expected value of its indicator:

$$
E(I_A)=P(A).
$$

Indeed, $I_A$ is Bernoulli with parameter $P(A)$. A complicated counting random variable can often be expressed as a sum of indicators. The bridge gives the expectation of each indicator; linearity then gives the expectation of the sum.

In a problem counting the number of [noun]s, create an indicator for each potential [noun]. Choosing what to index is part of the method.

> [!quiz] Example 4.4.4 (Matching continued)
> A well-shuffled deck has $n$ cards labeled 1 through $n$. A card is a match if its position equals its label. Let $X$ be the number of matches. Find $E(X)$.
>
> > [!solution]- Solution
> > Write $X=I_1+\cdots+I_n$, where $I_j$ indicates that the $j$th card is a match. By symmetry and the fundamental bridge, $E(I_j)=1/n$. Thus $E(X)=n\cdot(1/n)=1$.
> >
> > The indicators are not independent, but independence is not needed for linearity.

*Source: §4.4, pp. 151–153; PDF pp. 169–171.*

## 4.5 Law of the unconscious statistician

In general, $E(g(X))$ is not $g(E(X))$. One way to find $E(g(X))$ would be to find the distribution of $g(X)$ first. LOTUS avoids that step.

**Theorem 4.5.1 (LOTUS).** For a discrete random variable $X$ and a function $g:\mathbb R\to\mathbb R$,

$$
E(g(X))=\sum_x g(x)P(X=x),
$$

when this expectation exists. We use the PMF of $X$, not the PMF of $g(X)$.

*Proof.* In the ungrouped expectation $\sum_s g(X(s))P(\{s\})$, group outcomes according to the value $X(s)=x$. Within each group, $g(X(s))=g(x)$, and the total weight of the group is $P(X=x)$. This yields the displayed sum.

*Source: §4.5, pp. 156–157; PDF pp. 174–175.*

## 4.6 Variance

**Definition 4.6.1.** The variance and standard deviation are

$$
\operatorname{Var}(X)=E\bigl((X-EX)^2\bigr),\qquad \operatorname{SD}(X)=\sqrt{\operatorname{Var}(X)}.
$$

The mean describes the center of mass; variance describes spread. The average signed deviation $E(X-EX)$ is zero, so we average squared deviations instead. Standard deviation has the same units as $X$.

**Theorem 4.6.2.** For an r.v. with finite second moment,

$$
\operatorname{Var}(X)=E(X^2)-(EX)^2.
$$

*Proof.* Put $\mu=EX$ and expand:

$$
E((X-\mu)^2)=E(X^2)-2\mu EX+\mu^2=E(X^2)-\mu^2.
$$

The basic properties are

$$
\operatorname{Var}(X+c)=\operatorname{Var}(X),\qquad \operatorname{Var}(cX)=c^2\operatorname{Var}(X).
$$

Variance is nonnegative, and is zero exactly when $X$ is constant with probability 1. It is not linear. For independent $X,Y$, the variance of the sum is the sum of the variances; for dependent variables, this need not hold.

*Source: §4.6, pp. 158–159; PDF pp. 176–177.*

## 7.3 Covariance and correlation

**Definition 7.3.1.** For random variables with finite second moments,

$$
\operatorname{Cov}(X,Y)=E\bigl((X-EX)(Y-EY)\bigr)=E(XY)-E(X)E(Y).
$$

Positive covariance indicates a tendency to move in the same direction relative to the means; negative covariance indicates a tendency to move in opposite directions.

**Theorem 7.3.2.** Independent random variables are uncorrelated. Their joint distribution factors, so LOTUS gives $E(XY)=E(X)E(Y)$.

The converse is false. Let $X\sim N(0,1)$ and $Y=X^2$. By symmetry $E(X^3)=0$, so $\operatorname{Cov}(X,Y)=0$. Yet $Y$ is determined by $X$, and the variables are not independent. Covariance measures linear association, so nonlinear dependence can remain when covariance is zero.

Covariance is symmetric and linear in each argument. In particular,

$$
\operatorname{Var}(X+Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)+2\operatorname{Cov}(X,Y),
$$

and

$$
\operatorname{Var}\left(\sum_{j=1}^{n}X_j\right)=\sum_{j=1}^{n}\operatorname{Var}(X_j)+2\sum_{i<j}\operatorname{Cov}(X_i,X_j).
$$

For independent variables, the covariance terms vanish. For a difference,

$$
\operatorname{Var}(X-Y)=\operatorname{Var}(X)+\operatorname{Var}(Y)-2\operatorname{Cov}(X,Y).
$$

Subtracting variances is not the rule, even when the variables are independent.

**Definition 7.3.4 (Correlation).** If both variances are positive,

$$
\operatorname{Corr}(X,Y)=\frac{\operatorname{Cov}(X,Y)}{\sqrt{\operatorname{Var}(X)\operatorname{Var}(Y)}}.
$$

*Source: §7.3, pp. 300–301, 303; PDF pp. 318–319, 321. Blitzstein–Hwang, Introduction to Probability, 1st edition (2015).*
