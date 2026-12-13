# Chapter 20: Approaches to Estimation

## Approaches to Estimation

In Data 8 we defined a *parameter* to be a number associated with a population or with a distribution in a model. In all of the inference we have done so far, we have assumed that a parameter is a fixed number, possibly unknown. We have developed methods of estimation that attempt to capture an unknown fixed parameter in a confidence interval based on the data in random draws from the population.

We will start this chapter by developing a general method that allows us to come up with good estimates of fixed parameters. Essentially, it looks among all the possible values of the parameter and picks the one that maximizes the chance of getting the observed sample.

But there is another way of thinking about unknown parameters. Instead of imagining them as fixed, we can think of them as random; the randomness is due to our own degree of uncertainty about the parameters. For example, if we think that the chance that a kind of email message is a phishing attempt is somewhere around 70%, then we can imagine the chance itself to be random, picked from a distribution that puts much of its mass around 70%.

Once we have gathered data about various kinds of email messages and whether or not they are phishing attempts, we can update our belief based on the data. We can represent this updated opinion as a distribution calculated by Bayes' Rule after the data have been collected.

In this chapter we will set out the basic terminology and method of this way of updating our opinion about a parameter. We will then make connections between the results of the two approaches.

*Source: Adhikari & Pitman, Data 140 Textbook, Approaches to Estimation, rev 251e102.*

## 20.1 Maximum Likelihood

Suppose you have an i.i.d. sample $X_1, X_2, \ldots, X_n$ where the distribution of each $X_i$ depends on a parameter $\theta$.

Assume that $\theta$ is fixed but unknown. The method of *maximum likelihood* estimates $\theta$ by answering the following question:

**Among all the possible values of the parameter $\theta$, which one maximizes the likelihood of getting our sample?**

That maximizing value of the parameter is called the *maximum likelihood estimate* or MLE for short. In this section we will develop a method for finding MLEs.

Let's look at an example to illustrate the main idea. Suppose you toss a coin that lands heads with a fixed but unknown probability $p$, and you observe the sequence HHHTHT.

Now suppose I propose two estimates of $p$: one estimate is $0.6$, and one estimate is $0.2$. Which would you say is better, and why?

Between these two, you would pick $0.6$ as better, because a coin that lands heads with chance $0.6$ *is more likely to generate the observed data* than a coin that lands heads with chance 0.2.

Your choice is based on the likelihood of the data under each of the two proposed values of $p$: the one that makes the data more likely wins.

Of course, $p$ could be any number between in the interval $(0, 1)$. To find the best among all of these, using the criterion we have just developed, we have to find the value of $p$ that maximizes the function

$$
p ~ \to ~ p \cdot p \cdot p \cdot (1-p) \cdot p \cdot (1-p) ~ = ~ p^4(1-p)^2
$$

Here is a graph of this function of $p$. Clearly, $0.6$ is a better choice of estimate of $p$ than $0.2$. But there's one that's even better.

![Likelihood of the Data HHHTHT](/source-figures/d140-ch20-s01-fig1.png)

You can see that the value of $p$ that maximizes the likelihood looks suspiciously like $2/3$, the observed proportion of heads in our data HHHTHT. Let's see why that is true.

[🎥 Maximum Likelihood Discrete Case](https://www.youtube.com/watch?v=AN6y89dfNCM)

### Maximum Likelihood Estimate of $p$ Based on a Bernoulli $(p)$ Sample

Let $X_1, X_2, \ldots, X_n$ be an i.i.d. Bernoulli $(p)$ sample. Our goal is to find the MLE of $p$.

The random variables are discrete, so the likelihood function is defined as the joint probability mass function evaluated at the sample, as a function of $p$.

In our example,

$$
Lik(p) ~ = ~ p \cdot p \cdot p \cdot (1-p) \cdot p \cdot (1-p) ~ = ~ p^4(1-p)^2
$$

The likelihood depends on the number of 1's, just as in the binomial probability formula. The combinatorial term is missing because we are observing each element of the sequence.

You'll soon see the reason for using the strange notation $Lik$. Please just accept it for now.

Notice that the likelihood function depends on the data. Therefore, the value of the function is a random variable. For a general i.i.d. Bernoulli $(p)$ sample, the likelihood function is calculated as follows.

**Likelihood function: Discrete Case**

Let $X = X_1 + X_2 + \ldots + X_n$ be the number of 1's in the sample. The likelihood function is

$$
Lik(p) = p^X (1-p)^{n-X}
$$

For each $p$, the value of $Lik(p)$ is the likelihood of the data if $p$ is the probability of heads.

Our goal is to find the value $\hat{p}$ that maximizes this likelihood over all the possible values of $p$, that is, over the interval $(0, 1)$.

One way to do this is by calculus. To make the calculus simpler, we recall a crucial observation we have made before:

Taking the $\log$ turns the product into a sum, which simplifies calculation. Also, $\log$ is an increasing function. Hence **the value of $p$ that maximizes the likelihood function is the same as the value of $p$ that maximizes the log of the likelihood function.**

**Log-likelihood function**

Let $L$ be the log of the likelihood function, also known as the *log likelihood function*. You can see the letter l appearing repeatedly in the terminology. Since we'll be doing most of our work with the log likelihood function, we are calling it $L$ and using $Lik$ for the likelihood function.

$$
L(p) = X\log(p) + (n-X)\log(1-p)
$$

The function $L$ is easier to work with than $Lik$. We just have to carry out the calculus.

**Differentiate the log-likelihood function with respect to $p$:**

$$
\frac{d}{dp} L(p) = \frac{X}{p} - \frac{n-X}{1-p}
$$

The *maximum likelihood estimate* (MLE) of $p$ is the value $\hat{p}$ that maximizes the log-likelihood $L$. Statisticians have long used the "hat" symbol to denote estimates.

**Set the derivative equal to 0 and solve for the MLE**

$$
\frac{X}{\hat{p}} - \frac{n-X}{1-\hat{p}} = 0
$$

Hence

$$
(1-\hat{p})X = (n-X)\hat{p} ~~~~~ \text{so} ~~~~~ X = n\hat{p}
$$

Therefore the MLE of $p$ is

$$

\hat{p} = \frac{X}{n} = \frac{1}{n}\sum_{i=1}^n X_i
$$

That is, the MLE of $p$ is the sample proportion of 1's. To compute this estimate, all you need is the number of 1's in the sample. You don't need to see the entire sample as a sequence of 0's and 1's.

Because the MLE $\hat{p}$ is the sample proportion, it is unbiased, has SD $\sqrt{p(1-p)/n}$, and is asymptotically normal. When $n$ is large you can estimate the SD based on the sample and therefore construct confidence intervals for $p$.

To be very careful, we should check that this calculation yields a maximum and not a minimum, but given the answer you will surely accept that it's a max. You are welcome to take the second derivative of $L$ and check that we do indeed have a maximum.

[🎥 Maximum Likelihood Density Case](https://www.youtube.com/watch?v=KPVK4t58zPY)

### MLE of $\mu$ Based on a Normal $(\mu, \sigma^2)$ Sample

Let $X_1, X_2, \ldots, X_n$ be an i.i.d. normal $(\mu, \sigma^2)$ sample. The sample mean is a pretty good estimate of $\mu$, as you know. In this example we will show that it is the maximum likelihood estimate of $\mu$.

What if you want to estimate $\sigma$ as well? We will tackle that problem at the end of this section. For now, let's just estimate $\mu$.

**Likelihood Function: Density Case**

In the density case, the likelihood function is defined as the joint density of the sample evaluated at the observed values, considered as a function of the parameter. That's a bit of a mouthful but it becomes clear once you see the calculation. The joint density in this example is the product of $n$ normal $(\mu, \sigma^2)$ density functions, and hence the likelihood function is

$$
Lik(\mu) ~ = ~ \prod_{i=1}^n \frac{1}{\sqrt{2\pi}\sigma} \exp \big( -\frac{1}{2} \big( \frac{X_i - \mu}{\sigma} \big)^2 \big)
$$

The quantity $Lik(\mu)$ is called the likelihood of the data $X_1, X_2, \ldots, X_n$ when the mean of the underlying normal distribution is $\mu$. For every fixed $\mu$, $Lik(\mu)$ is a function of the sample and hence is a random variable.

The goal is to find the value of $\mu$ that maximizes this likelihood function over all the possible values that $\mu$ could be. We don't yet know if such a maximizing value exists, but let's try to find it anyway.

To do this we will simplify the likelihood function as much as possible.

$$
Lik(\mu) ~ = ~ \big( \frac{1}{\sqrt{2\pi}\sigma} \big)^n
\exp \big( -\frac{1}{2\sigma^2}\sum_{i=1}^n (X_i - \mu)^2 \big)
~ = ~ C \exp \big( -\frac{1}{2\sigma^2}\sum_{i=1}^n (X_i - \mu)^2 \big)
$$

where $C$ doesn't depend on $\mu$ and thus won't affect the maximization.

Even in this simplified form, the likelihood function looks difficult to maximize. But as it is a product, we can simplify our calculations still further by taking its log as we did in the binomial example.

The log-likelihood function is

$$
L(\mu) ~ = ~ \log(C) - \frac{1}{2\sigma^2}\sum_{i=1}^n (X_i - \mu)^2
$$

Because $\log(C)$ doesn't affect the maximization, and nor does $\sigma$, we have defined a function to calculate $L - \log(C)$ for the sample 52.8, 51.1, 54.2, and 52.5 drawn from the normal $(\mu, 1)$ distribution. Remember that we began this section by comparing 32 and 52 as estimates of $\mu$, based on this sample.

```py-cell
{"n": 1, "code": "# Composed for Crucible, not from the source: setup and portable Python.\nimport numpy as np\n\nsample = np.array([52.8, 51.1, 54.2, 52.5])\n\ndef shifted_log_lik(mu):\n    return -0.5*np.sum((sample - mu)**2)", "output": "", "figure": null, "page": "d140-ch20-approaches-to-estimation/20.1"}
```

Here is a graph of the function for $\mu$ in the interval $(30, 70)$.

![Log-likelihood of the normal mean up to an additive constant](/source-figures/d140-ch20-s01-fig2.png)

The maximizing value of $\mu$ is somewhere around $52.5$. To find exactly where it is, we have to complete the maximization.

Find the derivative of $L$ with respect to $\mu$. Use the Chain Rule and be careful about negative signs.

$$
\frac{d}{d\mu} L(\mu) ~ = ~ \frac{2}{2\sigma^2} \sum_{i=1}^n (X_i - \mu)
$$

Now set this equal to $0$ and solve. Let $\hat{\mu}$ be the MLE of $\mu$. Then $\hat{\mu}$ satisfies the following equation.

$$
\sum_{i=1}^n (X_i - \hat{\mu}) ~ = ~ 0 ~~~~~~ \Longleftrightarrow ~~~~~~ \sum_{i=1}^n X_i ~ = ~ n\hat{\mu} ~~~~~~ \Longleftrightarrow ~~~~~~ \hat{\mu} ~ = ~ \frac{1}{n} \sum_{i=1}^n X_i ~ = ~ \bar{X}
$$

Once again we should check that this is a max and not a min, but at this point you will surely be convinced that it is a max.

We have shown that the MLE of $\mu$ is the sample mean $\bar{X}$, regardless of the population SD $\sigma$. In the case of the sample we used for the plot above, $\bar{X} = 52.65$.

```py-cell
{"n": 2, "code": "np.mean(sample)", "output": "52.650000000000006", "figure": null, "page": "d140-ch20-approaches-to-estimation/20.1"}
```

You know that the distribution of $\bar{X}$ is normal with mean $\mu$ and variance $\sigma^2/n$. If you don't know $\sigma$, then if the sample is large you can estimate $\sigma$ by the SD of the sample and hence construct confidence intervals for $\mu$.

### Steps for Finding the MLE
Let's capture our sequence of steps in an algorithm to find the MLE of a parameter given an i.i.d. sample. See the **Computational Notes** at the end of this section for other ways of finding the MLE.

- Write the likelihood of the sample. The goal is to find the value of the parameter that maximizes this likelihood.
- To make the maximization easier, take the log of the likelihood function.
- To maximize the log likelihood with respect to the parameter, take its derivative with respect to the parameter.
- Set the derivative equal to 0 and solve; the solution is the MLE.

### Properties of the MLE
In the two examples above, the MLE is unbiased and either exactly normal or asymptotically normal. In general, MLEs need not be unbiased, as you will see in an example below. However, under some regularity conditions on the underlying probability distribution or mass function, when the sample is large the MLE is:

- *consistent*, that is, likely to be close to the parameter
- roughly normal and almost unbiased

Establishing this is outside the scope of this class, but in exercises you will observe these properties through simulation.

Though there is beautiful theory about the asymptotic variance of the MLE, in practice it can be hard to estimate the variance analytically. This can make it hard to find formulas for confidence intervals. However, you can use the bootstrap to estimate the variance: each bootstrapped sample yields a value of the MLE, and you can construct confidence intervals based on the empirical distribution of the bootstrapped MLEs.

### MLEs of $\mu$ and $\sigma$ Based on a Normal $(\mu, \sigma^2)$ Sample


Let $X_1, X_2, \ldots, X_n$ be an i.i.d. normal $(\mu, \sigma^2)$ sample. We will now find the MLEs of both $\mu$ and $\sigma$.

**Likelihood Function**

We have to think of this as a function of both $\mu$ and $\sigma$:

$$
Lik(\mu, \sigma) ~ = ~ \prod_{i=1}^n \frac{1}{\sqrt{2\pi}\sigma} \exp \big( -\frac{1}{2} \big( \frac{X_i - \mu}{\sigma} \big)^2 \big) ~ = ~
C \cdot \frac{1}{\sigma^n} \prod_{i=1}^n \exp \big( -\frac{1}{2\sigma^2} (X_i - \mu)^2 \big)
$$

where $C = 1/(\sqrt{2\pi})^n$ does not affect the maximization.

**Log-Likelihood Function**

$$
L(\mu, \sigma) ~ = ~ \log(C) - n\log(\sigma) - \frac{1}{2\sigma^2}\sum_{i=1}^n (X_i - \mu)^2
$$

**Maximizing the Log Likelihood Function**

We will maximize $L$ in two stages:

- First fix $\sigma$ and maximize with respect to $\mu$.
- Then plug in the maximizing value of $\mu$ and maximize the resulting function with respect to $\sigma$.

We have already completed the first stage in the first example of this section. For each fixed $\sigma$, the maximizing value of $\mu$ is $\hat{\mu} = \bar{X}$.

So now our job is to find the value $\hat{\sigma}$ that maximizes the new function

$$
L^*(\sigma) ~ = ~ -n\log(\sigma) - \frac{1}{2\sigma^2}\sum_{i=1}^n (X_i - \bar{X})^2 ~ = ~ -n\log(\sigma) - \frac{1}{2\sigma^2} V
$$

where $V = \sum_{i=1}^n (X_i - \bar{X})^2$ doesn't depend on $\sigma$. Differentiate with respect to $\sigma$; keep track of minus signs and factors of 2.

$$
\frac{d}{d\sigma} L^*(\sigma) ~ = ~ -\frac{n}{\sigma} + \frac{1}{\sigma^3}V
$$

Set this equal to 0 and solve for the maximizing value $\hat{\sigma}$.

$$
-\frac{n}{\hat{\sigma}} + \frac{1}{\hat{\sigma}^3}V ~ = ~ 0
\ \ \ \ \ \ \  \Longleftrightarrow ~~~~~~~ \hat{\sigma}^2 ~ = ~ \frac{V}{n} ~ = ~
\frac{1}{n} \sum_{i=1}^n (X_i - \bar{X})^2
$$

Again you should check that this yields a maximum and not a minimum, but again given the answer you will surely accept that it's a max.

You have shown in exercises that $\hat{\sigma}^2$ is *not* an unbiased estimate of $\sigma^2$. You have also shown that it is close to unbiased when $n$ is large.

To summarize our result, if $X_1, X_2, \ldots , X_n$ is an i.i.d. normal $(\mu, \sigma^2)$ sample, then the MLEs of $\mu$ and $\sigma$ are given by:
- $\hat{\mu} = \bar{X}$
- $\hat{\sigma} = \sqrt{\hat{\sigma}^2}$ where $\hat{\sigma}^2 = \frac{1}{n} \sum_{i=1}^n (X_i - \bar{X})^2$

It is a remarkable fact about i.i.d. normal samples that $\hat{\mu}$ and $\hat{\sigma}^2$ are independent of each other even though they are statistics calculated from the same sample. Later in this course you will see why.

**Computational Notes**

- The goal is to find the value of the parameter that maximizes the likelihood. Sometimes, you can do that without any calculus, just by observing properties of the likelihood function. See the Exercises.
- MLEs can't always be derived analytically as easily as in our examples. It's important to keep in mind that maximizing log likelihood functions can often be intractable without a numerical optimization method.
- Not all likelihood functions have unique maxima.

*Source: Adhikari & Pitman, Data 140 Textbook, §20.1 Maximum Likelihood, rev 251e102.*

## 20.2 Independence, Revisited

In the Bayesian world, unknown parameters are random variables, not constants. Bayesians describe their degree of uncertainty about an unknown quantity by specifying a probability distribution for that quantity.

For example, if we are tossing a coin that has an unknown probability of landing heads, we can think of that unknown probability as a random variable with possible values in the unit interval, instead of an unknown but fixed number.

This change of paradigm leads to an entirely different approach to inference, for which we need some technique.

### Conditioning on a Continuous Variable
Let's take a moment for a general discussion about conditioning on a continuous variable. Our observations will parallel discussions in an earlier chapter where we found conditional densities.

Suppose $X$ is a random variable and $A$ is an event that depends on $X$.

If $X$ is a *discrete* random variable, then for any possible value $x$ of $X$ the quantity $P(A \mid X = x)$ has a clear definition by the division rule:

$$
P(A \mid X = x) ~ = ~ \frac{P(A, X = x)}{P(X = x)}
$$

When $X$ has a *density*, the denominator is 0. In this case there is one main idea to keep in mind:

- $P(A \mid X \in dx)$ is essentially constant regardless of exactly where the infinitesimal interval $dx$ is placed relative to $x$. This constant value will be denoted $P(A \mid X = x)$.

So for continuous $X$, we will define

$$
P(A \mid X = x) ~ = ~ P(A \mid X \in dx) ~ \sim ~ \frac{P(A, X \in dx)}{P(X \in dx)}
$$

We are assuming that the limit of the right hand side as $dx$ goes to 0 exists and doesn't depend exactly how $dx$ is defined: around $x$, or to the left of $x$, or to the right, and so on. This will be true under regularity conditions. You can just assume it works.

We can now talk about tossing a coin that has a random probability of landing heads.

Suppose a coin lands heads with probability $X$ where $X$ has density $f_X$ on the unit interval. This means that *conditionally given X=p*, the tosses are i.i.d. Bernoulli $(p)$ random variables.

A good mental image is of picking a value of $p$ according to the density $f_X$, then repeatedly tossing a coin that lands heads with that given probability $p$. Keep in mind that $p$ is chosen once, and then the same coin is tossed repeatedly.

- Let $A_{1,1}$ be the event that the first toss lands heads. Then by our definition, $P(A_{1,1} \mid X = p) = p$. Notice that this is the *conditional* chance of $A_{1,1}$ given the observed value of the random probability. It is not the unconditional chance of heads. That requires a calculation that we will do shortly.
- Let $A_{2, 2}$ be the event that the first two tosses land heads. Then $P(A_{2,2} \mid X = p) = p^2$.
- In general, let $A_{k, n}$ be the event that $k$ out of the the first $n$ tosses land heads. Then $P(A_{k, n} \mid X = p) = \binom{n}{k}p^k(1-p)^{n-k}$.

Our familiar binomial probabilities are now conditional probabilities given the chance of heads.

We can find the unconditional probabilities as weighted averages of these conditional probabilities, as follows.

### Average Conditional Probabilities
Let $X$ have density $f_X$ and let $A$ be an event. Then

$$
P(A, X \in dx) ~ = ~ P(X \in dx)P(A \mid X = x) ~ \sim ~ f_X(x)dxP(A \mid X = x)
$$

So

$$
P(A) ~ = ~ \int_{\text{all x}} P(A, X \in dx) ~ = ~ \int_{\text{all x}} P(A \mid X = x)f_X(x)dx
$$

In more compact notation, $P(A) = E(P(A \mid X))$. This is an example of finding expectation by conditioning.

### Example: One Toss of a Random Coin

Let $X$ have any density on the unit interval $(0, 1)$. Think of the value of $X$ as the the probability that a coin lands heads. Toss the coin once. Recall that our definition of "given $X=p$" means that

$$
P(\text{coin lands heads} \mid X = p) = p
$$

Let $X$ have density $f_X$. Then

$$
P(\text{coin lands heads}) ~ = ~ \int_0^1 p \cdot f_X(p)dp ~ = ~ E(X)
$$

Thus if $X$ is uniform on $(0, 1)$, then the chance that the coin lands heads is $1/2$. If $X$ has the beta $(r, s)$ distribution then the chance that the coin lands heads is $r/(r+s)$.

### Example: Two Tosses of a Random Coin

Let $X$ be uniform on $(0, 1)$. Given $X = p$, toss a $p$-coin twice and observe the results of the tosses.

We have just observed that $P(\text{first toss is a head}) = 1/2$. The first toss behaves like the toss of a fair coin. The same calculation shows that the chance that the second toss is a head (based on no knowledge of the first toss) is also $1/2$.

Now let's figure out the chance that both the tosses land heads. We know that $P(\text{both tosses are heads} \mid X = p) = p^2$. So

$$
P(\text{both tosses are heads}) ~ = ~ \int_0^1 p^2 \cdot 1dp ~ = ~ \frac{1}{3}
$$

That's *greater than* $1/4$ which is the chance of two heads given that you are tossing a fair coin twice. **The results of the two tosses are not independent.**

Let's see what's going on here. We know that

$$
\begin{align*}
P(\text{both tosses are heads}) ~ &= ~ P(\text{first toss is a head})
P(\text{second toss is a head} \mid \text{first toss is a head}) \\
&= ~ \frac{1}{2} P(\text{second toss is a head} \mid \text{first toss is a head})
\end{align*}
$$

Therefore

$$
P(\text{second toss is a head} \mid \text{first toss is a head}) ~ = ~ \frac{2}{3} ~ > ~ \frac{1}{2}
$$

Knowing that the first toss is a head is telling us something about $X$. Our updated opinion about $X$ is no longer uniform: we now lean towards higher values of $X$, which is then reflected is the chance that the second toss is also a head. We will quantify this in the next section.

*Source: Adhikari & Pitman, Data 140 Textbook, §20.2 Independence, Revisited, rev 251e102.*

## 20.3 Prior and Posterior

You are used to thinking of coin tosses as a sequence of i.i.d. Bernoulli $(p)$ variables for some fixed $p$. In an earlier section we showed that the sample proportion of successes $\hat{p}$ is the MLE of the fixed but unknown $p$.

Instead, suppose we think of $p$ as the result of a random draw from a distribution on the unit interval. That is, we assume the probability that the coin lands heads is a random variable $X$ with some density $f_X$ on $(0, 1)$. This is called the *prior* density of $X$.

The prior density reflects our opinion about the unknown parameter before we see the data. For example, if we have no idea what the chance of heads might be, we could use the uniform (0, 1) prior for $X$. If for some reason we happen to think that the chance of heads is somewhere around 70%, we might use a beta (7, 3) prior because then the prior expectation of the chance of heads would be $E(X) = 7/(7+3) = 0.7$. Or we could use some other beta $(r, s)$ prior such that $r/(r+s)$ is around 0.7 and the shape of the prior density reflects our opinion about how the chance of heads is distributed around 70%.

Now suppose you pick a value $p$ of $X$ according to the prior density $f_X$, and repeatedly toss a coin that has chance $p$ of landing heads. Let $H$ be the number of heads.

Then, given that $X = p$, the distribution of $H$ is binomial $(n, p)$.

Note the randomization: we are picking one value $p$ of $X$, and then tossing a $p$-coin $n$ times. We are not picking the coin afresh for each toss.

[🎥 Prior and Posterior Densities](https://www.youtube.com/watch?v=EXuoy618B-k)

### Posterior Density

Suppose we observe $k$ heads. As you know, the *likelihood* of the data given a fixed value of the parameter can be written as

$$
Lik(p) ~ = ~  P(H = k \mid X = p) ~ = ~ {n \choose k} p^k (1-p)^{n-k}
$$

But the question of inference goes the other way around: given $H=k$, what is our opinion about $X$?

The answer is expressed by the *posterior density of $X$ given* $H=k$. To find it, use Bayes' Rule:

$$
f_{X \vert H=k} (p)dp ~ \sim ~ \frac{P(X \in dp, H = k)}{P(H=k)}
~ \sim ~ \frac{f_X(p)dp \cdot P(H = k \mid X = p)}{P(H = k)}
$$

The denominator does not involve $p$. It is part of the constant that makes the posterior density integrate to 1. The posterior density is therefore *proportional* to the numerator:

$$
f_{X \vert H=k} (p) ~ \propto ~ f_X(p) \cdot P(H = k \mid X = p)
$$

As we saw in the discrete case earlier in the course, **the posterior is proportional to the prior times the likelihood**.

Sometimes, this observation is all that we need in order to identify the posterior distribution of $X$. Here is an example.

### Posterior Distribution Based on Uniform $(0, 1)$ Prior
Suppose we know nothing about the coin and therefore give $X$ the uniform $(0, 1)$ prior. Then given $H = k$, the posterior density of $X$ is given by

$$
f_{X \vert H=k} (p) ~ \propto ~ 1 \cdot p^k(1-p)^{n-k}
$$

The factor of ${n \choose k}$ doesn't involve $p$ and has been swept into the constant of proportionality.

Keep in mind that the possible values of $X$ are in the unit interval. Can you recognize what the posterior density of $X$ must be?

That's right: it's the beta $(k+1, n-k+1)$ density. The functional form is determined by $p^k(1-p)^{n-k}$, where $n$ and $k$ are known from the data and $p$ is the value of the variable.

Let's see what we can say about this beta density.

First note that the prior density, which is uniform on $(0, 1)$, is the beta $(1, 1)$ density. The posterior density is another beta, whose first parameter is obtained by adding the number of heads to the first parameter of the prior beta density. The second parameter is obtained by adding the number of tails to the second parameter of the prior beta density.

Next, given the data, what do we expect $X$ to be? That's $E(X \mid H = k)$, that is, the expectation of the beta $(k+1, n-k+1)$ posterior density of $X$ given the data $H=k$. By beta density facts, we get

$$
E(X \mid H=k) ~ = ~ \frac{k+1}{n+2}
$$

which for large $n$ is pretty close to the observed proportion $k/n$ but is not exactly the same.

### MAP Estimation: The Posterior Mode
The posterior distribution of $X$ reflects our new opinion about $X$ given the data. If we insist that our estimate of the chance of heads has to be a number rather than a distribution, we could go with the posterior mean that we found above. Or we could use the answer to a different question:

Given the data, what is $X$ most likely to be? More precisely, what is the mode of the posterior distribution of $X$ given the data $H=k$?

That's the mode of the beta $(k+1, n-k+1)$ density. This is called the *maximum a posteriori* (MAP) estimate of the chance of heads.

The mode of the beta $(r, s)$ density is straightforward to find by calculus. As you will show in an exercise, when $r$ and $s$ are both greater than $1$ the mode is $(r-1)/(r+s-2)$.

So if $1 \le k \le n-1$ (that is, apart from the extreme cases $k = 0$ and $k = n$), the mode of the posterior distribution of $X$ given $H=k$ is

$$
\frac{(k+1) - 1}{(n+2) - 2} ~ = ~ \frac{k}{n}
$$

which is the observed proportion of heads.

In the case $k = 0$, the posterior mode is 0, which is also the observed proportion of heads. In the case $k = n$, the posterior mode is 1, which again is the observed proportion of heads.

### MLE and MAP
We have just shown that if the chance of heads is chosen uniformly over the interval of possible values (0, 1), then the MAP estimate is the same as the MLE that we obtained assuming a fixed probability of heads.

Let's see why this makes sense. When the prior is uniform, the posterior density is given by

$$
f_{X \vert H=k} (p) ~ \propto ~ 1 \cdot p^k(1-p)^{n-k}
$$

The right hand side is just the likelihood of $k$ heads in $n$ tosses of a $p$-coin. Finding the mode of the posterior distribution is therefore equivalent to finding the $p$ that maximizes the likelihood. That's exactly what we did when we found the MLE of the chance of heads.

This equivalence relies on the fact that the uniform prior density is a constant. If we had used some other prior density on (0, 1), then the posterior mode might have been different from the proportion of heads. In the next chapter we will find the posterior density of $X$ starting with any beta prior.

### The Posterior as a Prior for the Future

Suppose we make two tosses of a coin that lands heads with chance $X$ where $X$ is uniform on $(0, 1)$.

We have seen that the chance that the first toss lands heads is $1/2$.

Now suppose the first toss *did* land heads. Given this information, what can we say about the coin?

Our data are $k=1$ head in $n=1$ tosses, so by our earlier calculation, our updated opinion about the chance of heads $X$ is described by the posterior density which is beta $(1+1, 0+1)$, that is, beta $(2, 1)$. Its formula is $2p$ for $p$ in the interval $(0, 1)$.

Notice that it puts more mass on the higher values of $p$, compared to the original uniform prior. Given that the first toss landed heads, our opinion has shifted away from uniform to a higher values of the chance of heads.

![Posterior density of X given that the first toss is a head](/source-figures/d140-ch20-s03-fig1.png)

This density can now serve as our *prior density for the probability of heads on the second toss*, given that the first toss landed heads.

We can find $P(\text{second toss is a head} \mid \text{first toss is a head})$ using this posterior density.

$$
\begin{align*}
P(\text{second toss is a head} \mid \text{first toss is a head})
~ &= ~ \int_0^1 p \cdot 2p \cdot dp \\
&= ~ \frac{2}{3}
\end{align*}
$$

This is the same answer that we got for this conditional probability in the previous section.

*Source: Adhikari & Pitman, Data 140 Textbook, §20.3 Prior and Posterior, rev 251e102.*

## 20.4 Exercises

> [!quiz] Exercise 1
> Let $X_1, X_2, \ldots, X_n$ be i.i.d. Poisson $(\mu)$ random variables. Find the maximum likelihood estimate of $\mu$.

> [!quiz] Exercise 2
> Let $X_1, X_2, \ldots, X_n$ be i.i.d. uniform on $(0, \theta)$.
>
> (a) Find the MLE of $\theta$. [Don't leap into a calculation. Sketch a graph of the function you are trying to maximize, and be careful about its domain. You could start with a specific example, such as $n=3$ and observations 1.4, 17.8, and 12.3.]
>
> (b) Is the MLE unbiased? If not, use the MLE to construct an unbiased estimate of $\theta$.

> [!quiz] Exercise 3
> *Capture-recapture* methods are sometimes used to estimate population sizes. A standard image is that a pond contains $N$ fish for some fixed but unknown $N$, and that $G$ of the $N$ fish have been captured, tagged, and returned alive to the pond.
>
> In the recapture phase, assume that a simple random sample of $n$ fish is drawn from the $N$ fish in the pond (you might have to use some imagination to believe this assumption). We can observe $X$, the random number of tagged fish in the sample.
>
> The goal is to use the observation to estimate $N$.
>
> (a) For large $n$, the sample proportion $X/n$ is likely to be close to a constant. Identify the constant and hence construct an estimate of $N$ based on $X$. Later in this exercise you will see how your estimate is related to the MLE of $N$.
>
> (b) For $N \ge n$, find the likelihood $lik(N)$. You can assume $n > G$.
>
> (c) Find the likelihood ratio $R(N) = \frac{lik(N)}{lik(N-1)}$ for $N > n$. Simplify the answer as much as you can.
>
> (d) Find the maximum likelihood estimate of $N$ by comparing the likelihood ratios and 1. How does the MLE compare with your estimate in (a)?

> [!quiz] Exercise 4
> A coin that has a uniform $(0, 1)$ probability of landing heads is tossed three times. That is, if $X$ has the uniform distribution on $(0, 1)$, then conditionally given $X=p$, the data are three i.i.d. Bernoulli $(p)$ random variables.
>
> (a) Prove or find the correct chance: The chance that the first toss lands heads is $1/2$.
>
> (b) Prove or find the correct chance: The chance that the second toss lands heads is $1/2$.
>
> (c) Prove or find the correct chance: The chance that all three tosses land heads is $(1/2)^3$.
>
> (d) Prove or disprove: The three tosses are independent of each other.

> [!quiz] Exercise 5
> A coin lands heads with probability $X$ where the prior density of $X$ is uniform on the interval $(0, 1)$. The coin is tossed 100 times. Formally, for each $p \in (0, 1)$, conditionally given $X=p$ the tosses are 100 i.i.d. Bernoulli $(p)$ random variables.
>
> Suppose there are 81 heads and 19 tails.
>
> (a) Given these data, what is the mode of the posterior distribution of $X$?
>
> (b) Given these data, what is the MAP estimate of the probability of heads?
>
> (c) Given these data, what is the mean of the posterior distribution of $X$?
>
> (d) Given these data, what is the chance that the 101st toss of this coin lands heads?

> [!quiz] Exercise 6
> Let $X$ have an exponential distribution. In this exercise you will compare two scenarios: one where the rate of the exponential is a constant, and one where the rate is a random variable.
>
> (a) If $X$ has the exponential $(0.5)$ distribution, find the numerical value of $P(X > 4)$.
>
> (b) Now suppose $X$ has the exponential $(Y)$ distribution where $Y$ is a random variable with the gamma $(0.5, 1)$ distribution. That is, for each $y > 0$, let the conditional distribution of $X$ given $Y = y$ be exponential $(y)$. For each statement (i) and (ii), say whether is true or false. If it is true, prove it. If it is false, find the correct numerical value of the quantity involved.
>
> (i) $E(Y) = 0.5$.
>
> (ii) $P(X > 4)$ is equal to the answer in (a).

*Source: Adhikari & Pitman, Data 140 Textbook, §20.4 Exercises, rev 251e102.*
