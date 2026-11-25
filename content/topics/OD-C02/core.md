# Второй порядок, резонанс и условия решения

[Задача для начала · P-046 · Reduction of order](study-problem:P-046)

<!-- include: ode-second-order/theory#basis-and-initial-data -->

<!-- include: ode-forcing/theory -->

<!-- include: ode-initial-value-domains/theory#initial-data-at-a-regular-point -->

[Открыть полную теорию](study-material:OD-C02/theory)

## Самопроверка

> [!quiz] Квадратичная правая часть
> Find a particular solution of $y^{\prime\prime}+3y^\prime+4y=4x^2-2x$.
>
> > [!solution]- Ответ
> > With $y_p=Ax^2+Bx+C$, matching powers gives $4A=4$, $4B+6A=-2$, $4C+3B+2A=0$. Hence $y_p=x^2-2x+1$.

*Источник задания и разбора.* MIT OCW 18.03SC Differential Equations, Fall 2011, Polynomial Input: The Method of Undetermined Coefficients, §§1–2. Example 1, PDF с. 1–2. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/9d0e784821a7244dda5444311dea2251_MIT18_03SCF11_s16_1text.pdf)

> [!quiz] Резонанс с косинусом
> Find a particular solution of $x^{\prime\prime}+4x=2\cos(2t)$.
>
> > [!solution]- Ответ
> > For the complex forcing $2e^{2it}$, $p(2i)=0$ and $p^\prime(2i)=4i$. Thus $z_p=2te^{2it}/(4i)$. Taking the real part gives $x_p=t\sin(2t)/2$.

*Источник задания и разбора.* MIT OCW 18.03SC Differential Equations, Fall 2011, The Exponential Response Formula: Resonant Case. Example, PDF с. 1. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/50553b283ca7133bddec2911bae27ea1_MIT18_03SCF11_s18_1text.pdf)

> [!quiz] Кратный корень однородного уравнения
> Solve $x^{\prime\prime}+4x^\prime+4x=0$.
>
> > [!solution]- Ответ
> > The characteristic polynomial is $(r+2)^2$, so the repeated root $-2$ gives the two modes $e^{-2t}$ and $te^{-2t}$. Thus $x=(c_1+c_2t)e^{-2t}$.

*Источник задания и разбора.* MIT OCW 18.03SC Differential Equations, Fall 2011, Modes and Roots, §§1–3. Example 6. CC BY-NC-SA 4.0. [Источник](https://ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011/ea91ae824e246f63146357124f67e7bf_MIT18_03SCF11_s12_4text.pdf)
