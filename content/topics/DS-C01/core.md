# Два способа посчитать одно множество

[Задача для начала · P-197 · Маршруты с двумя запретными точками](study-problem:P-197)

<!-- include: discrete-double-counting/takeaways -->

<!-- include: bh-probability-counting/takeaways -->

[Открыть полную теорию](study-material:DS-C01/theory)

## Самопроверка

> [!quiz] Перестановки с повторениями
> Eight people are assigned to duties with exactly $2,2,1,1,2$ people on the five respective duties. Count the assignments.
>
> > [!solution]- Ответ
> > Encode each assignment by the eight duty labels in person order. There are $8!/(2!2!1!1!2!)$ such words.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 15, §3, problem 3, PDF с. 4. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/a784497ca2bfa98ecb310214329c9b7e_MIT6_042JF10_rec15_sol.pdf)

> [!quiz] Две одинаковые колоды
> Count the arrangements of two mixed identical 52-card decks.
>
> > [!solution]- Ответ
> > Each of the 52 distinct card labels occurs twice. The count is $104!/(2!)^{52}$.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 15, §3, problem 4, PDF с. 4. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/a784497ca2bfa98ecb310214329c9b7e_MIT6_042JF10_rec15_sol.pdf)

> [!quiz] Последовательность бросков трёх кубиков
> How many ordered outcomes of three six-sided dice have sum 15?
>
> > [!solution]- Ответ
> > Subtract each face from 6. The resulting nonnegative integers sum to 3, so the upper bounds of 5 are automatic. There are $\binom{5}{3}=10$ triples.

*Источник задания и разбора.* MIT OpenCourseWare 6.042J, Notes for Recitation 16, §3, problem 6, PDF с. 4. [Источник](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/92126efe49394a8564aa0bf70aea3f37_MIT6_042JF10_rec16_sol.pdf)
