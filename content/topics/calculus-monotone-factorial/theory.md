# Using the Monotone Convergence Theorem

## Using the Monotone Convergence Theorem

*Source: OpenStax, Calculus Volume 2, Section 5.1 Sequences, §5.1, Example 5.6, first sequence. [Original page](https://openstax.org/books/calculus-volume-2/pages/5-1-sequences).*

> [!quiz] Worked example
> Use the Monotone Convergence Theorem to show the sequence converges and find its limit.
>
> $$
> \left\{\frac{4^n}{n!}\right\}
> $$
>
> > [!solution]- Solution
> > Writing out the first few terms, we see that
> >
> > $$
> > \left\{\frac{4^n}{n!}\right\}=\left\{4,8,\frac{32}{3},\frac{32}{3},\frac{128}{15},\ldots\right\}.
> > $$
> >
> > At first, the terms increase. However, after the third term, the terms decrease. In fact, the terms decrease for all $n\ge3$. We can show this as follows.
> >
> > $$
> > \begin{aligned}
> > a_{n+1}&=\frac{4^{n+1}}{(n+1)!}=\frac4{n+1}\cdot\frac{4^n}{n!}\\
> > &=\frac4{n+1}\cdot a_n\le a_n\quad\text{if }n\ge3.
> > \end{aligned}
> > $$
> >
> > Therefore, the sequence is decreasing for all $n\ge3$. Further, the sequence is bounded below by $0$ because $4^n/n!\ge0$ for all positive integers $n$. Therefore, by the Monotone Convergence Theorem, the sequence converges.
> >
> > To find the limit, we use the fact that the sequence converges and let $L=\lim_{n\to\infty}a_n$. Now note this important observation. Consider $\lim_{n\to\infty}a_{n+1}$. Since $\{a_{n+1}\}=\{a_2,a_3,a_4,\ldots\}$, the only difference between the sequences $\{a_{n+1}\}$ and $\{a_n\}$ is that $\{a_{n+1}\}$ omits the first term. Since a finite number of terms does not affect the convergence of a sequence, $\lim_{n\to\infty}a_{n+1}=\lim_{n\to\infty}a_n=L$. Combining this fact with the equation $a_{n+1}=\frac4{n+1}a_n$ and taking the limit of both sides of the equation
> >
> > $$
> > \lim_{n\to\infty}a_{n+1}=\lim_{n\to\infty}\frac4{n+1}a_n,
> > $$
> >
> > we can conclude that $L=0\cdot L=0$.
