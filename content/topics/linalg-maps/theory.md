# Linear transformations and matrix products

## Matrix products and inverses

Column $j$ of $AB$ is $A$ times column $j$ of $B$. Equivalently the product is assembled from outer products of columns of $A$ with their corresponding rows of $B$. An inverse of a square matrix satisfies $A^{-1}A=AA^{-1}=I$. Elimination on $[A\mid I]$ finds it by changing the left half to $I$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Multiplication and inverse matrices; PDF pp. 1, 2, 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/1963da71c4d96e5d14e7939780f79bcc_MIT18_06SCF11_Ses1.3sum.pdf).

## Matrix of a linear transformation

A linear transformation preserves sums and scalar multiples. Therefore its values on a basis determine its value at every vector. Choose a basis $v_1,\ldots,v_n$ for the input and a basis $w_1,\ldots,w_m$ for the output. The $j$th column of the representing matrix consists of the coordinates of $T(v_j)$ in the output basis.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Linear transformations and their matrices; PDF pp. 2, 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/cc829145eee5220b2024424bcb14c263_MIT18_06SCF11_Ses3.6sum.pdf).
