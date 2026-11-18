# Bit errors in a data packet

## Bit errors in a data packet

*Source: Pishro-Nik, online probability textbook at ProbabilityCourse.com, §7.1.2, second worked Example. [Original page](https://www.probabilitycourse.com/chapter7/7_1_2_central_limit_theorem.php).*

> [!quiz] Worked example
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
