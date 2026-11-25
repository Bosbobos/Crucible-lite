# Предельные оценки и вероятностные рекурсии

[Задача для начала · P-194 · Вероятностная рекурсия и начальные значения](study-problem:P-194)

<!-- include: bh-limit-theorems/theory#10-2-law-of-large-numbers -->

<!-- include: probability-first-step-recurrences/theory -->

[Открыть полную теорию](study-material:PR-C05/theory)

## Самопроверка

> [!quiz] Три оценки гауссова хвоста
> Let $Z\sim N(0,1)$. Compare the bounds on $P(|Z|>3)$ from Markov, Chebyshev, and Chernoff. The exact probability is $2\Phi(-3)$.
>
> > [!solution]- Solution
> > Markov gives $P(|Z|>3)\le\sqrt{2/\pi}/3\approx0.27$.
> >
> > Chebyshev gives $P(|Z|>3)\le1/9\approx0.11$.
> >
> > By symmetry and the Normal MGF, Chernoff gives $P(|Z|>3)\le2e^{-3t+t^2/2}$. This is minimized at $t=3$, giving $2e^{-9/2}\approx0.022$.

*Источник задания и разбора.* [bh-limit-theorems](study-material:bh-limit-theorems/theory#10-1-markov-chebyshev-and-chernoff)

> [!quiz] Число ошибочно принятых битов
> In a communication system each data packet consists of $1000$ bits. Due to the noise, each bit may be received in error with probability $0.1$. It is assumed bit errors occur independently. Find the probability that there are more than $120$ errors in a certain data packet.
>
> > [!solution]- Solution
> > Let us define $X_i$ as the indicator random variable for the $i$th bit in the packet. That is, $X_i=1$ if the $i$th bit is received in error, and $X_i=0$ otherwise. Then the $X_i$’s are i.i.d. and $X_i\sim\operatorname{Bernoulli}(p=0.1)$. If $Y$ is the total number of bit errors in the packet, we have
> >
> > $$
> > Y=X_1+X_2+\cdots+X_n.
> > $$
> >
> > Since $X_i\sim\operatorname{Bernoulli}(p=0.1)$, we have
> >
> > $$
> > EX_i=\mu=p=0.1,\qquad \operatorname{Var}(X_i)=\sigma^2=p(1-p)=0.09
> > $$
> >
> > Using the CLT, we have
> >
> > $$
> > \begin{aligned}
> > P(Y>120)&=P\left(\frac{Y-n\mu}{\sqrt n\sigma}>\frac{120-n\mu}{\sqrt n\sigma}\right)\\
> > &=P\left(\frac{Y-n\mu}{\sqrt n\sigma}>\frac{120-100}{\sqrt{90}}\right)\\
> > &\approx1-\Phi\left(\frac{20}{\sqrt{90}}\right)\\
> > &=0.0175
> > \end{aligned}
> > $$

*Источник задания и разбора.* [probability-clt-bit-errors](study-material:probability-clt-bit-errors/theory#bit-errors-in-a-data-packet)

> [!quiz] Граница Маркова
> The probabilities of forgetting a left sock, right sock, left shoe and right shoe are $0.2,0.1,0.1,0.3$. Using Markov’s inequality, upper-bound the probability of forgetting at least three items.
>
> > [!solution]- Ответ
> > The expected number of forgotten items is $0.7$. Hence $P(X\ge3)\le7/30$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 23, §1(c), PDF с. 2. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/efd3cf14ce1c002c63605f65f0fc54a3_MIT6_042JF10_rec23_sol.pdf)
