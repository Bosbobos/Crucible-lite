# Счёт, условие и независимость

[Задача для начала · P-070 · A five-card poker hand](study-problem:P-070)

<!-- include: bh-probability-counting/takeaways -->

<!-- include: bh-conditional-probability/takeaways -->

<!-- include: probability-conditional-independence/takeaways -->

[Открыть полную теорию](study-material:PR-C01/theory)

## Самопроверка

> [!quiz] Суммы 11 и 12
> If we roll two fair dice, which is more likely: a sum of 11 or a sum of 12?
>
> > [!solution]- Solution
> > Label the dice $A$ and $B$. There are 36 equally likely ordered pairs. Of these, $(5,6)$ and $(6,5)$ are favorable to a sum of 11, while only $(6,6)$ is favorable to a sum of 12. The probabilities are $1/18$ and $1/36$, respectively.
> >
> > Treating $(5,6)$ and $(6,5)$ as the same outcome is the mistake. Label the objects instead of treating them as indistinguishable.

*Источник задания и разбора.* [bh-probability-counting](study-material:bh-probability-counting/theory#1-3-naive-definition-of-probability)

> [!quiz] Совпадения дней рождения
> There are $k$ people in a room. Assume each person’s birthday is equally likely to be any of the 365 days of the year, excluding February 29, and that people’s birthdays are independent. What is the probability that two or more people have the same birthday?
>
> > [!solution]- Solution
> > There are $365^k$ ways to assign birthdays. All are equally likely. Instead of directly counting assignments with a match, count the complement: assignments with no two birthdays the same.
> >
> > For $k\le365$, the number of such assignments is $365\cdot364\cdots(365-k+1)$. Thus
> > $$
> > P(\text{at least 1 birthday match})=1-\frac{365\cdot364\cdots(365-k+1)}{365^k}.
> > $$
> > The first value of $k$ for which this probability exceeds $0.5$ is $k=23$. For $k=366$, a match is guaranteed.

*Источник задания и разбора.* [bh-probability-counting](study-material:bh-probability-counting/theory#1-4-birthday-problem)

> [!quiz] Зонт и дождь
> The probabilities of rain, carrying an umbrella, and carrying an umbrella given rain are $0.30$, $0.40$, and $0.80$. What is the probability of rain given an umbrella?
>
> > [!solution]- Ответ
> > Bayes’ rule gives $0.80(0.30)/0.40=0.60$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 19, §1(b), PDF с. 1. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/7eaa74096b597221f259cf5ddbb3c13b_MIT6_042JF10_rec19_sol.pdf)
