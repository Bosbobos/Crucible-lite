# Остановка, память и условное ожидание

[Задача для начала · P-036 · A random number of coins](study-problem:P-036)

<!-- include: bh-conditional-expectation/theory#9-1-first-step-analysis-for-waiting-times -->

<!-- include: bh-conditional-expectation/theory#9-2-conditional-expectation-given-a-random-variable -->

[Открыть полную теорию](study-material:PR-C04/theory)

## Самопроверка

> [!quiz] Условная плотность
> On $0\le x\le1$ and $0\le y\le2$, the joint density is $f_{XY}(x,y)=x^2/4+y^2/4+xy/6$, and it is zero outside this rectangle. Find the conditional density of $X$ given $Y=y$.
>
> > [!solution]- Ответ
> > Integrating in $x$ gives $f_Y(y)=(3y^2+y+1)/12$ on $[0,2]$. Dividing gives $(3x^2+3y^2+2xy)/(3y^2+y+1)$ on $[0,1]$ and zero outside.

*Источник задания и разбора.* [ProbabilityCourse.com](https://www.probabilitycourse.com/chapter5/5_2_3_conditioning_independence.php), §5.2.3, Example 5.21, first question.

> [!quiz] Условное среднее
> On $0\le x\le1$ and $0\le y\le2$, the joint density is $f_{XY}(x,y)=x^2/4+y^2/4+xy/6$, and it is zero outside this rectangle. Find $E[X\mid Y=1]$.
>
> > [!solution]- Ответ
> > At $y=1$, the conditional density on $[0,1]$ is $(3x^2+2x+3)/5$. Integrating $x$ against it gives $7/12$.

*Источник задания и разбора.* [ProbabilityCourse.com](https://www.probabilitycourse.com/chapter5/5_2_3_conditioning_independence.php), §5.2.3, example after 5.21, first conditional moment.

> [!quiz] Условная дисперсия
> On $0\le x\le1$ and $0\le y\le2$, the joint density is $f_{XY}(x,y)=x^2/4+y^2/4+xy/6$, and it is zero outside this rectangle. Find $\operatorname{Var}(X\mid Y=1)$.
>
> > [!solution]- Ответ
> > The conditional density is $(3x^2+2x+3)/5$ on $[0,1]$. Its first and second moments are $7/12$ and $21/50$. Subtracting $(7/12)^2$ from $21/50$ gives $287/3600$.

*Источник задания и разбора.* [ProbabilityCourse.com](https://www.probabilitycourse.com/chapter5/5_2_3_conditioning_independence.php), §5.2.3, example after 5.21, variance.
