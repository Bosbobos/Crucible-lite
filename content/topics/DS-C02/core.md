# Состояние, переход и динамическое программирование

[Задача для начала · P-200 · Вероятность последовательности без двух орлов подряд](study-problem:P-200)

<!-- include: discrete-dynamic-programming/takeaways -->

<!-- include: discrete-probability-dp/takeaways -->

<!-- include: discrete-complexity/takeaways -->

[Открыть полную теорию](study-material:DS-C02/theory)

## Самопроверка

> [!quiz] Неоднородная рекурсия
> Find a closed form for $T_0=0$, $T_1=1$, $T_n=T_{n-1}+T_{n-2}+1$.
>
> > [!solution]- Ответ
> > A constant particular solution is $-1$. Put $r_\pm=(1\pm\sqrt5)/2$. The solution is $T_n=A r_+^n+B r_-^n-1$. The two initial values give $A=(5+3\sqrt5)/10$, $B=(5-3\sqrt5)/10$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 14, §4, problem 1, PDF с. 5–6. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/b6c5cecb1804b69a6ad12245303f2af3_MIT6_042JF10_rec14_sol.pdf)

> [!quiz] Три запрещённых орла
> Find a recurrence for the number $a_n$ of length-$n$ sequences of heads and tails with no three consecutive heads.
>
> > [!solution]- Ответ
> > For $n\ge3$, the distinct initial blocks are $T$, $HT$ and $HHT$. After each, the rest is an unrestricted legal suffix. Thus $a_n=a_{n-1}+a_{n-2}+a_{n-3}$ with $a_0=1,a_1=2,a_2=4$.

*Источник задания и разбора.* §15.1, problem 2, PDF с. 9. Hossein Pishro-Nik, Introduction to Probability, Statistics, and Random Processes, Chapter 15. [Источник](https://www.probabilitycourse.com/chapter15/Chapter_15.pdf)

> [!quiz] Рекурсия третьего порядка
> Solve $a_n=4a_{n-1}-5a_{n-2}+2a_{n-3}$, $a_0=0$, $a_1=2$, $a_2=5$.
>
> > [!solution]- Ответ
> > The characteristic polynomial is $(r-1)^2(r-2)$. Thus $a_n=\alpha+\beta n+\gamma 2^n$. The initial values yield $a_n=2^n+n-1$.

*Источник задания и разбора.* §15.1.1, Example 2(b), PDF с. 3. Hossein Pishro-Nik, Introduction to Probability, Statistics, and Random Processes, Chapter 15. [Источник](https://www.probabilitycourse.com/chapter15/Chapter_15.pdf)
