> [!definition] Simple graphs, paths, distance & diameter
> - **Simple graph:** vertices and edges, each edge joining two distinct vertices.
> - **Path:** runs along edges without repeating vertices; its **length** is the number of edges traversed.
> - **Distance & diameter:** in a finite connected graph, **distance** is shortest-path length and **diameter** is the largest distance between two vertices.

> [!formula] Graph search: BFS vs. DFS
> Both run in $O(|V| + |E|)$ time with adjacency lists.
>
> | Search | Exploration rule | Key output |
> |---|---|---|
> | **BFS** | Start $s$ at level $0$; discover each level from neighbors of the preceding level | Level $i$ gives unweighted distance $i$; predecessors recover shortest paths |
> | **DFS** | Recursively explore unvisited neighbors before finishing; repeat from unvisited vertices | Reverse DFS finishing times give a topological order in a DAG ($u$ precedes $v$ for every edge $u \to v$) |

> [!formula] Vertex degrees & parity
> Summing vertex degrees over all vertices counts each edge once at each endpoint:
> $$
> \sum_{v \in V} \deg(v) = 2|E|
> $$
> In particular, the number of odd-degree vertices is **even**.

> [!theorem] Bipartite graphs & odd cycles
> A graph is **two-colorable** (adjacent vertices receive different colors) if and only if it contains **no odd cycle**:
> - $(\Rightarrow)$ Any cycle in a two-colored graph alternates colors, so its length is even.
> - $(\Leftarrow)$ Without odd cycles, pick a root in each connected component and color each vertex by the parity of a walk to the root (well-defined, since differing parities yield an odd closed walk containing an odd cycle).

> [!theorem] Coloring from a vertex ordering
> A graph is **$k$-colorable** if its vertices can be assigned $k$ colors so adjacent vertices have different colors.
> - If every vertex has at most $w$ earlier neighbors in some ordering, the graph is **$(w+1)$-colorable**.
> - Proved by induction after deleting the last vertex (a one-vertex graph uses one color; restoring the deleted vertex forbids at most $w$ colors).

> [!trap] Graph-search prerequisites
> - **BFS level distances** apply to **unweighted** graphs.
> - **Topological ordering** via reverse DFS finishing times requires a **directed acyclic graph (DAG)**.
