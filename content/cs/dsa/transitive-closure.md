---
title: Transitive Closure
description: Which vertices can reach which, stored as a Boolean matrix, and Warshall's algorithm, which is Floyd-Warshall with OR and AND in place of min and plus.
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-10-28
updated:
aliases:
  - Reachability Matrix
  - Warshall's Algorithm
  - Transitive Closure of a Graph
---

## Overview

Sometimes the question is not how far, only whether. Can a commit reach an ancestor, can a build target reach a dependency, can one process end up waiting on another. The **transitive closure** of a directed graph answers every such question at once: an edge `u → v` appears in the closure exactly when the original graph has a path of one or more edges from `u` to `v`.

The closure is usually stored as an `n × n` Boolean matrix `T`, where `T[u][v] = 1` means `v` is reachable from `u`. After it is built, any reachability query is a single lookup.

> [!note] The idea
> Take [[cs/dsa/floyd-warshall|Floyd-Warshall]] and swap its operations. Where it used `min`, use OR. Where it used `+`, use AND. Distances turn into truth values, and the same three loops compute reachability instead of shortest paths. This version is Warshall's algorithm.

## Warshall's algorithm

Let `T^(k)[i][j]` be 1 if there is a path from `i` to `j` whose intermediate vertices all come from the first `k` vertices. Vertex `k` is either on the path or it is not, which gives the recurrence:

```
T(k)[i][j] = T(k-1)[i][j]  OR  ( T(k-1)[i][k] AND T(k-1)[k][j] )
```

In words: `j` is reachable from `i` through the first `k` vertices if it already was without `k`, or if you can get from `i` to `k` and from `k` to `j`.

```pseudo
function WARSHALL(A):          // A is the Boolean adjacency matrix
    T = copy of A
    for k from 1 to n:
        for i from 1 to n:
            for j from 1 to n:
                T[i][j] = T[i][j] OR (T[i][k] AND T[k][j])
    return T
```

As in Floyd-Warshall, the layers can be collapsed into one matrix updated in place, because the extra OR operations that happen early can only set bits that are legitimately true. The cost is `Θ(n³)` time and `Θ(n²)` space.

> [!example] A chain with a back edge
> Edges: `1→2`, `2→3`, `3→2`, `3→4`. The matrix starts as the adjacency matrix:
>
> | | 1 | 2 | 3 | 4 |
> |---|---|---|---|---|
> | 1 | 0 | 1 | 0 | 0 |
> | 2 | 0 | 0 | 1 | 0 |
> | 3 | 0 | 1 | 0 | 1 |
> | 4 | 0 | 0 | 0 | 0 |
>
> Pass `k = 2`: rows that reach 2 (rows 1 and 3) inherit row 2, so `1→3` and `3→3` become 1. Pass `k = 3`: rows that reach 3 (rows 1, 2, 3) inherit row 3, which now includes 2, 3 and 4. The final matrix:
>
> | | 1 | 2 | 3 | 4 |
> |---|---|---|---|---|
> | 1 | 0 | 1 | 1 | 1 |
> | 2 | 0 | 1 | 1 | 1 |
> | 3 | 0 | 1 | 1 | 1 |
> | 4 | 0 | 0 | 0 | 0 |
>
> Vertices 2 and 3 are on a cycle, so each reaches itself. Vertex 1 reaches everything but itself, and vertex 4 reaches nothing.

## The diagonal convention

Two conventions are in use, and they differ only on the diagonal.

- **Transitive closure** needs a path of one or more edges. Then `T[i][i] = 1` exactly when `i` lies on a cycle, as in the example above. Start from the plain adjacency matrix.
- **Reflexive transitive closure** also counts the empty path, so `T[i][i] = 1` for every vertex. Set the diagonal to 1 before running the loops. This is the version that matches the distance matrix, where `D[i][i] = 0`.

Pick one and say which. The off-diagonal entries are identical either way.

## Why it is cheaper than distances

Both versions are `Θ(n³)` on paper, but the inner step differs a great deal. Floyd-Warshall adds two numbers, compares to a third, and stores a number, which means words of memory per entry and a real arithmetic unit. Warshall's inner step touches single bits.

That makes **word-level parallelism** possible. Pack each row of `T` into machine words. The inner `j` loop then collapses: if `T[i][k]` is 1, the whole row `i` becomes row `i` OR row `k`, done a word at a time with [[cs/dsa/bitwise-operations|bitwise operations]]. With 64-bit words that removes roughly a factor of 64 from the running time, and the matrix takes `n²` bits instead of `n²` numbers. This is a constant-factor win and the asymptotic exponent stays at three, but on large graphs the constant is the difference between practical and not.

Reachability also has a second-best route that distances do not: the closure only depends on the graph's strongly connected components and the order between them, so the work can be shared across a whole component. The Wikipedia entry cites Purdom's algorithm, which runs in `O(m + μn)` where `μ` is the number of edges between strongly connected components.

## Other ways to compute it

- **A traversal from every vertex.** Run [[cs/dsa/graph-traversals-bfs-dfs|BFS or DFS]] from each vertex and mark what it reaches. `O(V(V + E))`, which beats `O(V³)` on sparse graphs.
- **Boolean matrix multiplication.** The closure is the union of powers of the adjacency matrix, so it reduces to Boolean matrix multiplication and gets the exponent of fast matrix multiplication. Unlike min-plus, Boolean matrices can use it, but the large constants make it impractical.
- **A topological order, for a DAG.** Process vertices in reverse [[cs/dsa/topological-sorting|topological order]] and OR together the rows of each vertex's successors.

## Where it shows up

- **Version control.** A commit's ancestors are everything reachable by following parent links, and questions like "is this commit an ancestor of that branch" are closure lookups on the [[cs/software-engineering/the-commit-dag|commit DAG]]. Git answers them by traversal rather than by building the full matrix.
- **Deadlock.** A deadlock is a cycle in the wait-for graph. In the strict closure, a vertex with `T[i][i] = 1` lies on a cycle, so the diagonal of the closure marks every process involved in one. See [[cs/systems/deadlock|Deadlock]].
- **Databases.** Computing "all ancestors of" or "all parts contained in" is a transitive closure. Oracle has had a proprietary `CONNECT BY` extension since the 1980s, and the SQL standard's `WITH RECURSIVE`, added in 1999, computes closures inside the query processor.
- **Dependency analysis.** Which modules does a change affect, directly or indirectly? The answer is the set reachable in the dependency graph.
- **Connected components.** For an undirected graph the closure groups vertices into components.

## Related Notes

- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/all-pairs-shortest-paths|All-Pairs Shortest Paths]]
- [[cs/dsa/min-plus-matrix-multiplication|Min-Plus Matrix Multiplication]]
- [[cs/dsa/adjacency-matrix|Adjacency Matrix]]
- [[cs/dsa/bitwise-operations|Bitwise Operations]]
- [[cs/software-engineering/the-commit-dag|The Commit DAG]]
- [[cs/systems/deadlock|Deadlock]]
- [[cs/math/relations-and-equivalence|Relations and Equivalence]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 19: Shortest Paths III (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/73130e7e79d3ba645da93604e084d436_lec19.pdf . Backs the definition of `t_ij` as 1 if a path from `i` to `j` exists and 0 otherwise, the idea of using Floyd-Warshall with OR and AND in place of min and plus, the recurrence `t(k)_ij = t(k-1)_ij OR (t(k-1)_ik AND t(k-1)_kj)`, and the `Θ(n³)` time.
- Transitive closure, Wikipedia. https://en.wikipedia.org/wiki/Transitive_closure . Backs the definition of the closure as the smallest transitive relation containing the original, the union-of-powers form, storage as a Boolean matrix with constant-time lookup, solving it with Floyd-Warshall in `O(n³)`, the matrix multiplication route and its impracticality from constant factors, Purdom's `O(m + μn)` algorithm, repeated BFS or DFS, the Oracle `CONNECT BY` extension from the 1980s and SQL `WITH RECURSIVE` from 1999, closure of an undirected graph giving connected components, and closure of a DAG giving its reachability relation.
- Floyd-Warshall algorithm, Wikipedia. https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm . Backs Warshall's original version working on a Boolean adjacency matrix with logical AND in place of addition and logical OR in place of minimum, so that it computes reachability.
- Jeff Erickson, Algorithms, Chapter 9: All-Pairs Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/09-apsp.pdf . Backs the definition of the transitive closure as containing an edge `u → v` exactly when a path from `u` to `v` exists, and the reduction of the closure to Boolean matrix multiplication.
