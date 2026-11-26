# Пределы, масштабы и Тейлор

[Задача для начала · P-191 · Оценка ошибки приближения синуса](study-problem:P-191)

<!-- include: calculus-exponential/takeaways -->

<!-- include: calculus-taylor/takeaways -->

<!-- include: calculus-sequences/takeaways -->

[Открыть полную теорию](study-material:CA-C01/theory)

## Самопроверка

> [!quiz] Последовательность со степенью и факториалом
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

*Источник задания и разбора.* [calculus-monotone-factorial](study-material:calculus-monotone-factorial/theory#using-the-monotone-convergence-theorem)

> [!quiz] Квадрат эквивалентных последовательностей
> If $f(n)/g(n)\to1$ for positive sequences, prove that $f(n)^2/g(n)^2\to1$.
>
> > [!solution]- Ответ
> > The new ratio is the product of two copies of $f(n)/g(n)$, so its limit is $1\cdot1=1$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 13, §2, problem 2, PDF с. 2. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/d3a401bca011ac96cfc8d0f689b5522f_MIT6_042JF10_rec13_sol.pdf)

> [!quiz] Эквивалентность и степень
> Give an example of $f\sim g$ for which $2^f\not\sim2^g$.
>
> > [!solution]- Ответ
> > Take $f(n)=n+1$, $g(n)=n$. Their ratio tends to $1$, but $2^{f(n)}/2^{g(n)}=2$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 13, §2, problem 3, PDF с. 2. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/d3a401bca011ac96cfc8d0f689b5522f_MIT6_042JF10_rec13_sol.pdf)
