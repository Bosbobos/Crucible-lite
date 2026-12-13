# Chapter 14: The Central Limit Theorem

## The Central Limit Theorem

The standard deviation is one measure of spread, but you can imagine many others. Why choose the SD over all of them? The main reason is the connection between the SD and the normal curve. Why is the normal curve so important? This chapter contains an answer to that question.

We will start by looking at the exact distribution of the sum of an i.i.d. sample. We already know its mean and SD. In this chapter, we will study the shape of the distribution: the exact shape if we can calculate it, and a remarkable approximation when the sample size is large and exact calculations are not feasible.

*Source: Adhikari & Pitman, Data 140 Textbook, The Central Limit Theorem, rev 251e102.*

## 14.1 Exact Distribution of a Sum

We already know how to find the distribution of the sum of any two discrete random variables.

$$
P(X+Y = k) = \sum_j P(X=j, Y=k-j)
$$

If $X$ and $Y$ are independent, this simplifies to become the *discrete convolution formula*:

$$
P(X+Y = k) = \sum_j P(X=j)P(Y=k-j)
$$

By induction, we can extend this to the sum of any finite number of independent variables.

So in principle, we know how to find the distribution of the sum of $n$ independent random variables for $n > 1$. However, this method can be hard to put into practice for large $n$.

In this section we examine another way of approaching the problem of finding the distribution of a sum. It is an abstract mathematical approach that is also easier to automate, though it too comes up against computational barriers eventually.

> [!quiz] Quick Check
> $X_1$ and $X_2$ are i.i.d. with distribution given by $P(X_1 = i) = p_i$ for $1 \le i \le 3$ and $\sum_{i=1}^3 p_i = 1$. Find the distribution of $S = X_1+X_2$.
>
> > [!answer]- Answer
> > $P(S=2) = p_1^2$, $P(S=3) = 2p_1p_2$, $P(S=4) = p_2^2 + 2p_1p_3$, $P(S=5) = 2p_2p_3$, $P(S=6)=p_3^2$

[🎥 Probability Generating Function](https://www.youtube.com/watch?v=Z1TU6n3ZdSg)

### Probability Generating Function (PGF)

Let $X$ be a random variable with possible values $0, 1, 2, \ldots, N$ for some fixed integer $N$. For brevity, let $p_k = P(X = k)$ for $k$ in the range 0 through $N$.

Define the *probability generating function* (pgf) of $X$ as

$$
G_X(s) ~  = ~ \sum_{k=0}^N p_ks^k, ~~~ -\infty < s < \infty
$$

**Technical Note:** We have defined the probability generating function for random variables that have finitely many non-negative integer values. The definition can be extended to random variables that have infinitely many non-negative integer values. But in that case the pgf is an infinite series and we have to be careful about convergence. Typically the pgf is defined only on the domain $\vert s \vert \le 1$ so that it converges.

The definition above says that for any $s$,

$$
G_X(s) ~ = ~ p_0 + p_1s + p_2s^2 + p_3s^3 + \cdots + p_Ns^N
$$

You can see that $G_X$ is a polynomial of degree $N$, and that the coefficient of $s^k$ is $p_k = P(X=k)$.

So if you were given the pgf of a random variable, you could read off the distribution of the random variable by simply listing all the powers and the corresponding coefficients:

- The powers are the possible values.
- The coefficients are the corresponding probabilities.

Hence $G_X(1) = 1$.

### PGF of the Sum of Independent Random Variables

To see how the pgf helps us find the distribution of a sum, observe that for every $s$, the value $G_X(s)$ is an expectation:

$$
G_X(s) ~ = ~ \sum_{k=0}^N s^kP(X=k) ~ = ~ E(s^X)
$$

Therefore, if $X$ and $Y$ are independent non-negative integer valued random variables, then for every $s$,

$$
G_{X+Y}(s) ~ = ~ E(s^{X+Y}) ~ = ~ E(s^X s^Y) ~ = ~ E(s^X)E(s^Y)
~ = ~ G_X(s)G_Y(s)
$$

We have used the fact that for the independent random variables $s^X$ and $s^Y$, the expectation of the product is the product of the expectations.

The result says that the pgf of the sum of two independent random variables is the product of the two pgfs. This extends easily to more than two random variables and yields a simple formula for the pgf of the sum of i.i.d. variables.

[🎥 PGF of a Sum](https://www.youtube.com/watch?v=86C9pL8lg1U)

### PGF of the Sum of an IID Sample
Let $X_1, X_2, \ldots, X_n$ be i.i.d. random variables with possible values $0, 1, 2, \ldots, N$. Let $S_n = X_1 + X_2 + \cdots + X_n$. Then the probability generating function of $S_n$ is

$$
G_{S_n}(s) ~ = ~ \big(G_{X_1}(s)\big)^n, ~~~ -\infty < s < \infty
$$

Because $G_{X_1}$ is a polynomial of degree $N$, $G_{S_n}$ is a polynomial of degree $nN$. As with any pgf, the coefficient of $s^k$ is the chance of $k$. That is, for every $k$ in the range 0 through $nN$,

$$
P(S_n = k) = \text{coefficient of } s^k \text{ in } G_{S_n}(s)
$$

We now have an algorithm for finding the distribution of $S_n$.

- Start with the pgf of $X_1$.
- Raise it to the power $n$. That's the pgf of $S_n$.
- Read the distribution of $S_n$ off the pgf.

Wonderful! We're done! Except that actually doing this involves raising a polynomial to a power. That is a daunting task if the power is large.

Fortunately, as you will see in the next section, `NumPy` comes to our rescue with a set of polynomial methods.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.1 Exact Distribution of a Sum, rev 251e102.*

## 14.2 PGFs in NumPy

Recall our algorithm to find the distribution of $S_n$, the sum of $n$ i.i.d. copies of a random variable $X_1$ that has values in a finite set of non-negative integers.

- Start with the pgf of $X_1$.
- Raise it to the power $n$. That's the pgf of $S_n$.
- Read the distribution of $S_n$ off the pgf.

In this section we will use `NumPy` to carry out this algorithm.

[🎥 PGF in NumPy](https://www.youtube.com/watch?v=e3ItAqkAhj4)

Let's start with an example. Suppose the distribution of $X_1$ is given by $p_0 = 0.1$, $p_1 = 0.5$, $p_2 = 0.4$. Let `probs_X1` be an array containing the probabilities of the values 0, 1, and 2.

The pgf of $X_1$ is

$$
0.1 + 0.5s + 0.4s^2
$$

`NumPy` expresses this polynomial in the standard mathematical way, leading with the term of the highest degree:

$$
0.4s^2 + 0.5s + 0.1
$$

The method `np.flipud` reverses the array of probabilities to be consistent with this order of coefficients. The `ud` in the name is for "up down". `NumPy` is thinking of the array as a column.

The method `np.poly1d` takes the array of coefficients as its argument and constructs the polynomial. The `1d` in the name stands for "one dimensional".

The call to `print` displays the polynomial in retro typewriter style, using $x$ where we have been using $s$. Keep in mind that the final term is the coefficient of $x^0$.

[🎥 PGF of a Sum of IID Random Variables](https://www.youtube.com/watch?v=dJCAW5CRJlc)

Now suppose $S_3$ is the sum of three i.i.d. copies of $X_1$. The pgf of $S_3$ is the cube of the pgf of $X_1$ and can be calculated just as you would hope.

The possible values of $S_3$ are 0 through 6 because $S_3$ is the sum of three copies of a variable that takes values 0 through 2. The coefficients are the probabilities in the distribution of $S_3$.

You can extract an array of the coefficients by using a polynomial attribute called `c` for "coefficients".

These are the probabilities of the values 6 down to 0. In probability theory it is more natural to think of the probabilities of values in the sequence 0 through 6, so use `np.flipud` again:

You now have the inputs you need for drawing the probability histogram of $S_3$.

### A Function to Calculate the Distribution of $S_n$
We can combine the steps above to create a function `dist_sum` that takes as its arguments the number of terms $n$ and the probabilities in the distribution of $X_1$, and returns the distribution of the sum of $n$ i.i.d. copies of $X_1$.

Remember that $X_1$ must have a finite number of non-negative integer values.

### The Sum of the Numbers on $n$ Rolls of a Die
In [Chapter 3](https://data140.org/textbook/content/chapter-03/distributions/#probability-histogram) we found the exact distribution of the sum of five rolls of a die by listing all $6^5$ possible outcomes and computing the sum for each of them. That method gets intractable with larger numbers of rolls. Let's see if our new method can find the distribution of the total number of spots on 10 rolls of a die.

We have to start with the distribution of the number of spots on a single roll, for which it is important to remember to include 0 as the probability of 0 spots. Otherwise the pgf will be wrong because `NumPy` won't know that it is not supposed to include a term of degree 0.

### Making Waves
The distribution of the sum of 10 rolls of a die looks beautifully normal. Do all random sample sums have roughly normal distributions?

To explore this question, let $X_1$ have the distribution given by $p_1 = p_2 = p_9 = 1/3$.

Here is the distribution of $X_1$.

The probability histogram of $S_{10}$ shows that sums don't always have smooth distributions.

The distribution of $S_{30}$ looks like a stegosaurus having a bad hair day.

And the distribution of $S_{100}$ is ...

... beautifully normal.

It's begining to look as though there's a theorem here. In the rest of the chapter we will study that theorem, which about the approximate distribution of the sum of a large i.i.d. sample.

**Note:** Keep in mind that our pgf method gives the *exact* distribution of the sum of an i.i.d. sample from a distribution on finitely many non-negative integers, provided `NumPy` can handle the calculations. In the example above, the pgf of $S_{100}$ is a polynomial of degree 900. `NumPy` handled it just fine.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.2 PGFs in NumPy, rev 251e102.*

## 14.3 Central Limit Theorem

As its name implies, this theorem is central to the fields of probability, statistics, and data science. It explains the normal curve that kept appearing in the previous section.

As we have seen [earlier](https://data140.org/textbook/content/chapter-12/bounds/#standard-units), a random variable $X$ converted to *standard units* becomes

$$
Z = \frac{X - \mu_X}{\sigma_X}
$$

$Z$ measures how far $X$ is from the mean, in units of the SD. In other words $Z$ measures how many SDs above average the value of $X$ is.

By linear function rules, no matter what distribution $X$ has,

$$
E(Z) = 0 ~~~ \text{and} ~~~ SD(Z) = 1
$$

### The Standard Normal Curve
Recall from Data 8 that the standard normal curve is defined by a function often denoted by $\phi$, the lower case Greek letter phi.

$$
\phi(z) = \frac{1}{\sqrt{2\pi}}e^{-\frac{1}{2}z^2}, ~~~ -\infty < z < \infty
$$

![](/source-figures/d140-ch14-s03-fig1.png)

The curve is symmetric about $0$. Its points of inflection are at $z=-1$ and $z=1$. You observed this in Data 8 and can prove it by calculus.

The total area under the curve is $1$. This requires some work to prove. You might have seen it in a calculus class. We will prove it later in the course using probability methods.

You can think of the curve as something resembling the probability histogram of a random variable that has been converted to standard units.

Notice that there is almost no probability outside the range $(-3, 3)$. Recall the following figures from Data 8:

- Area between $-1$ and $1$: about 68%
- Area between $-2$ and $2$: about 95%
- Area between $-3$ and $3$: about 99.73%

### Normal Curves

**Terminology:** We will say that the standard normal curve has *location parameter* $0$ and *scale parameter* $1$. In the case of normal distributions we will also use the terms *mean* for the location and *SD* for the scale, by analogy with the mean and SD of a random variable in standard units. This was the terminology you used in Data 8. Later in the course, we will show that the terminology is consistent with definitions of the mean and SD of random variables that have a continuum of possible values.

The standard normal curve is one of a *family* of normal curves, each identified by its location and scale parameters, also known as its mean and SD.

The normal curve with *mean* $\mu$ and *SD* $\sigma$ is defined by

$$
f(x) ~ = ~ \frac{1}{\sqrt{2\pi}\sigma} e^{-\frac{1}{2}(\frac{x-\mu}{\sigma})^2}, ~~~ -\infty < x < \infty
$$

![](/source-figures/d140-ch14-s03-fig2.png)

The shape looks exactly the same as the standard normal curve. The only difference is in the scales of measurement on the axes. The center is now $\mu$ instead of $0$, and the points of inflection are at a distance of $\sigma$ away from the center instead of $1$.

Now for the reason why the normal curve is important:

[🎥 Central Limit Theorem](https://www.youtube.com/watch?v=xf7-Cy4JWjE)

### The Central Limit Theorem
Let $X_1, X_2, \ldots$ be i.i.d., each with mean $\mu$ and SD $\sigma$. Let $S_n = X_1 + X_2 + \cdots + X_n$. We know that

$$
E(S_n) = n\mu ~~~~~~~~~~ SD(S_n) = \sqrt{n}\sigma
$$

What we don't yet know is the shape of the distribution of $S_n$. The *Central Limit Theorem* (CLT) tells us the rough shape when $n$ is large.

The ***Central Limit Theorem*** (CLT for short) says that when $n$ is large, the distribution of the standardized sum

$$
\frac{S_n - n\mu}{\sqrt{n}\sigma}
$$

approximately follows the standard normal curve, regardless of the common distribution of the $X_i$'s.

In other words,

- When $n$ is large, the distribution of $S_n$ is roughly normal with mean $n\mu$ and SD $\sqrt{n}\sigma$, regardless of the distribution of the $X_i$'s.

The Central Limit Theorem is the primary reason for using the SD as the measure of the spread of a distribution.

Exactly how large $n$ has to be for the approximation to be good does depend on the distribution of $X_i$. We will say more about that later. For now, assume that the sample sizes we are using are large enough for the normal approximation to be reasonable.

A complete proof of this theorem is beyond the scope of this course. A calculation in a later chapter will bring you closer to a proof. For now, just accept it. You have seen plenty of evidence for it in the simulations done in Data 8 and in the exact distributions of sums computed in the previous section.

![](/source-figures/d140-ch14-s03-fig3.png)

> [!quiz] Quick Check
> True or false: The CLT says that the distribution of a large i.i.d. sample is approximately normal.
>
> > [!answer]- Answer
> > False

> [!quiz] Quick Check
> $X_1, X_2, \ldots, X_{100}$ are i.i.d with mean $60$ and SD $2$. Sketch the approximate distribution of $S_{100} = X_1 + X_2 + \cdots + X_{100}$. Find the numerical values of $E(S_{100})$ and $SD(S_{100})$, and show them appropriately on your sketch.
>
> > [!answer]- Answer
> > Approximately normal, mean $6000$, SD $20$. One way to show the SD is to label $6020$, one of the points of inflection.

[🎥 Probabilities and the Standard Normal Curve](https://www.youtube.com/watch?v=ufuTZYneoJc)

### The Standard Normal CDF $\Phi$

There is really only one normal curve that matters – the standard normal curve. All the others are obtained by linear transformations of the horizontal axis. Therefore areas under normal curves can be found by converting to standard units and using the standard normal curve.

The *standard normal cdf* is a function whose value at $x$ is all the area to the left of $x$ under the standard normal curve $\phi$.

A common notation for the standard normal cdf is the upper case letter $\Phi$, because it is the integral of $\phi$.

$$
\Phi(x) = \int_{-\infty}^x \phi(z)dz ~, ~~~~ -\infty < x < \infty
$$

Note that at this stage of the course, the term *standard normal cdf* is being used only by analogy with the concept of a discrete cdf. In the next chapter we will show that the standard normal cdf is the cdf of a random variable that has values on the entire real line.

![](/source-figures/d140-ch14-s03-fig4.png)

For each $x$, the integral that defines $\Phi(x)$ is finite. But it does not have a closed form formula that can be written in terms of arithmetic operations, powers, trigonometric functions, exponential and logarithmic functions, composition, and other mathematical operations. It has to be approximated by numerical integration. That is why every statistical system has a built-in function that provides excellent approximations. In the next section we will use the function provided in `SciPy`.

Standardizing and the standard normal cdf $\Phi$ together provide a compact notation for areas under all normal curves. We don't have to use different functions for different values of the parameters.

For example, under the assumptions of the CLT, for large $n$ we have the approximation

$$
P(S_n \le x) ~ \approx ~ \Phi \big( \frac{x - n\mu}{\sqrt{n}\sigma} \big) ~~~ \text{for all } x
$$

As you saw in Data 8, approximations often don't do well in the tails of distributions. If you use the CLT to approximate probabilities of regions that are in the tails, be aware that the approximations might be very rough.

### Approximating the Binomial $(n, p)$ Distribution

A binomial $(n, p)$ random variable is the sum of $n$ i.i.d. indicators. If $n$ is large, the CLT says the distribution should be roughly normal, no matter what $p$ is. But we said in Chapter 6 that if $n$ is large and $p$ is small, then the binomial distribution is roughly Poisson.

So which is it: normal or Poisson?

Here are two binomial histograms, both of which have large $n$ but rather different shapes.

The difference arises due to the spread of the distributions. The Poisson approximation applies when $p$ is small and the binomial distribution is scrunched up near $0$. When the spread is larger so that there are a substantial number of possible values on either side of the mean, then the normal approximation is the one to try.

To quantify this, many texts give a *rough threshold* depending on $n$ and $p$ so that if $n$ larger than the threshold then the binomial $(n, p)$ distribution is roughly normal. If $n$ is large and the binomial distribution resembles a Poisson, that means $n$ hasn't yet crossed the threshold for the normal approximation to be good.

The threshold is variously stated as "the SD $\sqrt{npq}$ is greater than 3" or "both $np$ and $nq$ are greater than 10", which are not exactly the same but pretty close.

You can see what you think of these guidelines, by comparing the total variation distance between the binomial and the corresponding Poisson and the total variation distance between the binomial and the corresponding normal. However, in this course the choice of the normal versus the Poisson approximation to the binomial is rarely going to be a problem, because when the values of $n$ and $p$ are such that you have a doubt about which to use, then you are just going to use the exact binomial probabilities.

Here is the binomial $(100, 0.5)$ distribution and the approximating normal curve. The parameters of the curve are $np = 50$ and $\sqrt{npq} = 5$.

Notice how the points $\text{mean } \pm \text{ SD}$ $= 50 \pm 5$ are the points of inflection of the curve.

> [!quiz] Quick Check
> Answer yes or no to each question below.
>
> (a) Is the binomial $(100, 0.01)$ distribution approximately normal?
>
> (b) Is the binomial $(10000, 0.01)$ distribution approximately normal?
>
> > [!answer]- Answer
> > (a) No
> >
> > (b) Yes

*Source: Adhikari & Pitman, Data 140 Textbook, §14.3 Central Limit Theorem, rev 251e102.*

## 14.4 SciPy and Normal Curves

### Plotting Normal Curves

The `prob140` function `Plot_norm` takes three arguments and displays the corresponding normal curve. The arguments are:

- the interval over which to draw the curve, as a list or array with the two endpoints
- the mean
- the SD

You can shade all the area to the left of a point $x$, by providing the point $x$ as the `right_end` of the interval $(-\infty, x]$.

All the area to the right of a point:

The area between two points:

### $\Phi$ and $\Phi^{-1}$

All the areas displayed above can be expressed in terms of the standard normal cdf $\Phi$.

Recall that the standard normal cdf $\Phi$ is the function defined by

$$
\Phi(x) = \int_{-\infty}^x \phi(z)dz ~, ~~~~ -\infty < x < \infty
$$

where $\phi$ is the standard normal curve.

For each $x$, the value of $\Phi(x)$ is an area under the standard normal curve. The function $\Phi$ takes a real number $x$ as its argument and returns a proportion $p$ which is all the area to the left of $x$ under the standard normal curve.

![](/source-figures/d140-ch14-s04-fig1.png)

It will also be helpful to go the other way, and identify the $x$ such that $\Phi(x)$ is a specified value $p$. In other words, we will need $\Phi^{-1}$, the inverse of $\Phi$, which is determined by

$$
\Phi(z) ~ = ~ p ~~ \iff ~~ \Phi^{-1}(p) = z
$$

For each $p$ in the interval $(0, 1)$, the value of $\Phi^{-1}(p)$ is a point on the horizontal axis of the graph of the standard normal curve.

![](/source-figures/d140-ch14-s04-fig2.png)

### $\Phi$ and $\Phi^{-1}$ in `SciPy`

As we noted in the previous section, there is no closed form formula for $\Phi$. So there also isn't one for $\Phi^{-1}$. But most computational systems provide excellent numerical approximations.

In `SciPy` the approximations are in the familiar `stats` module. For the standard normal cdf, use `stats.norm.cdf` just as you used `stats.binom.cdf` and so on. By default, `stats.norm.cdf` is based on the standard normal curve.

The area to the left of $1$ under the standard normal curve:

The area between $-1$ and $1$ under the standard normal curve can be found by using the cdf and subtraction in a familiar way:

In both examples above, we started with a point or points on the horizontal axis and used the cdf $\Phi$ to find a related area. We can also go backwards, by specfiying an area and using $\Phi^{-1}$ to find a related point on the horizontal axis.

For example, if you want $x$ such that $\Phi(x) = 0.9$, you can use the *percent point function* `stats.norm.ppf`. The name comes from the expression "90% point" of the distribution, or equivalently, the 90th percentile.

![](/source-figures/d140-ch14-s04-fig3.png)

By the definition of an inverse, we should have $\Phi(\Phi^{-1}(0.9)) = 0.9$. Let's check that.

### Example
Suppose the weights of a sample of 100 people are i.i.d. with a mean of 150 pounds and an SD of 20 pounds. Then the total weight of the sampled people is roughly normal with mean $100 \times 150 = 15,000$ pounds and SD $\sqrt{100} \times 20 = 200$ pounds.

Who cares about the total weight of a random group of people? Ask those who construct stadiums, elevators, and airplanes.

The chance that the total weight of the sampled people is less than 15,100 pounds is approximately the gold area below. The CLT allows us to use the normal curve as an approximation to the unknown exact distribution of the total weight.

The function `stats.norm.cdf` takes the mean and SD as optional arguments. Remember that the names `mean` and `sd` were assigned in an earlier cell. Also remember that the answer below is not exact but an approximation based on the CLT.

To find the approximate 90th percentile of the distribution of weights, you can use `stats.norm.ppf` with the mean and SD as arguments.

The conclusion is $P(S \le 15256) \approx 0.9$ where $S$ denotes the total weight.

### Using Standard Units

While it convenient to be able to enter the mean and SD as arguments to `stats.norm.cdf` and `stats.norm.ppf`, the fundamental curve is the standard normal curve. All the others are obtained by linear transformations.

Therefore all the calculations above can be done in terms of the standard normal cdf by standardizing, and therefore all normal approximations can (and will) be written in terms of the standard normal cdf $\Phi$. We don't need to use a different cdf for each mean and SD.

For example, we can redo the two calculations above as follows.

To find the approximate chance that the total weight is less than 15100 pounds, first standardize 15100 and then use the standard normal cdf:

$$
P(S < 15100) ~ \approx ~ \Phi \big( \frac{15100 - 15000}{200} \big)
$$

The calculation gives the same answer as before.

To find 90th percentile of the approximate distribution of the $S$, first find the 90th percentile of the standard normal curve. This value is the 90th percentile of any normal curve, measured in standard units.

Now convert the standard units back to pounds. The 90th percentile of the distribution of $S$ is approximately $\Phi^{-1}(0.9)\cdot200 + 15000$. The numerical answer is the same as before.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.4 SciPy and Normal Curves, rev 251e102.*

## 14.5 The Sample Mean

What's central about the Central Limit Theorem? One answer is that it allows us to make inferences based on random samples when we don't know much about the distribution of the population. For data scientists, that's very valuable.

In Data 8 you saw that if we want estimate the mean of a population, we can construct confidence intervals for the parameter based on the mean of a large random sample. In that course you used the bootstrap to generate an empirical distribution of the sample mean, and then used the empirical distribution to create the confidence interval. You will recall that those empirical distributions were invariably bell shaped.

In this section we will study the probability distribution of the sample mean and show that you can use it to construct confidence intervals for the population mean without any resampling.

Let's start with the sample sum, which we now understand well. Recall our assumptions and notation:

Let $X_1, X_2, \ldots, X_n$ be an i.i.d. sample, and let each $X_i$ have mean $\mu$ and $SD$ $\sigma$. Let $S_n$ be the sample sum, that is, $S_n = \sum_{i=1}^n X_i$. We know that

$$
E(S_n) = n\mu ~~~~~~~~~~  SD(S_n) = \sqrt{n}\sigma
$$

These results imply that as the sample size increases, the distribution of the sample sum moves to the right and becomes more spread out.

You can see this in the graph below. The graph shows the distributions of the sum of 5 rolls and the sum of 20 rolls of a die. The distributions are exact, calculated using the function `dist_sum` defined using pgf methods earlier in this chapter.

You can see the normal distribution appearing already for the sum of 5 and 20 dice.

The gold histogram is more spread out than the blue. Because both are probability histograms, both have 1 as their total area. So the gold histogram has to be lower than the blue.

Now let's look at the spread more carefully.

You can see also that the gold distribution isn't four times as spread out as the blue, though the sample size in the gold distribution is four times that of the blue. The gold distribution is twice as spread out (and therefore half as tall) as the blue. That is because the SD of the sum is proportional to $\sqrt{n}$. It grows slower than $n$. Because the sample size is larger by a factor of 4, the SD of the gold distribution is $\sqrt{4} = 2$ times the SD of the blue.

The *average* of the sample behaves differently.

[🎥 IID Sample Mean](https://www.youtube.com/watch?v=UjxM2o6nlbc)

### The Mean of an IID Sample
Let $\bar{X}_n$ be the sample mean, that is,

$$
\bar{X}_n = \frac{S_n}{n}
$$

Then $\bar{X}_n$ is just a linear transformation of $S_n$. So

$$
E(\bar{X}_n) = \frac{E(S_n)}{n} = \frac{n\mu}{n} = \mu ~~~~ \text{for all }n
$$

The expectation of the sample mean is always the underlying population mean $\mu$, no matter what the sample size. Therefore, no matter what the sample size, the sample mean is an unbiased estimator of the population mean.

The SD of the sample mean is

$$
SD(\bar{X}_n) = \frac{SD(S_n)}{n} = \frac{\sqrt{n}\sigma}{n} = \frac{\sigma}{\sqrt{n}}
$$

The variability of the sample mean decreases as the sample size increases. So, as the sample size increases, the sample mean becomes a more accurate estimator of the population mean.

The graph below shows the distributions of the means of 5 rolls of a die and of 20 rolls. Both are centered at 3.5 but the distribution of the mean of the larger sample is narrower. You saw this frequently in Data 8: as the sample size increases, the distribution of the sample mean gets more concentrated around the population mean.

![](/source-figures/d140-ch14-s05-fig1.png)

### Square Root Law
Accuracy doesn't come cheap. The SD of the i.i.d. sample mean decreases according to the square root of the sample size. Therefore if you want to decrease the SD of the sample mean by a factor of 3, you have to increase the sample size by a factor of $3^2 = 9$.

The general result is usually stated in the reverse.

**Square Root Law:**
If you multiply the sample size by a factor, then the SD of the i.i.d. sample mean decreases by the square root of the factor.

[🎥 Weak Law of Large Numbers](https://www.youtube.com/watch?v=WowLqZku3X8)

### Weak Law of Large Numbers
The sample mean is an unbiased estimator of the population mean and has a small SD when the sample size is large. So the mean of a large sample is close to the population mean with high probability.

The formal result is called the *Weak Law of Large Numbers*.

Let $X_1, X_2, \ldots, X_n$ be i.i.d., each with mean $\mu$ and SD $\sigma$, and let $\bar{X}_n$ be the sample mean. Fix any number $\epsilon > 0$; it is best to imagine $\epsilon$ to be very small. Then

$$
P(\vert \bar{X}_n - \mu \vert < \epsilon) \to 1 ~~~ \text{as } n \to \infty
$$

That is, for large $n$ it is almost certain that the sample average is in the range $\mu \pm \epsilon$.

To prove the law, we will show that $P(\vert \bar{X}_n - \mu \vert \ge \epsilon) \to 0$. This is straightforward by Chebyshev's Inequality.

$$
P(\vert \bar{X}_n - \mu \vert \ge \epsilon)~ \le ~ \frac{\sigma_{\bar{X}_n}^2}{\epsilon^2}
~ = ~ \frac{\sigma^2}{n\epsilon^2} ~ \to ~ 0 ~~~ \text{as } n \to \infty
$$

In the terminology of probability theory, the result above is the same as saying that the i.i.d. sample mean *converges in probability* to the population mean. In the terminology of statistical inference, the result says that the i.i.d. sample mean is a *consistent* estimator of the population mean.

> [!quiz] Quick Check
> $X_1, X_2, \ldots$ are i.i.d. Poisson $(5)$ random variables. When $n$ is large, the value of $\frac{1}{n}\sum_{i=1}^n X_i$ is highly likely to be close to one number. What's that number, and why?
>
> > [!answer]- Answer
> > 5 by the Weak Law

### Related Laws
- **Strong Law of Large Numbers.** This says that if you have a large iid then sample, then with probability 1 the running sample averages converge to a limit, and that limit is the constant $\mu$. See [this blog post by Fields Medalist Terence Tao](https://terrytao.wordpress.com/2008/06/18/the-strong-law-of-large-numbers/). He states the laws in the case where the underlying SDs may not exist. Note that our proof of the Weak Law is not valid in that case; the result is still true but the proof needs more care.
- **Law of Small Numbers.** This is the title of a book by [Ladislaus Bortkiewicz](https://en.wikipedia.org/wiki/Ladislaus_Bortkiewicz) (1868-1931) in which he described the Poisson approximation to distributions of rare events. That's why Section 6.4 of these notes is called the Law of Small Numbers.
- **Law of Averages.** This is a common name for the Weak Law in the case where the population is binary and the sample mean is just the proportion of successes in the sample. In common usage, people sometimes forget that the law is a limit statement. If you are tossing a fair coin and have seen 10 heads in a row, the chance that the next toss is a head is still 1/2. The law of averages does not say that you are "due for a tail". It doesn't apply to finite sets of tosses.

### The Shape of the Distribution
The Central Limit Theorem tells us that for large samples, the distribution of the sample mean is roughly normal. The sample mean is a linear transformation of the the sample sum. So if the distribution of the sample sum is roughly normal, the distribution of the sample mean is roughly normal as well, though with different parameters. Specifically, for large $n$,

$$
P(\bar{X}_n \le x) ~ \approx ~ \Phi \big( \frac{x - \mu}{\sigma/\sqrt{n}} \big) ~~~~ \text{for all } x
$$

![](/source-figures/d140-ch14-s05-fig2.png)

The expectation stays the same no matter what $n$ is. But as $n$ gets large, the SD of the sample mean gets smaller. So the curve above starts looking like a spike at $\mu$.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.5 The Sample Mean, rev 251e102.*

## 14.6 Confidence Intervals

Suppose you have a large i.i.d. sample $X_1, X_2, \ldots, X_n$, and let $\bar{X}_n$ be the sample mean. The CLT implies that with chance about 95%, the sample mean is within 2 SDs of the population mean:

$$
P\big(\bar{X}_n \in (\mu - 2\frac{\sigma}{\sqrt{n}}, ~~~ \mu + 2\frac{\sigma}{\sqrt{n}}) \big) ~ \approx ~~ 0.95
$$

where $\mu = E(X_1)$ and $\sigma = SD(X_1)$ are fixed but possibly unknown parameters.

[🎥 95% Confidence Interval for Population Mean](https://www.youtube.com/watch?v=-t8E1SW0wsg)

![](/source-figures/d140-ch14-s06-fig1.png)

This can be expressed in a different way:

$$
P\big(\vert \bar{X}_n - \mu \vert < 2\frac{\sigma}{\sqrt{n}}\big) ~ \approx ~~ 0.95
$$

Distance is symmetric, so this is the same as saying:

$$
P\big(\mu \in (\bar{X}_n - 2\frac{\sigma}{\sqrt{n}}, ~~~ \bar{X}_n + 2\frac{\sigma}{\sqrt{n}})\big) ~ \approx ~~ 0.95
$$

That is why the interval "sample mean $\pm$ 2 measures of spread" is used as an interval of estimates of $\mu$.

The interval $\bar{X}_n \pm ~ 2 \sigma/\sqrt{n}$ is called *an approximate 95% confidence interval for the parameter $\mu$*, the population mean. The interval has a *confidence level* of 95%. The level determines the use of $z = 2$ as the multiplier of the SD of the sample mean.

> [!quiz] Quick Check
> True or false: Under the assumptions and notation used above, the interval $\bar{X}_n \pm 2\frac{\sigma}{\sqrt{n}}$ is an approximate 95% confidence interval for the sample mean.
>
> > [!answer]- Answer
> > False

### Changing the Confidence Level
You could choose a different confidence level, say 80%. With that choice you would expect the interval to be narrower. To find out exactly how many SDs you have to go on either side of the center to pick up a central area of about 80%, you have to find the corresponding $z$ on the standard normal curve, as shown below.

![](/source-figures/d140-ch14-s06-fig2.png)

As you know from Data 8 and can see in the figure, the interval runs from the 10th percentile to the 90th percentile of the distribution. So $z$ is the 90th percentile of the standard normal curve.

Therefore an approximate 80% confidence interval for the population mean $\mu$ is given by "sample mean $\pm ~ 1.28\sigma/\sqrt{n}$".

Let's double check that $2$ is a good choice of $z$ for a 95% interval. The $z$ that we need is the 97.5 percent point:

That's $z = 1.96$, which we have been calling $2$. It's good enough, but $z = 1.96$ is also commonly used for constructing 95% confidence intervals.

[🎥 Confidence Interval for Population Mean](https://www.youtube.com/watch?v=K7juQV1jezw)

### Confidence Interval for Population Mean
Let $\lambda$% be any confidence level. Let $z_\lambda$ be the point such that the interval $(-z_\lambda, ~ z_\lambda)$ contains $\lambda$% of the area under the standard normal curve. In our example above, $\lambda$ was 80 and $z_\lambda$ was 1.28.

Let $p = \lambda/100$ be the value of $\lambda$ converted into a proportion. For example if $\lambda = 80$ then $p = 0.8$. Then

$$
z_\lambda ~ = ~ \Phi^{-1}(p + 0.5(1-p))
$$

because all of the area to the left of $z_\lambda$ is the area $p$ between $z_\lambda$ and $-z_\lambda$ plus the tail to the left of $-z_\lambda$.

If $n$ is large,

$$
p ~ \approx ~
P\big(\mu \in (\bar{X}_{n} - z_{\lambda} \frac{\sigma}{\sqrt{n}}, ~~~ \bar{X}_n + z_\lambda \frac{\sigma}{\sqrt{n}})\big)
$$

The random interval $\bar{X}\_{n} ~ \pm ~ z_{\lambda} \sigma/\sqrt{n}$ is called *an approximate $\lambda$% confidence interval for the population mean $\mu$*. There is about a $\lambda$% chance that this random interval contains the parameter $\mu$.

The only difference between confidence intervals of different levels is the choice of $z_\lambda$ which depends on the level $\lambda$. The other two components are the sample mean and its SD.

### A Data 8 Example Revisited
Let's return to an example very familiar from Data 8: a random sample of 1,174 pairs of mothers and their newborns.

The third column consists of the ages of the mothers. Let's construct an approximate 95% confidence interval for the mean age of mothers in the population. We did this in Data 8 using the bootstrap, so we will be able to compare results.

We can apply the methods of this section because our data come from a large random sample.

The observed value of $\bar{X}_n$ in the sample is 27.23 years. We know that $n = 1174$, so all we need is the population SD $\sigma$ and then we can complete our calculation.

But of course we don't know the population SD $\sigma$. We only have a sample.

As data scientists, we are used to lifting ourselves by our own bootstraps. Notice that the SD of the sample mean is $\sigma/\sqrt{n}$. If we estimate $\sigma$ by the SD of the data, there will be some error in the estimate but the error will be divided by $\sqrt{n}$ and therefore won't have much effect.

That means we can use "sample SD divided by $\sqrt{n}$" as an estimate of $\sigma/\sqrt{n}$.

The sample SD, our estimate of $\sigma$, is about 5.82 years.

An approximate 95% confidence interval for the mean weight of mothers in the population is $(26.89, 27.57)$ years.

No bootstrapping required!

[🎥 Estimating the SD of the Sample Mean](https://www.youtube.com/watch?v=iPnAPZQgjkA)

Now let's compare our interval to the interval we got in Data 8 by using the bootstrap percentile method. Here is the function `bootstrap_mean` from Data 8.

Let's construct a bootstrap 95% confidence interval for the population mean. We will use 5000 bootstrap samples as we did in Data 8.

The bootstrap confidence interval is essentially identical to the interval (26.89, 27.57) that we got by using the normal approximation.

As we did in Data 8, let's observe that the distribution of maternal ages in the sample is far from normal:

But the empirical distribution of the sample mean, displayed as the output of the previous cell, is roughly bell shaped. That is because the probability distribution of the mean of the large sample *is* approximately normal by the Central Limit Theorem, even though the distribution of the population is skewed.

**Note on the bootstrap**

Why did we use the bootstrap for creating confidence intervals in Data 8, if the intervals can be calculated as simply as in this section?

The reason is that the methods of this section apply only to confidence intervals for the population mean, based on large i.i.d. samples. If you want to estimate a population median instead, as we did in Data 8, then the simple method above doesn't work. The calculation and estimation of the SD is harder. But the bootstrap takes care of that for us by using resampling to find the variability in our estimates. It allows us to construct confidence intervals in some situations where theoretical methods are intractable.

The bootstrap is a powerful process. However, if all we are doing is estimating a population mean, the methods of this section are simpler.

*Source: Adhikari & Pitman, Data 140 Textbook, §14.6 Confidence Intervals, rev 251e102.*

## 14.7 Exercises

> [!quiz] Exercise 1
> A non-negative integer valued random variable $X$ has probability generating function given by $G(s) = 0.4s + 0.3s^3 + 0.3s^5$ for all $s$.
>
> (a) Find the distribution of $X$.
>
> (b) Find the probability generating function of $2X$.
>
> (c) Find the probability generating function of $X+Y$ where $Y$ is independent of $X$ and has the same distribution as $X$.
>
> (d) Use the result of Part (c) to find the distribution of $X+Y$.

> [!quiz] Exercise 2
> My friend and I gamble on rolls of a die. Each time the die is rolled,
>
> - my friend gives me a dollar if the number of spots is five or six,
> - I give my friend a dollar if the number of spots is one or two,
> - and no money changes hands if the number of spots is three or four.
>
> If we play this game $400$ times, approximately what is the chance that my net gain is more than $20$ dollars?

> [!quiz] Exercise 3
> Sketch the rough shape of the distribution of the proportion of heads in $400$ tosses of a coin. Find the numerical values of the expectation and the SD and mark them appropriately on your sketch.

> [!quiz] Exercise 4
> Sketch the rough shape of the Poisson $(625)$ distribution and explain your choice. Find the numerical values of the expectation and SD and mark them appropriately on your sketch.

> [!quiz] Exercise 5
> Let $A_n$ be the average of an i.i.d. random sample of size $n$ drawn from a population that has mean $100$ and SD $2$.
>
> (a) What can you say about the value of $P(A_n \text{ is in the interval } 100 \pm 2)$ if $n = 4$?
>
> (b) What can you say about the value of $P(A_n \text{ is in the interval } 100 \pm 0.2)$ if $n = 400$?

> [!quiz] Exercise 6
> In the old days, the SD of the General Math SAT scores remained quite steady at around $100$ points every year while the mean fluctuated. In such a situation, how large should an i.i.d. sample of scores be so that you can be about $95\%$ confident of estimating the population mean score in a particular year correct to within $1$ point?

> [!quiz] Exercise 7
> Ages in a large population have an average of $30$ years and a standard deviation of $20$ years. Two people are sampled randomly from the population.
>
> (a) Could the distribution of ages in the population be roughly normal? Explain.
>
> (b) Explain why the ages of the two sampled people are essentially independent of each other.
>
> (c) Find upper and lower bounds for the probability that the ages of the two sampled people differ by at least $60$ years.

> [!quiz] Exercise 8
> Use probability theory to show that as $n \to \infty$,
>
> $$
> e^{-n} \big( 1 + \frac{n}{1!} + \frac{n^2}{2!} + \cdots + \frac{n^n}{n!} \big) ~ \to ~ \frac{1}{2}
> $$

*Source: Adhikari & Pitman, Data 140 Textbook, §14.7 Exercises, rev 251e102.*
