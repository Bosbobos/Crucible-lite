# Linear equations and elimination

## Row and column pictures

A system of linear equations has a row picture and a column picture. In the row picture a solution lies on all the lines or planes described by the equations. In the column picture we seek the coefficients of a linear combination of the columns which gives the right-hand side.

The matrix equation $Ax=b$ collects both pictures. The matrix $A$ contains the coefficients, $x$ contains the unknowns, and $b$ contains the right-hand sides.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, The geometry of linear equations; PDF pp. 1, 2, 3.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/6913aa2f37dada8fdda334168b30339b_MIT18_06SCF11_Ses1.1sum.pdf).

## Pivots and special solutions

Elimination changes the rows without changing the solution set. In echelon form the leading entries mark the pivot columns; the remaining columns correspond to free variables. The number of pivots is the rank.

For $Ax=0$, set one free variable to $1$ and the others to $0$, then solve for the pivot variables. Do that for each free variable to get the special solutions. Every solution is a linear combination of these vectors.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Solving Ax = 0: pivot variables, special solutions; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/dddb31dfe72d2e2e2fd09e74713b7775_MIT18_06SCF11_Ses1.7sum.pdf).

## Solvability and the complete solution

The row operations must also be applied to $b$. Whenever an entire row of the reduced coefficient matrix is zero, the corresponding entry on the right must be zero for the system to be solvable.

To find a particular solution, set the free variables to zero and solve for the pivot variables. The complete solution is the particular solution plus all solutions of $Ax=0$.

*Source: Gilbert Strang, MIT OCW 18.06SC Linear Algebra, Fall 2011, Solving Ax = b: row reduced form R; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/f5a74578196a8afc2fd2ba8581acb17f_MIT18_06SCF11_Ses1.8sum.pdf).
