# Chapter 17: Joint Densities

## Joint Densities

We turn now to probability densities on the plane, that is, to joint distributions of two continuous random variables. The methods extend our calculations with densities of single variables, and are analogous to methods involving joint distribution tables in the discrete case.

*Source: Adhikari & Pitman, Data 140 Textbook, Joint Densities, rev 251e102.*

## 17.1 Probabilities and Expectations

[🎥 Joint Density](https://www.youtube.com/watch?v=_DzYX2ia_zs)

A function $f$ on the plane is called a *joint density* if:

- $f(x, y) \ge 0$ for all $x$, $y$
- $\int_{-\infty}^\infty \int_{-\infty}^\infty f(x, y)dydx = 1$

If you think of $f$ as a surface, then the first condition says that the surface is on or above the plane. The second condition says that the total volume under the surface is $1$.

Think of probabilities as volumes under the surface, and define $f$ to be the *joint density of random variables $X$ and $Y$* if

$$
P((X, Y) \in A) ~ = ~ \mathop{\int \int}_A f(x,y)dydx ~~~~~ \text{for all } A
$$

That is, the chance that the random point $(X, Y)$ falls in the region $A$ is the volume under the joint density surface over the region $A$.

This is a two-dimensional analog of the fact that probabilities involving a single continuous random variable can be thought of as areas under the density curve.

> [!quiz] Quick Check
> Random variables $X$ and $Y$ have joint density $f$. Pick all the options that are correct about $\int_1^2 \int_3^4 f(x,y)dxdy$.
>
> (i) Could be any non-negative number
>
> (ii) Has to be in $[0, 1]$ (this interval includes both endpoints)
>
> (iii) Has to be in $(0, 1)$ (this interval excludes both endpoints)
>
> (iv) None of the above
>
> > [!answer]- Answer
> > (ii)

[🎥 Meaning of Joint Density](https://www.youtube.com/watch?v=qfwy23iZBwk)

### Infinitesimals
Also analogous is the interpretation of the joint density as part of the calculation of the probability of an infinitesimal region.

![joint density matchstick](/source-figures/d140-ch17-s01-fig1.png)

The infinitesimal region is a tiny rectangle in the plane just around the point $(x, y)$. Its width is $dx$ and its length is $dy$. The corresponding volume is that of a rectangular box whose base is the tiny rectangle and whose height is $f(x, y)$.

Thus for all $x$ and $y$,

$$
P(X \in dx, Y \in dy) ~ \sim ~ f(x, y)dxdy
$$

and the joint density measures *probability per unit area*:

$$
f(x, y) ~ \sim ~ \frac{P(X \in dx, Y \in dy)}{dxdy}
$$

An example will help us visualize all this. Let $f$ be defined as follows:

$$
f(x, y) ~ = ~
\begin{cases}
120x(y-x)(1-y), ~~~ 0 < x < y < 1 \\
0 ~~~~~~~~ \text{otherwise}
\end{cases}
$$

For now, just assume that this is a joint density, that is, it integrates to 1. Let's first take a look at what the surface looks like.

### Plotting the Surface
To do this, we will use a 3-dimensional plotting routine. First, we define the joint density function. For use in our plotting routine, this function must take $x$ and $y$ as its inputs and return the value $f(x, y)$ as defined above.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef surface(x_limits, y_limits, density):\n    x, y = np.meshgrid(np.linspace(*x_limits, 61), np.linspace(*y_limits, 61))\n    ax = plt.figure().add_subplot(projection=\"3d\")\n    ax.plot_surface(x, y, density(x, y), cmap=\"viridis\")\n    ax.set(xlabel=\"x\", ylabel=\"y\", zlabel=\"Density\")\n    return ax\n\nfrom sympy import Integral, Symbol\n\ndef joint(x, y):\n    return np.where(y < x, 0, 120*x*(y-x)*(1-y))", "output": "", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

```py-cell
{"n": 2, "code": "surface((0, 1), (0, 1), joint);", "output": "<Axes3D: xlabel='x', ylabel='y', zlabel='Density'>", "figure": "/source-figures/d140-ch17-s01-cell2.png", "page": "d140-ch17-joint-densities/17.1"}
```

The surface has level 0 in the lower right hand triangle because it is not possible for the point $(X, Y)$ to be in that region.

The possible values of $(X, Y)$ are the blue region shown below. For calculations by hand, we will frequently draw just the possible values and not the surface.

![Possible Values of (X, Y)](/source-figures/d140-ch17-s01-fig2.png)

[🎥 Total Volume](https://www.youtube.com/watch?v=IP7qhyvy6qE)

### The Total Volume Under the Surface
The function $f$ looks like a bit of a mess but it is easy to see that it is non-negative. It's a good idea to check that the total probability under the surface is equal to 1.

To set up the double integral over the entire region of possible values, notice that for each fixed value of $y$, the value of $x$ goes from 0 to $y$. The values of $y$ go from 0 to 1.

We will first fix $y$ and integrate with respect to $x$. Then we will integrate with respect to $y$. Thus the total integral is

$$
\begin{align*}
& ~~ \int_0^1 \int_0^y 120x(y-x)(1-y)dxdy \\
&= ~ 120 \int_0^1 (1-y) \Big(\int_0^y (xy - x^2)dx\Big)dy \\
&= ~ 20 \int_0^1 (1-y)y^3 dy ~ = ~  20 \big( \frac{1}{4} - \frac{1}{5}\big) ~ = ~  1
\end{align*}
$$

#### By `SymPy`
To use `SymPy` we must create two symbolic variables. As our variables are positive, we can specify that as well. Then we can assign the expression that defines the function to the name `f`. This specification doesn't say that $x < y$ but we will enforce that condition when we integrate.

```py-cell
{"n": 3, "code": "x = Symbol('x', positive=True)\ny = Symbol('y', positive=True)\n\nf = 120*x*(y-x)*(1-y)\nf", "output": "120*x*(1 - y)*(-x + y)", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

Displaying the double integral requires a call to `Integral` that specifies the inner integral first and then the outer. The call says:

- The function being integrated is $f$.
- The inner integral is over the variable $x$ which goes from $0$ to y.
- The outer integral is over the variable $y$ which goes from 0 to 1.

```py-cell
{"n": 4, "code": "Integral(f, (x, 0, y), (y, 0, 1))", "output": "Integral(120*x*(1 - y)*(-x + y), (x, 0, y), (y, 0, 1))", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

To evaluate the integral, use `doit()`:

```py-cell
{"n": 5, "code": "Integral(f, (x, 0, y), (y, 0, 1)).doit()", "output": "1", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

> [!quiz] Quick Check
> For $f$ the joint density in the example above, integrate $f$ in the other order by replacing each ? with a number.
>
> $$
> \text{total volume} ~ = ~
> \int_?^? \int_?^?
> f(x,y)dydx
> $$
>
> > [!answer]- Answer
> > $\int_{0}^{1} \int_{x}^{1}f(x,y)dydx$

[🎥 Probabilities as Volumes](https://www.youtube.com/watch?v=3Ri-wBDfSMI)

### Probabilities as Volumes
Probabilities are volumes under the joint density surface. In other words, they are double integrals of the function $f$. For each probability, we have to first identify the region of integration, which we will do by geometry and by inspecting the event. Once we have set up the integral, we have to calculate its value, which we will do by calculus or `SymPy`.

### Example 1
Suppose you want to find $P(Y > 4X)$. The event is the blue region in the graph below.

![Y > 4X](/source-figures/d140-ch17-s01-fig3.png)

To find the region of integration, notice that for fixed $y$, the value of $x$ goes from 0 to $y/4$. So

$$
\begin{align*}
P(Y > 4X) ~ &= ~ \int_0^1 \int_0^{y/4} 120x(y-x)(1-y)dxdy \\
&= ~ 120 \int_0^1 (1-y) \Big( \int_0^{y/4} (xy - x^2)dx \Big)dy \\
&= ~ 120\Big( \frac{1}{32} - \frac{1}{192} \Big) \int_0^1 (1-y) y^3dy \\
&= ~ 120\Big( \frac{1}{32} - \frac{1}{192}\Big) \cdot \frac{1}{20} ~ = ~ 0.15625
\end{align*}
$$

#### By `SymPy`

```py-cell
{"n": 6, "code": "Integral(f, (x, 0, y/4), (y, 0, 1))", "output": "Integral(120*x*(1 - y)*(-x + y), (x, 0, y/4), (y, 0, 1))", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

```py-cell
{"n": 7, "code": "Integral(f, (x, 0, y/4), (y, 0, 1)).doit()", "output": "5/32", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

```py-cell
{"n": 8, "code": "5/32", "output": "0.15625", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

### Example 2
Suppose you want to find $P(X > 0.25, Y > 0.5)$. The event is the colored region below.

![X > 0.25, Y > 0.5](/source-figures/d140-ch17-s01-fig4.png)

Now $P(X > 0.25, Y > 0.5)$ is the integral of the joint density function over this region. Notice that for each fixed value of $y > 0.5$, the value of $x$ in this event goes from $0.25$ to $y$. So let's integrate $x$ first and then $y$, as we did in the previous calculations.

$$
P(X > 0.25, Y > 0.5) ~ = ~ \int_{0.5}^1 \int_{0.25}^y 120x(y-x)(1-y)dxdy
$$

You can crank that out by hand or use `SymPy`.

```py-cell
{"n": 9, "code": "Integral(f, (x, 0.25, y), (y, 0.5, 1))", "output": "Integral(120*x*(1 - y)*(-x + y), (x, 0.25, y), (y, 0.5, 1))", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

```py-cell
{"n": 10, "code": "Integral(f, (x, 0.25, y), (y, 0.5, 1)).doit()", "output": "0.578125000000000", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

[🎥 Expectation](https://www.youtube.com/watch?v=iWDyZg5Ckfo)

### Expectation
Let $g$ be a function on the plane. Then

$$
E(g(X, Y)) ~ = ~ \int_y \int_x g(x, y)f(x, y)dxdy
$$
provided the integral exists, in which case it can be carried out in either order: $x$ first and then $y$, or the other way around.

This is an application of the non-linear function rule for expectation, applied to two random variables with a joint density.

As an example, let's find $E(\frac{Y}{X})$ for $X$ and $Y$ with the joint density $f$ used in the examples above.

Here $g(x, y) = \frac{y}{x}$, and

$$
\begin{align*}
E\big(\frac{Y}{X}\big) ~ &= ~ \int_y \int_x g(x, y)f(x, y)dxdy \\ \\
&= ~ \int_0^1 \int_0^y \frac{y}{x} 120x(y-x)(1-y)dx dy \\ \\
&= ~ 120 \int_0^1 y(1-y) \Big(\int_0^y (y-x)dx \Big)dy \\
&= ~ 60 \int_0^1 y^3(1-y) dy ~ = ~ 60 \cdot \frac{1}{20} ~ = ~ 3
\end{align*}
$$

#### By `SymPy`
Remember that `x` and `y` have already been defined as symbolic variables that are positive.

```py-cell
{"n": 11, "code": "ev_y_over_x = Integral((y/x)*f, (x, 0, y), (y, 0, 1))\nev_y_over_x", "output": "Integral(120*y*(1 - y)*(-x + y), (x, 0, y), (y, 0, 1))", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

```py-cell
{"n": 12, "code": "ev_y_over_x.doit()", "output": "3", "figure": null, "page": "d140-ch17-joint-densities/17.1"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §17.1 Probabilities and Expectations, rev 251e102.*

## 17.2 Independence

Informally, the definition of independence is the same as before: two random variables that have a joint density are independent if additional information about one of them doesn't change the distribution of the other.

One quick way to spot the lack of independence is to look at the set of possible values of the pair $(X, Y)$. If that set is not a rectangle then $X$ and $Y$ can't be independent. The non-rectangular shape implies that there must be two values of $X$ for which the corresponding values of $Y$ are different.

> [!quiz] Quick Check
> The "unit disc" is the disc of radius 1 centered at the origin. That is, it's the set of points $(x,y)$ such that $x^2 + y^2 \le 1$. Suppose the joint density of $X$ and $Y$ is positive on the unit disc and $0$ elsewhere. Pick the correct option.
>
> (i) It is not possible to determine whether or not $X$ and $Y$ are independent.
>
> (ii) $X$ and $Y$ are independent.
>
> (iii) $X$ and $Y$ are not independent.
>
> > [!answer]- Answer
> > (iii)

[🎥 Independence](https://www.youtube.com/watch?v=jVHgjZBMYq0)

If the set of possible values is rectangular then you have to check independence using the old definition:

Jointly distributed random variables $X$ and $Y$ are *independent* if

$$
P(X \in A, Y \in B) = P(X \in A)P(Y \in B)
$$

for all intervals $A$ and $B$.

Let $X$ have density $f_X$, let $Y$ have density $f_Y$, and suppose $X$ and $Y$ are independent. Then if $f$ is the joint density of $X$ and $Y$,

$$
\begin{align*}
f(x, y)dxdy &\sim P(X \in dx, Y \in dy) \\
&= P(X \in dx)P(Y \in dy) ~~~~~ \text{(independence)} \\
&= f_X(x)dx f_Y(y)dy \\
&= f_X(x)f_Y(y)dxdy
\end{align*}
$$

Thus if $X$ and $Y$ are independent then their joint density is given by

$$
f(x, y) = f_X(x)f_Y(y)
$$

This is the *product rule for densities*: the joint density of two independent random variables is the product of their densities.

The converse is also true: if the joint density factors into a function of $x$ times a function of $y$, then $X$ and $Y$ are independent.

### Independent Standard Normal Random Variables
Suppose $X$ and $Y$ are i.i.d. standard normal random variables. Then their joint density is given by

$$
f(x, y) = \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}x^2} \cdot \frac{1}{\sqrt{2\pi}} e^{-\frac{1}{2}y^2}, ~~~~ -\infty < x, y < \infty
$$

Equivalently,

$$
f(x, y) = \frac{1}{2\pi} e^{-\frac{1}{2}(x^2 + y^2)}, ~~~~ -\infty < x, y < \infty
$$

Here is a graph of the joint density surface.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef surface(x_limits, y_limits, density):\n    x, y = np.meshgrid(np.linspace(*x_limits, 61), np.linspace(*y_limits, 61))\n    ax = plt.figure().add_subplot(projection=\"3d\")\n    ax.plot_surface(x, y, density(x, y), cmap=\"viridis\")\n    ax.set(xlabel=\"x\", ylabel=\"y\", zlabel=\"Density\")\n    return ax\n\nfrom sympy import Integral, Symbol, exp, oo, simplify\n\ndef indep_standard_normals(x, y):\n    return np.exp(-0.5*(x*x+y*y))/(2*np.pi)\n\nsurface((-4, 4), (-4, 4), indep_standard_normals);", "output": "<Axes3D: xlabel='x', ylabel='y', zlabel='Density'>", "figure": "/source-figures/d140-ch17-s02-cell1.png", "page": "d140-ch17-joint-densities/17.2"}
```

Notice the circular symmetry of the surface. This is because the formula for the joint density involves the pair $(x, y)$ through the expression $x^2 + y^2$ which is symmetric in $x$ and $y$.

Notice also that $P(X = Y) = 0$, as the probability is the volume over a line. This is true of all pairs of independent random variables with a joint density: $P(X = Y) = 0$. So for example $P(X > Y) = P(X \ge Y)$. You don't have to worry about whether or not to the inequality should be strict.

> [!quiz] Quick Check
> $X$ is normal $(0, 4)$ and $Y$ is normal $(0, 9)$. Suppose $X$ and $Y$ are independent. Find the joint density of $X$ and $Y$.
>
> > [!answer]- Answer
> > $f(x,y) = \frac{1}{\sqrt{2\pi}\cdot2} e^{-\frac{1}{2}\cdot\frac{x^2}{4}} \cdot \frac{1}{\sqrt{2\pi}\cdot3} e^{-\frac{1}{2}\cdot\frac{y^2}{9}}$
> > for all $x, y$

> [!quiz] Quick Check
> For some positive constant $c$, the random variables $X$ and $Y$ have joint density $f(x,y) = ce^{-\frac{1}{10}(x^2+y^2)}$ for all $x$ and $y$. Are $X$ and $Y$ independent?
>
> > [!answer]- Answer
> > Yes

### Competing Exponentials

Let $X$ and $Y$ be independent random variables. Suppose $X$ has the exponential $(\lambda)$ distribution and $Y$ has the exponential $(\mu)$ distribution. The goal of this example is to find $P(Y > X)$.

By the product rule, the joint density of $X$ and $Y$ is given by

$$
f(x, y) ~ = ~ \lambda e^{-\lambda x} \mu e^{-\mu y}, ~~~~ x > 0, ~ y > 0
$$

The graph below shows the joint density surface in the case $\lambda = 0.5$ and $\mu = 0.25$, so that $E(X) = 2$ and $E(Y) = 4$.

```py-cell
{"n": 2, "code": "def independent_exp(x, y):\n    return 0.125*np.exp(-0.5*x - 0.25*y)\n\nsurface((0, 10), (0, 10), independent_exp);", "output": "<Axes3D: xlabel='x', ylabel='y', zlabel='Density'>", "figure": "/source-figures/d140-ch17-s02-cell2.png", "page": "d140-ch17-joint-densities/17.2"}
```

To find $P(Y > X)$ we must integrate the joint density over the upper triangle of the first quadrant, a portion of which is shown below.

![Y > X (portion of infinite region)](/source-figures/d140-ch17-s02-fig1.png)

The probability is therefore

$$
P(Y > X) ~ = ~ \int_0^\infty \int_x^\infty \lambda e^{-\lambda x} \mu e^{-\mu y} dy dx
$$

We can do this double integral without much calculus, just by using probability facts. As you calculate, try to involve densities as much as possible, and remember that the integral of a density over an interval is the probability of that interval.

$$
\begin{align*}
P(Y > X) &= \int_0^\infty \int_x^\infty \lambda e^{-\lambda x} \mu e^{-\mu y} dy dx \\ \\
&= \int_0^\infty \lambda e^{-\lambda x} \big( \int_x^\infty \mu e^{-\mu y} dy\big) dx \\ \\
&= \int_0^\infty \lambda e^{-\lambda x} e^{-\mu x} dx ~~~~~~ \text{(survival function of } Y\text{, evaluated at } x \text) \\ \\
&= \frac{\lambda}{\lambda + \mu} \int_0^\infty (\lambda + \mu) e^{-(\lambda + \mu)x} dx \\ \\
&= \frac{\lambda}{\lambda + \mu} ~~~~~~~ \text{(total integral of exponential }
(\lambda + \mu) \text{ density is 1)}
\end{align*}
$$

Thus

$$
P(Y > X) ~ = ~ \frac{\lambda}{\lambda + \mu}
$$

Analogously,

$$
P(X > Y) ~ = ~ \frac{\mu}{\lambda + \mu}
$$

Notice that the two chances are proportional to the parameters. This is consistent with intuition if you think of $X$ and $Y$ as two lifetimes. If $\lambda$ is large, the corresponding lifetime $X$ is likely to be short, and therefore $Y$ is likely to be larger than $X$ as the formula implies.

If $\lambda = \mu$ then $P(Y > X) = 1/2$ which you can see by symmetry since $P(X = Y) = 0$.

> [!quiz] Quick Check
> The lifetimes of two electrical components are independent. The lifetime of Component 1 has the exponential $(0.1)$ distribution, and the lifetime of Component 2 has the exponential $(0.2)$ distribution.
>
> Without calculation, pick the correct option: The chance that Component 1 lives longer than Component 2 is
>
> (i) greater than $1/2$
>
> (ii) equal to $1/2$
>
> (iii) less than $1/2$
>
> > [!answer]- Answer
> > (i)

> [!quiz] Quick Check
> Find the chance in Quick Check above.
>
> > [!answer]- Answer
> > $2/3$

If we had attempted the double integral in the other order – first $x$, then $y$ – we would have had to do more work. The integral is

$$
P(Y > X) ~ = ~ \int_0^\infty \int_0^y \lambda e^{-\lambda x} \mu e^{-\mu y} dx dy
$$

Let's take the easy way out by using `SymPy` to confirm that we will get the same answer.

```py-cell
{"n": 3, "code": "# Create the symbols; they are all positive\n\nx = Symbol('x', positive=True)\ny = Symbol('y', positive=True)\nlamda = Symbol('lamda', positive=True)\nmu = Symbol('mu', positive=True)", "output": "", "figure": null, "page": "d140-ch17-joint-densities/17.2"}
```

```py-cell
{"n": 4, "code": "# Construct the expression for the joint density\n\nf_X = lamda * exp(-lamda * x)\nf_Y = mu * exp(-mu * y)\njoint_density = f_X * f_Y\njoint_density", "output": "lamda*mu*exp(-lamda*x)*exp(-mu*y)", "figure": null, "page": "d140-ch17-joint-densities/17.2"}
```

```py-cell
{"n": 5, "code": "# Display the integral – first x, then y\n\nIntegral(joint_density, (x, 0, y), (y, 0, oo))", "output": "Integral(lamda*mu*exp(-lamda*x)*exp(-mu*y), (x, 0, y), (y, 0, oo))", "figure": null, "page": "d140-ch17-joint-densities/17.2"}
```

```py-cell
{"n": 6, "code": "# Evaluate the integral\n\nanswer = Integral(joint_density, (x, 0, y), (y, 0, oo)).doit()\nanswer", "output": "1 - mu/(lamda*(1 + mu/lamda))", "figure": null, "page": "d140-ch17-joint-densities/17.2"}
```

```py-cell
{"n": 7, "code": "# Confirm that it is the same \n# as what we got by integrating in the other order\n\nsimplify(answer)", "output": "lamda/(lamda + mu)", "figure": null, "page": "d140-ch17-joint-densities/17.2"}
```

*Source: Adhikari & Pitman, Data 140 Textbook, §17.2 Independence, rev 251e102.*

## 17.3 Marginal and Conditional Densities

[🎥 Marginals](https://www.youtube.com/watch?v=K4NlpU_Kd_0)

Let random variables $X$ and $Y$ have the joint density defined by

$$
f(x, y) ~ = ~
\begin{cases}
30(y-x)^4, ~~~ 0 < x < y < 1 \\
0 ~~~~~~~~ \text{otherwise}
\end{cases}
$$

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nimport matplotlib.pyplot as plt\n\ndef surface(x_limits, y_limits, density):\n    x, y = np.meshgrid(np.linspace(*x_limits, 61), np.linspace(*y_limits, 61))\n    ax = plt.figure().add_subplot(projection=\"3d\")\n    ax.plot_surface(x, y, density(x, y), cmap=\"viridis\")\n    ax.set(xlabel=\"x\", ylabel=\"y\", zlabel=\"Density\")\n    return ax\n\nfrom sympy import Integral, Symbol\n\ndef joint(x, y):\n    return 30*np.maximum(y-x, 0)**4\n\nsurface((0, 1), (0, 1), joint);", "output": "<Axes3D: xlabel='x', ylabel='y', zlabel='Density'>", "figure": "/source-figures/d140-ch17-s03-cell1.png", "page": "d140-ch17-joint-densities/17.3"}
```

Then the possible values of $(X, Y)$ are in the upper right hand triangle of the unit square.

![Possible Values of (X, Y)](/source-figures/d140-ch17-s03-fig1.png)

Here is a quick check by `SymPy` to see that the function $f$ is indeed a joint density.

```py-cell
{"n": 2, "code": "x = Symbol('x', positive=True)\ny = Symbol('y', positive=True)\n\njoint_density = 30*(y-x)**4", "output": "", "figure": null, "page": "d140-ch17-joint-densities/17.3"}
```

```py-cell
{"n": 3, "code": "Integral(joint_density, (y, x, 1), (x, 0, 1)).doit()", "output": "1", "figure": null, "page": "d140-ch17-joint-densities/17.3"}
```

### Marginal Density of $X$
We can use the joint density $f$ to find the density of $X$. Call this density $f_X$. We know that

$$
\begin{align*}
f_X(x)dx &\sim P(X \in dx) \\
&= \int_y P(X \in dx, Y \in dy) \\
&= \int_y f(x, y)dxdy \\
&= \big( \int_y f(x, y)dy \big)dx
\end{align*}
$$

You can see the reasoning behind this calculation in the graph below. The blue strip shows the event $\{ X \in dx \}$ for a value of $x$ very near 0.25. To find the volume $P(X \in dx)$, we hold $x$ fixed and add over all $y$.

![X ∈ dx](/source-figures/d140-ch17-s03-fig2.png)

So the density of $X$ is given by

$$
f_X(x) ~ = ~ \int_y f(x, y)dy ~~~~~ \text{for all } x
$$

By analogy with the discrete case, $f_X$ is sometimes called the *marginal density* of $X$.

In our example, the possible values of $(X, Y)$ are the upper left hand triangle as shown above. So for each fixed $x$, the possible values of $Y$ go from $x$ to 1.

Therefore for $0 < x < 1$, the density of $X$ is given by

$$
\begin{align*}
f_X(x) &= \int_x^1 30(y-x)^4 dy \\
&= 30 \cdot \frac{1}{5} (y-x)^5 \Big\rvert_x^1 \\
&= 6(1-x)^5
\end{align*}
$$

Here is the joint density surface again. You can see that $X$ is much more likely to be near 0 than near 1.

```py-cell
{"n": 4, "code": "surface((0, 1), (0, 1), joint);", "output": "<Axes3D: xlabel='x', ylabel='y', zlabel='Density'>", "figure": "/source-figures/d140-ch17-s03-cell4.png", "page": "d140-ch17-joint-densities/17.3"}
```

That can be seen in the shape of the density of $X$.

![f_X: Density of X](/source-figures/d140-ch17-s03-fig3.png)

### Density of $Y$
Correspondingly, the density of $Y$ can be found by fixing $y$ and integrating over $x$ as follows:

$$
f_Y(y) = \int_x f(x, y)dx ~~~~ \text{for all } y
$$

In our example, the joint density surface indicates that $Y$ is more likely to be near 1 than near 0, which is confirmed by calculation. Remember that $y > x$ and therefore for each fixed $y$, the possible values of $x$ are 0 through $y$.

For $0 < y < 1$,

$$
f_Y(y) ~ = ~ \int_0^y 30(y-x)^4dx ~ = ~ 6y^5
$$

![f_Y: Density of Y](/source-figures/d140-ch17-s03-fig4.png)

[🎥 Conditioning](https://www.youtube.com/watch?v=T0CkUU6V6CE)

### Conditional Densities
Consider the conditional probability $P(Y \in dy \mid X \in dx)$. By the division rule,

$$
P(Y \in dy \mid X \in dx) ~ = ~
\frac{P(X \in dx, Y \in dy)}{P(X \in dx)} ~ = ~
\frac{f(x, y)dxdy}{f_X(x)dx} ~ = ~
\frac{f(x, y)}{f_X(x)} dy
$$

This gives us a division rule for densities. For a fixed value $x$, the *conditional density of $Y$ given $X=x$* is defined by

$$
f_{Y\mid X=x} (y) ~ = ~ \frac{f(x, y)}{f_X(x)} ~~~~ \text{for all } y
$$

Since $X$ has a density, we know that $P(X = x) = 0$ for all $x$. But the ratio above is of densities, not probabilities. It might help your intuition to think of "given $X=x$" to mean "given that $X$ is just around $x$".

Visually, the shape of this conditional density is the vertical cross section at $x$ of the joint density graph above. The numerator determines the shape, and the denominator is part of the constant that makes the density integrate to 1.

Note that $x$ is constant in this formula; it is the given value of $X$. So the denominator $f_X(x)$ is the same for all the possible values of $y$.

To see that the conditional density does integrate to 1, let's do the integral.

$$
\int_y f_{Y\mid X=x} (y)dy ~ = ~ \int_y \frac{f(x, y)}{f_X(x)} dy ~ = ~
\frac{1}{f_X(x)} \int_y f(x, y)dy ~ = ~ \frac{1}{f_X(x)} f_X(x) ~ = ~ 1
$$

In our example, let $x = 0.4$ and consider finding the conditional density of $Y$ given $X = 0.4$. Under that condition, the possible values of $Y$ are in the range 0.4 to 1, and therefore

$$
f_{Y \mid X=0.4} (y) = \frac{30(y - 0.4)^4}{6(1 - 0.4)^5} =
\frac{5}{0.6^5} (y - 0.4)^4  \;\;\;   y \in (0.4, 1)
$$

This is a density on $(0.4, 1)$:

```py-cell
{"n": 5, "code": "y = Symbol('y', positive=True)\n\nconditional_density_Y_given_X_is_04 = (5/(0.6**5)) * (y - 0.4)**4\n\nIntegral(conditional_density_Y_given_X_is_04, (y, 0.4, 1)).doit()", "output": "0.999999999999999", "figure": null, "page": "d140-ch17-joint-densities/17.3"}
```

The figure below shows the overlaid graphs of the density of $Y$ and the conditional density of $Y$ given $X = 0.4$. You can see that the conditional density is more concentrated on large values of $Y$, because under the condition $X = 0.4$ you know that $Y$ can't be small.

![Marginal density of Y and conditional density of Y given X = 0.4](/source-figures/d140-ch17-s03-fig5.png)

### Using a Conditional Density
We can use conditional densities to find probabilities and expectations, just as we would use an ordinary density. Here are some examples of calculations. In each case we will set up the integrals and then use `SymPy`.

$$
P(Y > 0.9 \mid X = 0.4) = \int_{0.9}^1 \frac{5}{0.6^5} (y - 0.4)^4 dy
$$

The answer is about 60%.

```py-cell
{"n": 6, "code": "Integral(conditional_density_Y_given_X_is_04, (y, 0.9, 1)).doit()", "output": "0.598122427983537", "figure": null, "page": "d140-ch17-joint-densities/17.3"}
```

Now we will use the conditional density to find a conditional expectation. Remember that in our example, given that $X = 0.4$ the possible values of $Y$ go from $0.4$ to 1.

$$
E(Y \mid X = 0.4) ~ = ~ \int_{0.4}^1 y \frac{5}{0.6^5} (y - 0.4)^4 dy ~ = ~ 0.9
$$

```py-cell
{"n": 7, "code": "Integral(y*conditional_density_Y_given_X_is_04, (y, 0.4, 1)).doit()", "output": "0.899999999999998", "figure": null, "page": "d140-ch17-joint-densities/17.3"}
```

You can condition $X$ on $Y$ in the same way. By analogous arguments, for any fixed value of $y$ the conditional density of $X$ given $Y = y$ is

$$
f_{X \mid Y=y} (x) = \frac{f(x, y)}{f_Y(y)} \;\;\; \text{for all } x
$$

All the examples in this section and the previous one have started with a joint density function that apparently emerged out of nowhere. In the next section, we will study a context in which they arise.

*Source: Adhikari & Pitman, Data 140 Textbook, §17.3 Marginal and Conditional Densities, rev 251e102.*

## 17.4 Beta Densities with Integer Parameters

In the previous section we learned how to work with joint densities, but many of the joint density functions seemed to appear out of nowhere. For example, we checked that the function

$$
f(x, y) = 120x(y-x)(1-y), ~~~~ 0 < x < y < 1
$$

is a joint density, but there was no clue where it came from. In this section we will find its origin and go on to develop an important family of densities on the unit interval.

### Order Statistics of IID Uniform $(0, 1)$ Variables
Let $U_1, U_2, \ldots, U_n$ be i.i.d. uniform on $(0, 1)$. Imagine each $U_i$ as the position of a dart thrown at the unit interval. The graph below shows the positions of five such darts, each shown as a star.

![Five IID Uniform (0, 1) Variables](/source-figures/d140-ch17-s04-fig1.png)

Based on the graph above, can you tell which star corresponds to $U_1$? You can't, because $U_1$ could be any of the five stars. So also you can't identify any of the five variables $U_1, U_2, U_3, U_4, U_5$.

What you *can* see, however, is the list of $U_i$'s *sorted in increasing order*. You can see the value of the minimum, the second on the sorted list, the third, the fourth, and finally the fifth which is the maximum.

These are called the *order statistics* of $U_1, U_2, U_3, U_4, U_5$, and are denoted $U_{(1)}, U_{(2)}, U_{(3)}, U_{(4)}, U_{(5)}$.

Remember that because the $U_i$'s are independent random variables with densities, there can't be ties: the chance that two of them are equal is 0.

![Order Statistics of the Five IID Uniform (0, 1) Variables](/source-figures/d140-ch17-s04-fig2.png)

In general for $1 \le k \le n$, the *$k$th order statistic* of $U_1, U_2, \ldots, U_n$ is the $k$th value when the $U_i$'s are sorted in increasing order. This can also be thought of as the $k$th *ranked* value when the minimum has rank 1. It is denoted $U_{(k)}$.

[🎥 Joint Density of Order Statistics](https://www.youtube.com/watch?v=3AIyXF1kQPA)

### Joint Density of Two Order Statistics
Let $n = 5$ as above and let's try to work out the joint density of $U_{(2)}$ and $U_{(4)}$. That's the joint density of the second and fourth values on the sorted list.

The graph below shows the event $\{U_{(2)} \in dx, U_{(4)} \in dy\}$ for values $x$ and $y$ such that $0 < x < y < 1$.

![n = 5; \{ U_{(2)} ∈ dx, U_{(4)} ∈ dy \}](/source-figures/d140-ch17-s04-fig3.png)

To find $P(U_{(2)} \in dx, U_{(4)} \in dy)$, notice that for this event to occur:

- one of $U_1, U_2, U_3, U_4, U_5$ must be in $(0, x)$
- one must be in $dx$
- one must be in $(x, y)$
- one must be in $dy$
- one must be in $(y, 1)$

You can think of each of the five independent uniform $(0, 1)$ variables as a multinomial trial. It can land in any of the five intervals above, independently of the others and with the same chance as the others.

The chances are given by

$$
\begin{align*}
&P(U \in (0, x)) = x, ~~ P(U \in dx) \sim 1dx, ~~ P(U \in (x, y)) = (y-x)\\
&P(U \in dy) \sim 1dy, ~~ P(U \in (y, 1)) = 1-y
\end{align*}
$$

where $U$ is any uniform $(0, 1)$ random variable.

Apply the multinomial formula to get

$$
\begin{align*}
P(U_{(2)} \in dx, U_{(4)} \in dy) ~ &\sim ~
\frac{5!}{1!1!1!1!1!} x^1 (1dx)^1 (y-x)^1 (1dy)^1 (1-y)^1 \\
&\sim ~ 120x(y-x)(1-y)dxdy
\end{align*}
$$

and therefore the joint density of $U_{(2)}$ and $U_{(4)}$ is given by

$$
f(x, y) = 120x(y-x)(1-y), ~~~ 0 < x < y < 1
$$

This solves the mystery of how the formula arises.

But it also does much more. The *marginal* densities of the order statistics of i.i.d. uniform $(0, 1)$ variables form a family that is important in data science.

> [!quiz] Quick Check
> $U_1, U_2, \ldots, U_{10}$ are i.i.d. uniform $(0, 1)$ random variables. Find the joint density of $U_{(3)}$ and $U_{(7)}$. You can leave the constant in terms of factorials.
>
> > [!answer]- Answer
> > $f(x,y) = \frac{10!}{2!1!3!1!3!}x^2(y-x)^3(1-y)^3$, $0 < x < y < 1$

### The Density of $U_{(k)}$
Let $U_{(k)}$ be the $k$th order statistic of $U_1, U_2, \ldots, U_n$. We will find the density of $U_{(k)}$ by following the same general process that we followed to find the joint density above.

The graph below displays the event $\{ U_{(k)} \in dx \}$. For the event to occur,
- One of the variables $U_1, U_2, \ldots, U_n$ has to be in $dx$.
- Of the remaining $n-1$ variables, $k-1$ must have values in $(0, x)$ and the rest in $(x, 1)$.

![\{ U_{(k)} ∈ dx \}](/source-figures/d140-ch17-s04-fig4.png)

Apply the multinomial formula again.

$$
P(U_{(k)} \in dx) ~ \sim ~
\frac{n!}{(k-1)! 1! (n-k)!} x^{k-1} (1dx)^1 (1-x)^{n-k}
$$

Therefore the density of $U_{(k)}$ is given by

$$
f_{U_{(k)}} (x) = \frac{n!}{(k-1)!(n-k)!} x^{k-1}(1-x)^{n-k}, ~~~ 0 < x < 1
$$

For consistency, let's rewrite the exponents slightly so that each ends with $-1$:

$$
f_{U_{(k)}} (x) = \frac{n!}{(k-1)!((n-k+1)-1)!} x^{k-1}(1-x)^{(n-k+1)-1}, ~~~ 0 < x < 1
$$

Because $1 \le k \le n$, we know that $n-k+1$ is a positive integer. Since $n$ is an arbitrary positive integer, so is $n-k+1$.

### Beta Densities
We have shown that if $r$ and $s$ are any two positive integers, then the function

$$
f(x) ~ = ~ \frac{(r+s-1)!}{(r-1)!(s-1)!} x^{r-1}(1-x)^{s-1}, ~~~ 0 < x < 1
$$

is a probability density function. This is called the *beta density with parameters $r$ and $s$*.

By the derivation above, **the $k$th order statistic $U_{(k)}$ of $n$ i.i.d. uniform $(0, 1)$ random variables has the beta density with parameters $k$ and $n-k+1$.**

The shape of the density is determined by the two factors that involve $x$. All the factorials are just parts of the constant that make the density integrate to 1.

Notice that the uniform $(0, 1)$ density is the same as the beta density with parameters $r = 1$ and $s = 1$. The uniform $(0, 1)$ density is a member of the *beta family*.

The graph below shows some beta density curves. As you would expect, the beta $(3, 3)$ density is symmetric about 0.5.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\nfrom scipy import stats\nimport matplotlib.pyplot as plt\nfrom math import comb\n\nx = np.linspace(0, 1, 101)\nfor i in range(1, 6):\n    plt.plot(x, stats.beta.pdf(x, i, 6-i), label=f\"i = {i}\")\nplt.legend()\n_ = plt.title(\"Beta $(i, 6-i)$ densities for $1 \\leq i \\leq 5$\")", "output": "", "figure": "/source-figures/d140-ch17-s04-cell1.png", "page": "d140-ch17-joint-densities/17.4"}
```

By choosing the parameters appropriately, you can create beta densities that put much of their mass near a prescribed value. That is one of the reasons beta densities are used to model *random proportions*. For example, if you think that the probability that an email is spam is most likely in the 60% to 90% range, but might be lower, you might model your belief by choosing the density that peaks at around 0.75 in the graph above.

The calculation below shows you how to get started on the process of picking parameters so that the beta density with those parameters has properties that reflect your beliefs.

### The Beta Integral
The beta density integrates to 1, and hence for all positive integers $r$ and $s$ we have

$$
\int_0^1 x^{r-1}(1-x)^{s-1}dx ~ = ~ \frac{(r-1)!(s-1)!}{(r+s-1)!}
$$

Thus probability theory makes short work of an otherwise laborious integral. Also, we can now find the expectation of a random variable with a beta density.

Let $X$ have the beta $(r, s)$ density for two positive integer parameters $r$ and $s$. Then

$$
\begin{align*}
E(X) &= \int_0^1 x \frac{(r+s-1)!}{(r-1)!(s-1)!} x^{r-1}(1-x)^{s-1}dx \\ \\
&= \frac{(r+s-1)!}{(r-1)!(s-1)!} \int_0^1 x^r(1-x)^{s-1}dx \\ \\
&= \frac{(r+s-1)!}{(r-1)!(s-1)!} \cdot \frac{r!(s-1)!}{(r+s)!} ~~~~~~~ \text{(beta integral for parameters } r+1 \text{ and } s\text{)}\\ \\
&= \frac{r}{r+s}
\end{align*}
$$

You can follow the same method to find $E(X^2)$ and hence $Var(X)$.

The formula for the expectation allows you to pick parameters corresponding to your belief about the random proportion being modeled by $X$. For example, if you think the proportion is likely to be somewhere around 0.4, you might start by trying out a beta prior with $r = 2$ and $s = 3$.

You will have noticed that the form of the beta density looks rather like the binomial formula. Indeed, we used the binomial formula to derive the beta density. Later in the course you will see another close relation between the beta and the binomial. These properties make the beta family one of the most widely used families of densities in machine learning.

*Source: Adhikari & Pitman, Data 140 Textbook, §17.4 Beta Densities with Integer Parameters, rev 251e102.*

## 17.5 Exercises

> [!quiz] Exercise 1
> A Prob 140 student comes to lecture at a time that is uniformly distributed between 5:09 and 5:14. Independently of the student, the professor begins the lecture at a time that is uniformly distributed between 5:10 and 5:12. What is the chance that the lecture has already begun when the student arrives?

> [!quiz] Exercise 2
> For some constant $c$ let $X$ and $Y$ have a joint density given by
>
> $$
> f(x, y) ~ = ~
> \begin{cases}
> c(x - y), ~~ 0 < y < x < 1 \\
> 0 ~~~~~~~~~~~~~~ \text{otherwise.}
> \end{cases}
> $$
>
> (a) Draw the region over which $f$ is positive.
>
> (b) Find $c$.
>
> (c) Find $P(X > Y + 0.4)$. Before you calculate, shade the event on the
> diagram you drew in (a).
>
> (d) Find the density of $X$.
>
> (e) Are $X$ and $Y$ independent?
>
> (f) Find $E(XY)$.

> [!quiz] Exercise 3
> Let $X$ and $Y$ have joint density $f$ given by
>
> $$
> f(x, y) ~ = ~
> \begin{cases}
> \frac{40}{243}x(3-x)(x-y), ~~~~ 0 < y < x < 3 \\
> 0 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ \text{otherwise.}
> \end{cases}
> $$
>
> Write the each of the following in terms of $f$ but do not simplify the
> expression. Integrals should not include regions where $f(x, y) = 0$.
>
> (a) $P(Y > 1)$
>
> (b) the conditional density of $X$ given $Y = 1$ (please be clear about
> the values on which the density is positive)
>
> (c) $E(e^{XY})$

> [!quiz] Exercise 4
> The joint density of $X$ and $Y$ is
>
> $$
> f(x, y) ~ = ~
> \begin{cases}
> 24xy, ~~~ x, y > 0  \text{ and } 0 < x+y < 1 \\
> 0 ~~~~~~~~~~~~~ \text{otherwise.}
> \end{cases}
> $$
>
> (a) Find the density of $X$. Recognize this as one of the famous ones and state its name and parameters.
>
> (b) Without further calculation, find the density of $Y$ and justify your answer.
>
> (c) Are $X$ and $Y$ independent? Why or why not?
>
> (d) Find the conditional density of $X$ given $Y = 0.75$. As always, start with the possible values.
>
> (e) Find $P(X > 0.2 \mid Y = 0.75)$.
>
> (f) Find $E(X \mid Y = 0.75)$.

> [!quiz] Exercise 5
> Let $U_i$, $1 \le i \le 20$ be i.i.d. uniform $(0, 1)$ variables, and let $U_{(k)}$ be the $k$th order statistic.
>
> (a) What is the density of $U_{(7)}$?
>
> (b) Without integrating the density, find the cdf of $U_{(7)}$.
>
> [Draw a line representing the unit interval and put down crosses representing the variables. For $U_{(7)}$ to be less than $x$, how must you distribute the crosses?]
>
> (c) Find the joint density of $U_{(7)}$ and $U_{(12)}$.

> [!quiz] Exercise 6
> A random variable $X$ has the beta $(2, 2)$ density. Given $X = x$, the conditional distribution of the random variable $Y$ is uniform on the interval $(-x, x)$.
>
> (a) Find $P(Y < 0.2 \mid X = 0.6)$.
>
> (b) Find $E(Y)$.
>
> (c) Find the joint density of $X$ and $Y$. Remember to specify the
> region where it is positive.
>
> (d) Find $P(X < 0.3, \vert Y \vert < 0.3X)$.

> [!quiz] Exercise 7
> Let $X$ and $Y$ be i.i.d. with a joint density.
>
> (a) Find $P(Y > X)$.
>
> (b) Find $P(\vert Y \vert > \vert X \vert)$.
>
> (c) If $X$ and $Y$ are i.i.d. standard normal, find $P(Y > \vert X \vert)$.

> [!quiz] Exercise 8
> Two points are placed independently and uniformly at random on the unit interval. This creates three segments of the interval. What is the chance that the three segments can form a triangle?
>
> [To find probabilities of events determined by two independent uniform $(0,1)$ random variables, it’s a good idea to draw the unit square.]

> [!quiz] Exercise 9
> Let $X$ have the beta $(r, s)$ density. Find $Var(X)$. You can assume $r$ and $s$ are integers.

*Source: Adhikari & Pitman, Data 140 Textbook, §17.5 Exercises, rev 251e102.*
