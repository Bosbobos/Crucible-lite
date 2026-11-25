# Graphs and graph search

## Shortest paths and diameter

A simple graph has vertices and edges, each edge joining two distinct vertices. A path runs along edges without repeating vertices. Its length is the number of edges traversed. In a connected graph the distance between two vertices is the length of a shortest path. The diameter of a finite connected graph is the largest of these distances.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §§12.7–12.8 and Problem 12.50; PDF pp. 527, 528, 529, 574.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## Breadth-first search

Starting at $s$, breadth-first search assigns $s$ to level zero and discovers each new level from the neighbors of the preceding level. A vertex first reached at level $i$ has distance $i$ in an unweighted graph. Recording a predecessor when a vertex is first found recovers a shortest path. With adjacency lists the full search takes $O(|V|+|E|)$ time.

*Source: MIT 6.006, Fall 2011, Lecture 13: Graphs I, BFS, Adjacency lists, Breadth-First Search, Analysis; PDF pp. 3, 4, 5, 6.* [Original source](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/1208e162775f6f5cedfbb9f2b694ede0_MIT6_006F11_lec13.pdf).

## Depth-first search and topological order

Depth-first search recursively explores each unvisited neighbor before finishing the current vertex. Repeating from unvisited vertices covers the full graph in $O(|V|+|E|)$ time with adjacency lists. In a directed acyclic graph, list the vertices in reverse order of their DFS finishing times. For every edge $u\to v$, $u$ precedes $v$ in the resulting topological order.

*Source: MIT 6.006, Fall 2011, Lecture 14: Graphs II, DFS, Depth-First Search, Cycle Detection, and Topological Sort; PDF pp. 2, 3, 4, 5, 6.* [Original source](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/e59f8a55929028498953691891229a17_MIT6_006F11_lec14.pdf).

## Vertex degrees and parity

The degree of a vertex counts incident edges. Summing degrees over all vertices gives $2|E|$, since each edge contributes once at each endpoint. In particular the number of odd degrees must be even.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §12.2.1, Lemma 12.2.1; PDF pp. 513.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## Bipartite graphs and odd cycles

A two-coloring assigns different colors to the endpoints of every edge. A cycle in a two-colored graph alternates colors, so its length is even. Conversely, if there is no odd cycle, choose a root in each connected component. Color each vertex by the parity of a walk to the root. Two walks from the same vertex to the root have the same parity, since otherwise combining them gives an odd closed walk, which contains an odd cycle. Along an edge the parity changes, so this coloring works.

*Source: E. Lehman, F. T. Leighton and A. R. Meyer, Mathematics for Computer Science, revised June 2018, §12.8.2, Theorem 12.8.3; PDF pp. 530, 531.* [Original source](https://courses.csail.mit.edu/6.042/spring18/mcs.pdf).

## Coloring from an ordering

A graph is $k$-colorable if its vertices can be assigned $k$ colors so that adjacent vertices have different colors. If every vertex has at most $w$ earlier neighbors in some ordering, the graph is $(w+1)$-colorable. Delete the last vertex and use induction on the remaining ordering. Restoring the deleted vertex forbids at most $w$ colors, leaving a color for that vertex. A one-vertex graph uses one color.

*Source: MIT OpenCourseWare 6.042J, Fall 2010, Notes for Recitation 6, §2, Problem 1; PDF pp. 1, 2.* [Original source](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/414803a4aff408a721f227c8508099d8_MIT6_042JF10_rec06_sol.pdf). Adapted under CC BY-NC-SA 4.0.
