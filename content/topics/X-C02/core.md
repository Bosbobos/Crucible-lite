# Мост: сжатие и интегральный оператор

## Checking the operator

Let $(Tf)(x)=g(x)+\lambda\int_a^b k(x,y)f(y)\,dy$, with $g$ continuous on $[a,b]$ and $k$ continuous on its square. Take the uniform norm on $C[a,b]$.

The operator takes continuous functions to continuous functions. If $|k|\le c$, subtract the two operator values to cancel $g$. Bound the remaining integral by $|\lambda|c(b-a)\|f_1-f_2\|_\infty$. When $|\lambda|c(b-a)<1$, this proves contraction. Since $C[a,b]$ is complete, the fixed point is unique and the iteration $f_{n+1}=Tf_n$ converges to it.

*Source: NTNU, Banach’s Fixed Point Theorem and Applications, §1.1, equations (7)–(10), Theorems 5–6, PDF pp. 4–5.* [Original source](https://wiki.math.ntnu.no/_media/tma4145/2020h/banach.pdf).

[Открыть полную теорию](study-material:X-C02/theory)
