# Chapter 16: Transformations

## Transformations

Let $X$ have a continuous distribution and let $Y = g(X)$ be a function of $X$. We know how to find $E(Y)$, assuming the expectation exists. In this chapter we will develop a method for finding the density of $Y$ in terms of $g$ and the density of $X$.

The method is only valid for "well behaved" functions $g$. We will define what "well behaved" means in this context. It turns out that the class of well behaved functions is rich enough to cover a large set of interesting random variables.

We will start by studying properties of the exponential distribution which was introduced in the previous chapter. We will recognize that all exponential random variables are linear transformations of one of them. This observation will lead us to a general formula for the density of a function of a random variable.

*Source: Adhikari & Pitman, Data 140 Textbook, Transformations, rev 251e102.*

## 16.1 Linear Transformations

Linear transformations are both simple and ubiquitous: every time you change units of measurement, for example to standard units, you are performing a linear transformation.

### Linear Transformation: Exponential Density

Let $T$ have the exponential $(\lambda)$ distribution and let $T_1 = \lambda T$. Then $T_1$ is a linear transformation of $T$. Therefore

$$
E(T_1) = \lambda E(T) = 1 ~~~ \text{and} ~~~ SD(T_1) = \lambda SD(T) = 1
$$

The parameter $\lambda$ has disappeared in these results. Let's see how that follows from the distribution of $T_1$. The cdf of $T_1$ is

$$
F_{T_1}(t) = P(T_1 \le t) = P(T \le t/\lambda) = 1 - e^{-\lambda (t/\lambda)}
= 1 - e^{-t}
$$

That's the cdf of the exponential $(1)$ distribution, consistent with the expectation and SD we found above.

To summarize, if $T$ has the exponential $(\lambda)$ distribution then the distribution of $T_1 = \lambda T$ is exponential $(1)$.

You can think of the exponential $(1)$ distribution as the fundamental member of the family of exponential distributions. All others in the family can be found by changing the scale of measurement, that is, by multiplying by a constant.

If $T_1$ has the exponential $(1)$ distribution, then $T = \frac{1}{\lambda}T_1$ has the exponential $(\lambda)$ distribution. The factor $1/\lambda$ is called the *scale parameter*.

Here are graphs of the densities of $T_1$ and $T = \frac{1}{2}T_1$. By the paragraph above, $T$ has the exponential $(2)$ distribution.

![Exponential densities with rates 1 and 2](/source-figures/d140-ch16-s01-fig1.png)

The formulas for the two densities are

$$
f_{T_1} (s) = e^{-s} ~~~~~~~~~~~~~~ f_T(t) = 2e^{-2t}
$$

Let's try to understand the relation between these two densities in a way that will help us generalize what we are seeing in this example.

The relation between the two random variables is $T = \frac{1}{2}T_1$.

- For any $t$, the chance that $T$ is near $t$ is the same as the chance that $T_1$ is near $s = 2t$. This explains the factor $e^{-2t}$ in the density of $T$.
- If we think of $T_1$ as a point on the horizontal axis, then to create $T$ you have to divide $T_1$ by $2$. So the transformation consists of halving all distances on the horizontal axis. The total area under the density of $T$ must equal $1$, so we have to compensate by doubling all distances on the vertical axis. This explains the factor $2$ in the density of $T$.

> [!quiz] Quick Check
> If $T$ is exponential $(\lambda)$ and $c > 0$, then $S = cT$ is exponential with one of the following rates. Which one?
>
> $c\lambda$, $\frac{c}{\lambda}$, $\frac{\lambda}{c}$
>
> > [!answer]- Answer
> > $\frac{\lambda}{c}$

[🎥 Linear Change of Variable](https://www.youtube.com/watch?v=MA40E9QPCjU)

### Linear Change of Variable Formula for Densities
We use the same idea to find the density of a linear transformation of a random variable.

Let $X$ be a random variable with density $f_X$, and let $Y = aX + b$ for constants $a \ne 0$ and $b$. Let $f_Y$ be the density of $Y$. Then

$$
f_Y(y) ~ = ~ f_X\big( \frac{y-b}{a}\big) \frac{1}{\lvert a \rvert}
$$

Let's take this formula in two pieces, as in the exponential example.
- For $Y$ to be $y$, $X$ has to be $(y-b)/a$.
- The linear function $y = ax+b$ involves multiplying distances along the horizontal axis by $\lvert a \rvert$; the sign of $a$ doesn't affect distances. To get a density, we have to compensate by dividing all vertical distances by $\lvert a \rvert$.

This is a good way to understand the formula, and will help you understand the corresponding formula for non-linear transformations.

For a formal proof, start with the case $a > 0$.

$$
F_Y(y) = P(aX+b \le y) = P\big(X \le \frac{y-b}{a}\big) = F_X\big(\frac{y-b}{a}\big)
$$

By the chain rule of differentiation,

$$
f_Y(y) = f_X\big(\frac{y-b}{a}\big) \cdot \frac{1}{a}
$$

If $a < 0$ then division by $a$ causes the direction of the inequality to switch:

$$
F_Y(y) = P(aX+b \le y) = P\big(X \ge \frac{y-b}{a}\big) = 1 - F_X\big(\frac{y-b}{a}\big)
$$

Now the chain rule yields

$$
f_Y(y) ~ = ~ -f_X\big(\frac{y-b}{a}\big) \cdot \frac{1}{a}
~ = ~ f_X\big(\frac{y-b}{a}\big) \cdot \frac{1}{\lvert a \rvert}
$$

> [!quiz] Quick Check
> $V$ has density $f$ on the whole real line.
>
> (a) Write the density of $W = 5 + 3V$ in terms of $f$.
>
> (b) Write the density of $W = 5 - 3V$ in terms of $f$.
>
> > [!answer]- Answer
> > (a) For all $w$, $f_W(w) = f\big(\frac{w-5}{3}\big)\cdot\frac{1}{3}$
> >
> > (b) For all $w$, $f_W(w) = f\big(\frac{w-5}{-3}\big)\cdot\frac{1}{3}$

### The Normal Densities
Let $Z$ have the standard normal density

$$
\phi(z) ~ = ~ \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}z^2}, ~~~ -\infty < z <
\infty
$$

Let $X = \sigma Z + \mu$ for constants $\mu$ and $\sigma$ with $\sigma > 0$. Then for any real number $x$, the density of $X$ is

$$
\begin{align*}
f_X(x) ~ &= ~ \phi\big( \frac{x-\mu}{\sigma} \big) \frac{1}{\sigma} \\ \\
&= ~ \frac{1}{\sqrt{2\pi}\sigma} e^{-\frac{1}{2} \big( \frac{x-\mu}{\sigma} \big)^2}
\end{align*}
$$

Thus every normal random variable is a linear transformation of a standard normal variable.

> [!quiz] Quick Check
> Let $X$ have the normal distribution with mean $0$ and variance $90$. Write $X$ as a linear function of a standard normal random variable.
>
> > [!answer]- Answer
> > $X = \sqrt{90}Z$ where $Z$ is $X$ in standard units and hence standard normal

### The Uniform Densities, Revisited
Let the distribution of $U$ be uniform on $(0, 1)$ and for constants $b > a$ let $V = (b-a)U + a$. In an earlier section we saw that $V$ has the uniform distribution on $(a, b)$. But let's see what's involved in confirming that result using our new formula.

First it is a good idea to be clear about the possible values of $V$. Since the possible values of $U$ are in $(0, 1)$, the possible values of $V$ are in $(a, b)$.

At $v \in (a, b)$, the density of $V$ is

$$
f_V(v) ~ = ~ f_U\big( \frac{v - a}{b-a} \big) \frac{1}{b-a} ~ = ~
1 \cdot \frac{1}{b-a} ~ = ~ \frac{1}{b-a}
$$

That's the uniform density on $(a, b)$.

*Source: Adhikari & Pitman, Data 140 Textbook, §16.1 Linear Transformations, rev 251e102.*

## 16.2 Monotone Functions

If $X$ is discrete, and $g$ is a monotone function, then finding the distribution of the random variable $Y = g(X)$ is straightforward: convert each possible value of $X$ by applying $g$ and leave the probabilities alone.

For example, if $X$ is uniform on the three values $0, 1, 2$, and $Y = e^X$, then the you can just augment the distribution table of $X$ by the possible values of $Y$:

|$y$   |$1$          |$e$          |$e^2$          |
|-----:|:-----------:|:-----------:|:-----------:|
|$x$   |$0$         |$1$          |$2$          |
|chance|$\frac{1}{3}$|$\frac{1}{3}$|$\frac{1}{3}$|

The new random variable $Y$ is uniform on the three values $1, e, e^2$.

But if $X$ has a density then both $X$ and $Y$ have a continuum of values and we have to be more careful.

The method we developed in the previous section for finding the density of a linear function of a random variable can be extended to non-linear functions.

[🎥 Change of Variable  Monotone Function](https://www.youtube.com/watch?v=1fKqhkOXddc)

### Change of Variable Formula for Density: Increasing Function
The function $F^{-1}$ is differentiable and increasing. We will now develop a general method for finding the density of such a function applied to any random variable that has a density.

Let $X$ have density $f_X$. Let $g$ be a smooth (that is, differentiable) increasing function, and let $Y = g(X)$. Examples of such functions $g$ are:

- $g(x) = ax + b$ for some $a > 0$. This case was covered in the previous section.
- $g(x) = e^x$
- $g(x) = \sqrt{x}$ on positive values of $x$

To develop a formula for the density of $Y$ in terms of $f_X$ and $g$, we will start with the cdf as we did above.

Let $g$ be smooth and increasing, and let $Y = g(X)$. We want a formula for $f_Y$. We will start by finding a formula for the cdf $F_Y$ of $Y$ in terms of $g$ and the cdf $F_X$ of $X$.

$$
\begin{align*}
F_Y(y) ~ & = ~ P(Y \le y) \\
&= ~ P(g(X) \le y) \\
&= ~ P(X \le g^{-1}(y)) ~~~~ \text{because } g \text{ is increasing} \\
&= ~ F_X(g^{-1}(y))
\end{align*}
$$

Now we can differentiate to find the density of $Y$. By the chain rule and the fact that the derivative of an inverse is the reciprocal of the derivative,

$$
\begin{align*}
f_Y(y) ~ &= ~ f_X(g^{-1}(y)) \frac{d}{dy} g^{-1}(y) \\
&= ~ f_X(x) \frac{1}{g'(x)} ~~~~~ \text{at } x = g^{-1}(y)
\end{align*}
$$

#### The Formula
Let $g$ be a differentiable, increasing function. The density of $Y = g(X)$ is given by

$$
f_Y(y) ~ = ~ \frac{f_X(x)}{g'(x)} ~~~ \text{at } x = g^{-1}(y)
$$

### Understanding the Formula
To see what is going on in the calculation, we will follow the same process as we used for linear functions in an earlier section.
- For $Y$ to be $y$, $X$ has to be $g^{-1}(y)$.
- Since $g$ need not be linear, the tranformation by $g$ won't necessarily stretch the horizontal axis by a constant factor. Instead, the factor has different values at each $x$. If $g'$ denotes the derivative of $g$, then the stretch factor at $x$ is $g'(x)$, the rate of change of $g$ at $x$. To make the total area under the density equal to 1, we have to compensate by dividing by $g'(x)$. This is valid because $g$ is increasing and hence $g'$ is positive.

This gives us an intuitive justification for the formula.

### Applying the Formula
Let $X$ have the exponential (1/2) density and let $Y = \sqrt{X}$. We can take the square root because $X$ is a positive random variable.

Let's find the density of $Y$ by applying the formula we have derived above. We will organize our calculation in four preliminary steps, and then plug into the formula.

- **The density of the original random variable:** The density of $X$ is $f_X(x) = (1/2)e^{-(1/2)x}$ for $x > 0$.
- **The function being applied to the original random variable:** Take $g(x) = \sqrt{x}$. Then $g$ is increasing and its possible values are $(0, \infty)$.
- **The inverse function:** Let $y = g(x) = \sqrt{x}$. We will now write $x$ in terms of $y$, to get $x = y^2$.
- **The derviative:** The derivative of $g$ is given by $g'(x) = 1/(2\sqrt{x})$.

We are ready to plug this into our formula. Keep in mind that the possible values of $Y$ are $(0, \infty)$. For $y > 0$ the formula says

$$
f_Y(y) ~ = ~ \frac{f_X(x)} {g'(x)} ~~~ \text{at } x = g^{-1}(y)
$$

So for $y > 0$,

$$
\begin{align*}
f_Y(y) ~ &= ~ \frac{(1/2)e^{-\frac{1}{2}x}}{1/(2\sqrt{x})} ~~~~ \text{at } x = y^2 \\
&= ~ \sqrt{x} e^{-\frac{1}{2}x} ~~~~ \text{at } x = y^2 \\
&= ~ \sqrt{y^2} e^{-\frac{1}{2}y^2} \\
&= ~ y e^{-\frac{1}{2}y^2}
\end{align*}
$$

This is called the *Rayleigh* density. Its graph is shown below.

![Rayleigh Density](/source-figures/d140-ch16-s02-fig1.png)

> [!quiz] Quick Check
> $V$ has density $f_V(v) = 2v$ for $v \in (0, 1)$ and 0 elsewhere. Let $W = -\log(V)$. What are the possible values of $W$? What is the density of $W$?
>
> > [!answer]- Answer
> > Exponential $(2)$

### Change of Variable Formula for Density: Monotone Function
Let $g$ be smooth and monotone (that is, either increasing or decreasing). The density of $Y = g(X)$ is given by

$$
f_Y(y) ~ = ~ \frac{f_X(x)}{\lvert g'(x) \rvert} ~~~ \text{at } x = g^{-1}(y)
$$

We have proved the result for increasing $g$. When $g$ is decreasing, the proof is analogous to proof in the linear case and accounts for $g'$ being negative. We won't take the time to write it out.

#### Reciprocal of a Uniform Variable
Let $U$ be uniform on $(0, 1)$ and let $V = 1/U$. The distribution of $V$ is called the *inverse uniform* but the word "inverse" is confusing in the context of change of variable. So we will simply call $V$ the reciprocal of $U$.

To find the density of $V$, start by noticing that the possible values of $V$ are in $(1, \infty)$ as the possible values of $U$ are in $(0, 1)$.

The components of the change of variable formula for densities:
- **The original density:** $f_U(u) = 1$ for $0 < u < 1$.
- **The function:** Define $g(u) = 1/u$.
- **The inverse function:** Let $v = g(u) = 1/u$. Then $u = g^{-1}(v) = 1/v$.
- **The derivative:** Then $g'(u) = -u^{-2}$.

By the formula, for $v > 1$ we have

$$
f_V(v) ~ = ~ \frac{f_U(u)}{\lvert g'(u) \rvert} ~~~ \text{at } u = g^{-1}(v)
$$

That is, for $v > 1$,

$$
f_V(v) ~ = ~ 1 \cdot u^2 ~~~ \text{at } u = 1/v
$$

So

$$
f_V(v) ~ = ~ \frac{1}{v^2}, ~~~ v > 1
$$

You should check that $f_V$ is indeed a density, that is, it integrates to 1. You should also check that the expectation of $V$ is infinite.

The density $f_V$ belongs to the *Pareto* family of densities, much used in economics.

![Density of Reciprocal of Uniform (0, 1)](/source-figures/d140-ch16-s02-fig2.png)

*Source: Adhikari & Pitman, Data 140 Textbook, §16.2 Monotone Functions, rev 251e102.*

## 16.3 Simulation via the CDF

How do you generate a random variable that has a specified distribution? The answer is quite remarkable and is used by computational systems to generate values of random variables whose distribution you have specified.

Our goal is to generate a value of a random variable that has a particular distribution. Let $F$ denote the cdf of that distribution. We will construct a process to acheive our goal in the special case where the cdf $F$ of the specified distribution is continuous and strictly increasing on the real number line. However, if you are more careful with the proof you can show that the result is true for any cdf $F$.

The statement below describes the process. Note that because we have assumed $F$ is continuous and strictly increasing, it has an inverse function.

- Generate $U$, a uniform $(0, 1)$ random variable.
- Create a random variable $X$ by the formula $X = F^{-1}(U)$.

Done! The random variable $X$ will have your specified cdf $F$.

To prove the result, remember that the cdf $F_U$ of $U$ is given by $F_U(u) = u$ for $0 < u < 1$. Let $x$ be any number. Our goal is to show that $F_X(x) = F(x)$.

$$
\begin{align*}
F_X(x) ~ &= ~ P(X \le x) \\
&= ~ P(F^{-1}(U) \le x) \\
&= ~ P(U \le F(x)) ~~~~ \text{because } F \text{ is increasing} \\
&= ~ F_U(F(x)) \\
&= ~ F(x)
\end{align*}
$$

This is an extremely important result for computation as well as theory. It says that computing systems should pay great attention to the quality of their uniform $(0, 1)$ random number generator. After that, all they have to do is apply the deterministic (that is, non-random) function $F^{-1}$, and they will have generated a random variable that has cdf $F$.

For example, here is a way to generate a normal $(\mu, \sigma^2)$ random variable.

- Start with $U$ that has the uniform $(0, 1)$ distribution.
- By our result above, $Z = \Phi^{-1}(U)$ has the standard normal distribution.
- By linear transformation facts, $X = \sigma Z + \mu$ has the normal $(\mu, \sigma^2)$ distribution.

Here is the plan in action, in the case $\mu = 10$ and $\sigma^2 = 25$. Note that `stats.uniform.rvs` generates uniform $(0, 1)$ random numbers, known as *random variates*. The argument `size` specifies how many numbers to generate.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: the book uses a different notebook setup.\nimport numpy as np\nimport matplotlib.pyplot as plt\nfrom scipy.stats import norm\n\nrng = np.random.default_rng(140)\nuniforms = rng.uniform(size=10_000)\nstandard_normals = norm.ppf(uniforms)\nnormal_10_25 = 5 * standard_normals + 10", "output": "", "figure": null, "page": "d140-ch16-transformations/16.3"}
```

```py-cell
{"n": 2, "code": "plt.hist(uniforms, bins=20, density=True)\nplt.xlabel(\"Uniform (0, 1)\")\nplt.ylabel(\"Density\")\nplt.show()", "output": "<data140-cell>:4: UserWarning: FigureCanvasAgg is non-interactive, and thus cannot be shown", "figure": "/source-figures/d140-ch16-s03-cell2.png", "page": "d140-ch16-transformations/16.3"}
```

```py-cell
{"n": 3, "code": "plt.hist(standard_normals, bins=20, density=True)\nplt.xlabel(\"Standard Normal\")\nplt.ylabel(\"Density\")\nplt.show()", "output": "", "figure": "/source-figures/d140-ch16-s03-cell3.png", "page": "d140-ch16-transformations/16.3"}
```

```py-cell
{"n": 4, "code": "plt.hist(normal_10_25, bins=20, density=True)\nplt.xlabel(\"Normal (10, 25)\")\nplt.ylabel(\"Density\")\nplt.show()", "output": "", "figure": "/source-figures/d140-ch16-s03-cell4.png", "page": "d140-ch16-transformations/16.3"}
```

You can repeat the process for any distribution you want to simulate.

For example, to generate random variables whose density is $f(r) = 2r$ for $r \in (0, 1)$, first find the corresponding cdf by integrating:

- $F(x) = x^2$ for $x \in (0, 1)$

Then find the inverse of $F$. Remember that $F(x) = x^2$ is a continuous increasing function on $(0, 1)$, though it is two-to-one on the whole real line.

- For $y \in (0, 1)$, $F^{-1}(y) = \sqrt{y}$

Then apply $F^{-1}$ to a uniform $(0, 1)$ random variable $U$:

- $X = \sqrt{U}$ has the specified density $f$.

Here is the plan in action, using the uniform random numbers generated above.

```py-cell
{"n": 5, "code": "r = np.sqrt(uniforms)", "output": "", "figure": null, "page": "d140-ch16-transformations/16.3"}
```

```py-cell
{"n": 6, "code": "plt.hist(r, bins=20, density=True)\nplt.xlabel(\"Density f(r)=2r on (0, 1)\")\nplt.ylabel(\"Density\")\nplt.show()", "output": "", "figure": "/source-figures/d140-ch16-s03-cell6.png", "page": "d140-ch16-transformations/16.3"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §16.3 Simulation via the CDF, rev 251e102.*

## 16.4 Two-to-One Functions

Let $X$ have density $f_X$. As you have seen, the random variable $Y = X^2$ comes up frequently in calculations. Thus far, all we have needed is $E(Y)$ which can be found by the formula for the expectation of a non-linear function of $X$. To find the density of $Y$, we can't directly use the change of variable formula of the previous section because the function $g(x) = x^2$ is not monotone. It is two-to-one because both $\sqrt{x}$ and $-\sqrt{x}$ have the same square.

In this section we will find the density of $Y$ by developing a modification of the change of variable formula for the density of a monotone function of $X$. The modification extends in a straightforward manner to other two-to-one functions and also to many-to-one functions.

### Density of $Y = X^2$
If $X$ can take both positive and negative values, we have to account for the fact that there can be two mutually exclusive ways in which the event $\{ Y \in dy \}$ can happen: either $X$ has to be near the positive square root of $y$ or near the negative square root of $y$.

![y = x²](/source-figures/d140-ch16-s04-fig1.png)

So the density of $Y$ at $y$ has two components, as follows. For $y > 0$,

$$
f_Y(y) ~ = ~ a + b
$$

where

$$
a = \frac{f_X(x_1)}{2x_1} ~~~~ \text{at } x_1 = \sqrt{y}
$$

and

$$
b = \frac{f_X(x_2)}{\vert 2x_2 \vert} ~~~~ \text{at } x_2 = -\sqrt{y}
$$

We have used $g'(x) = 2x$ when $g(x) = x^2$.

For a more formal approach, start with the cdf of $Y$:

$$
\begin{align*}
F_Y(y) ~ &= ~ P(Y \le y) \\
&= ~ P(\vert X \vert \le \sqrt{y}) \\
&= ~ P(-\sqrt{y} \le X \le \sqrt{y}) \\
&= ~ F_X(\sqrt{y}) - F_X(-\sqrt{y})
\end{align*}
$$

Differentiate both sides to get our formula for $f_Y(y)$; keep an eye on the two minus signs in the second term and make sure you combine them correctly.

This approach can be extended to any many-to-one function $g$. For every $y$, there will be one component for each value of $x$ such that $g(x) = y$.

> [!quiz] Quick Check
> $U$ is uniform on $(0, 1)$. To find the density of $V = U^2$, do you have to take into account the fact that the square is a two-to-one function? Either way, find the density of $V$, and check that your answer integrates to 1.
>
> > [!answer]- Answer
> > No, the square is one-to-one on $(0, 1)$. For $v \in (0, 1)$, $f_V(v) = 1/2\sqrt{v}$.

> [!quiz] Quick Check
> $R$ is uniform on $(-1, 1)$. To find the density of $S = R^2$, do you have to take into account the fact that the square is a two-to-one function? Either way, write the density of $R$, find the density of $S$, and check that your answers integrate to 1.
>
> > [!answer]- Answer
> > $f_R(r) = \frac{1}{2}$ for $r \in (-1, 1)$. Yes, the square is two-to-one on $(-1, 1)$. For $s \in (0, 1)$, $f_S(s) = 1/2\sqrt{s}$.

### Square of the Standard Normal
Let $Z$ be standard normal and let $W = Z^2$. The possible values of $W$ are non-negative. For a possible value $w \ge 0$, the formula we have derived says that the density of $W$ is given by:

$$
\begin{align*}
f_W(w) ~ &= ~ \frac{f_Z(\sqrt{w})}{2\sqrt{w}} ~ + ~ \frac{f_Z(-\sqrt{w})}{2\sqrt{w}} \\ \\
&= ~ \frac{\frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}w}}{2\sqrt{w}} ~ + ~ \frac{\frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}w}}{2\sqrt{w}} \\ \\
&= \frac{1}{\sqrt{2\pi}} w^{-\frac{1}{2}} e^{-\frac{1}{2}w}
\end{align*}
$$

By algebra, the density can be written in an equivalent form that we will use more frequently.

$$
f_W(w) ~ = ~ \frac{\frac{1}{2}^{\frac{1}{2}}}{\sqrt{\pi}} w^{\frac{1}{2} - 1} e^{-\frac{1}{2}w}
$$

This is a member of the family of *gamma* densities that we will study later in the course. In statistics, it is called the *chi squared density with one degree of freedom*.

*Source: Adhikari & Pitman, Data 140 Textbook, §16.4 Two-to-One Functions, rev 251e102.*

## 16.5 Exercises

> [!quiz] Exercise 1
> Let $X$ have density $f_X(x) = 2x$ for $0 < x < 1$. Find the density of
>
> (a) $5X - 3$
>
> (b) $4X^3$
>
> (c) $X/(1+X)$

> [!quiz] Exercise 2
> Let $X$ have density $f(x) = 2x^{-3}e^{-x^{-2}}$ on the positive real numbers. Find the density of $X^4$.

> [!quiz] Exercise 3
> For a fixed $\alpha > 0$ let $X$ have the Pareto density given by
>
> $$
> f(x) ~ = ~ \frac{\alpha}{x^{\alpha+1}}, ~~ x > 1
> $$
>
> Find the density of $\log(X)$. Recognize this as one of the famous ones and provide its name and parameters.

> [!quiz] Exercise 4
> Let $X$ be a random variable. Find the density of $X^2$ if $X$ has the
> uniform distribution on $(-1, 2)$.

> [!quiz] Exercise 5
> Let $U$ have the uniform $(0, 1)$ distribution. For $\lambda > 0$, find a function of $U$ that has the exponential $(\lambda)$ distribution.

> [!quiz] Exercise 6
> Let $Z$ be standard normal.
>
> (a) Use the change of variable formula to find the density of $1/Z$. Why do you not have to worry about the event $Z = 0$?
>
> (b) A student who doesn’t like the change of variable formula decides to first find the cdf of $1/Z$ and then differentiate it to get the density. That’s a fine plan. The student starts out by writing $P(1/Z < x) = P(1/x < Z)$ and immediately the course staff say, “Are you sure?” What is the problem with what the student wrote?
>
> (c) For all $x$, find $P(1/Z < x)$.
>
> (d) Check by differentiation that your answer to (c) is consistent with your answer to (a).

> [!quiz] Exercise 7
> Let the random variable $X$ have cdf $F$ and let the random variable $Y$ have cdf $G$. You can assume that both $F$ and $G$ are continuous and increasing.
>
> (a) Find a function $h$ such that the random variable $h(X)$ has the uniform $(0, 1)$ distribution.
>
> (b) Use Part (a) to find a function $g$ such that the random variable $g(X)$ has the same distribution as $Y$.

*Source: Adhikari & Pitman, Data 140 Textbook, §16.5 Exercises, rev 251e102.*
