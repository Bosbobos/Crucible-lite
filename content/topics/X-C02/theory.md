# Мост: сжатие и интегральный оператор

## Contractions on a complete metric space

A fixed point of a map $T:X\to X$ is a point $x$ such that $Tx=x$. The map is a contraction if there is a constant $0<K<1$ with $d(Tx,Ty)\le Kd(x,y)$ for all $x,y\in X$.

Starting from any $x_0\in X$, form $x_{n+1}=Tx_n$. Each successive distance is bounded by $K^n d(x_1,x_0)$. The triangle inequality and the geometric sum give
$$
d(x_m,x_n)\le\frac{K^m}{1-K}d(x_1,x_0)\qquad(n\ge m).
$$
The iterates are Cauchy, so in a complete space they converge to some $x\in X$. The contraction is continuous, hence $Tx=\lim_n Tx_n=x$. If $y$ is a second fixed point, $d(x,y)=d(Tx,Ty)\le Kd(x,y)$ forces $d(x,y)=0$.

*Source: NTNU, Banach’s Fixed Point Theorem and Applications, Definition 2 and Theorem 2 with proof, PDF pp. 1–2.* [Original source](https://wiki.math.ntnu.no/_media/tma4145/2020h/banach.pdf).

## The integral operator in the uniform norm

For $f\in C[a,b]$, the uniform norm is $\|f\|_\infty=\max_{a\le x\le b}|f(x)|$. For $g\in C[a,b]$ and $k$ continuous on $[a,b]^2$, define
$$
(Tf)(x)=g(x)+\lambda\int_a^b k(x,y)f(y)\,dy.
$$
The integrand is continuous on the compact square, so its integral depends continuously on $x$. The kernel is bounded by some $c$. For every $x$,
$$
|(Tf_1)(x)-(Tf_2)(x)|
\le|\lambda|\int_a^b |k(x,y)|\,|f_1(y)-f_2(y)|\,dy
\le|\lambda|c(b-a)\|f_1-f_2\|_\infty.
$$
Taking the maximum in $x$ gives the same bound in the uniform norm. If $|\lambda|c(b-a)<1$, apply the fixed point theorem in $C[a,b]$. The resulting fixed point is the unique continuous solution of the integral equation.

*Source: NTNU, Banach’s Fixed Point Theorem and Applications, §1.1, equations (7)–(10) and Theorems 5–6, PDF pp. 4–5.* [Original source](https://wiki.math.ntnu.no/_media/tma4145/2020h/banach.pdf).
