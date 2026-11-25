# Мост: простейшее волновое уравнение

## Initial displacement and velocity

Consider $y_{tt}=a^2y_{xx}$ with $a>0$. The data are the initial displacement $F(x)=y(x,0)$ and the initial velocity $G(x)=y_t(x,0)$. Use the characteristic coordinates $x-at$ and $x+at$.

$$
y(x,t)=\frac{F(x-at)+F(x+at)}{2}
+\frac{1}{2a}\int_{x-at}^{x+at}G(s)\,ds.
$$

Setting $t=0$ gives $F(x)$. Differentiating in $t$ and setting $t=0$ cancels the two terms with $F'$ and leaves $G(x)$. If the string is fixed at both ends, use the odd periodic extensions of the initial functions.

*Source: Jiří Lebl, Notes on Diffy Qs, §4.8.2–4.8.3, equations (4.17)–(4.18).* [Original source](https://www.jirka.org/diffyqs/html/dalemb_section.html).

[Открыть полную теорию](study-material:X-C01/theory)
