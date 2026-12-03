---
title: "Strongly Connected Components"
description: "Split a directed graph into groups of mutually reachable vertices with two depth-first passes, the second on the transpose in decreasing finish time."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - SCC
  - Strongly Connected Components Algorithm
  - Kosaraju's Algorithm
  - Kosaraju-Sharir Algorithm
  - Component Graph
---

## Overview

In an undirected graph, "connected" is simple: if `u` reaches `v`, then `v` reaches `u`. In a directed graph that fails. A web page can link to another page that never links back. The useful question becomes: which vertices can reach each other in both directions?

A set of vertices where every pair `u`, `v` has a path from `u` to `v` and a path from `v` to `u` is **strongly connected**. A **strongly connected component** (SCC) is a maximal such set. Mutual reachability is an equivalence relation, so the components partition the vertices: every vertex lands in exactly one, and a vertex on no cycle is a component by itself.

> [!note] The idea
> Run a [[cs/dsa/depth-first-search-algorithms|depth-first search]] on `G` and record the finish time `f[u]` of every vertex. Build the transpose `G^T`, which has every edge reversed. Run a second depth-first search on `G^T`, starting new trees in decreasing order of `f[u]`. Each tree of the second forest is exactly one strongly connected component. The reason it works is that components, contracted to single vertices, form a directed acyclic graph `G^SCC`, and the largest finish time in a component always exceeds the largest finish time in any component it points to. Total time is `O(V + E)`.

## The component graph

Contract every strongly connected component of `G` into one vertex. Put an edge from component `C` to component `C'` when `G` has at least one edge from a vertex of `C` to a vertex of `C'`, and merge parallel edges. The result is the **component graph** `G^SCC`. It is also called the condensation or the meta-graph.

`G^SCC` is always a directed acyclic graph. Suppose it had a cycle through components `C1, C2, ..., Ck` and back to `C1`. A vertex in `C1` could then reach every vertex in every other component on the cycle and be reached from them, since paths inside a component exist between any two of its vertices. All of those components would be mutually reachable, so they would be one component, which contradicts them being separate.

Because `G^SCC` is acyclic, its vertices can be put in [[cs/dsa/topological-sorting|topological order]]. Components with no outgoing edges are **sink components**, and components with no incoming edges are **source components**. The algorithm below peels components off one at a time, and the order it uses comes from the finish times.

## The transpose does not change components

The transpose `G^T` has the same vertices as `G` and an edge `(v, u)` for each edge `(u, v)` of `G`. Building it is covered in [[cs/dsa/graph-representations|Graph Representations]]. A path from `u` to `v` in `G` becomes a path from `v` to `u` in `G^T`, so two vertices are mutually reachable in `G` exactly when they are mutually reachable in `G^T`. Both graphs have the **same** components.

What changes is the direction between components. Every edge of `G^SCC` flips. A sink component of `G` becomes a source component of `G^T`, and a source component becomes a sink. The algorithm depends on this.

## Why a sink component is easy to peel

A depth-first search started inside a sink component can never leave it, because every edge out of it would lead to another component, and a sink has none. So the search visits exactly that component and stops. If a search could be started inside a sink component, then removing that component and repeating would peel off the whole graph one component at a time.

The difficulty is finding a vertex that lies in a sink component. The trick is to find a vertex in a source component instead, which finish times give directly, and then run the searches on `G^T`, where that source component is a sink.

## The key lemma about finish times

For a set of vertices `C`, write `f(C)` for the largest finish time among its vertices.

> [!note] Finish times across components
> Let `C` and `C'` be different strongly connected components of `G`, and suppose `G` has an edge from some vertex of `C` to some vertex of `C'`. In any depth-first search of `G`, `f(C) > f(C')`.

Every edge of `G^SCC` therefore goes from a component with a larger `f` to one with a smaller `f`. The proof splits on which component the search touches first. Look at the vertex `x` with the smallest discovery time among all vertices of `C` and `C'`.

**Case 1: `x` is in `C`.** At time `d[x]`, every vertex of `C` and `C'` is still undiscovered. From `x`, every vertex of `C` is reachable through paths that stay inside `C`. Through the edge from `C` to `C'`, every vertex of `C'` is reachable by a path that continues inside `C'`. All the vertices on those paths are undiscovered, and a call to `DFS_VISIT(x)` does not return until every vertex reachable through undiscovered vertices has been visited. So every vertex of both components becomes a descendant of `x`. By the nesting of intervals in the [[cs/dsa/graph-traversals-bfs-dfs#The Parenthesis Theorem|parenthesis theorem]], `x` finishes after all its descendants, so `f[x]` is larger than every other finish time in `C` and `C'`. Hence `f(C) = f[x] > f(C')`.

**Case 2: `x` is in `C'`.** There is no path from `C'` back to `C`, because that would merge them. The search starting at `x` therefore explores everything reachable from it without ever entering `C`, so all of `C'` finishes before any vertex of `C` is discovered. Every finish time in `C'` is smaller than every discovery time in `C`, and `d[u] < f[u]` for each `u` in `C`, so `f(C') < f(C)`.

Both cases give `f(C) > f(C')`.

## The algorithm

```pseudo
function SCC(G):
    run DFS on G, computing f[u] for every vertex u
    build the transpose G^T
    run DFS on G^T, but in the outer loop take vertices
        in decreasing order of f[u]
    each tree of the second DFS forest is one strongly connected component
```

In practice no sorting is needed. Append each vertex to a list at the moment it finishes during the first pass, then read that list backward in the second pass. This is reverse postorder.

> [!warning] Transpose and order must both be right
> Running the second pass on `G` itself in decreasing `f` order fails: the first start vertex can reach more than its own component, and one tree swallows several. Running it on `G^T` with the vertices in an arbitrary order breaks the guarantee below. The second pass needs both the transpose and the decreasing finish order. Some presentations swap the roles of `G` and `G^T` between the passes. The result is the same, because a postorder of one graph is used to drive a search of the other.

## Why it is correct

The algorithm finds one component per tree of the second pass. The claim is that the trees, in the order they start, match the components in decreasing order of `f(C)`.

The proof is an induction over the trees of the second pass, in the order they start. The hypothesis, when a root is chosen, is that every earlier tree is exactly one whole component, and that together those trees cover every component whose `f(C)` is larger than that of the root's component. The first root has the largest finish time of all, so no component outranks it and there are no earlier trees: the hypothesis holds.

Consider the second pass at the moment it picks its next root `r`, the unvisited vertex with the largest `f[r]`. Let `C` be the component containing `r`. Three facts hold.

1. All of `C` is still unvisited. By the hypothesis, every earlier tree was exactly one whole component, so no vertex of `C` was touched. Since `r` has the largest finish time among unvisited vertices, `f[r] = f(C)`.
2. Every edge of `G^T` leaving `C` leads to a component `C''` where `G` had an edge from `C''` to `C`. By the lemma, `f(C'') > f(C)`. Components with a larger `f` have a vertex earlier in the order, so by the hypothesis they were already visited completely by earlier trees.
3. The search from `r` in `G^T` therefore cannot leave `C` through an unvisited vertex, since every outside neighbor is already finished. It does reach every vertex of `C`, because the vertices of `C` are mutually reachable inside `G^T`.

So the tree rooted at `r` is exactly `C`. Each tree consumes one whole component, which extends the hypothesis to the next root, until no vertices remain. The first root, the vertex with the largest `f` overall, falls in a source component of `G` by the lemma, and a source of `G` is a sink of `G^T`, which is the easy case from earlier.

As a side result, the components appear in decreasing order of `f(C)`, and by the lemma that is a topological order of `G^SCC`.

## Running time

The first pass is a depth-first search, `O(V + E)` with the graph in adjacency lists. Building `G^T` also takes `O(V + E)`. The second pass is another depth-first search, `O(V + E)`. The total is `O(V + E)`, which is the best possible asymptotically, since any algorithm has to look at every vertex and edge. With an adjacency matrix the bound is `O(V^2)`.

Kosaraju's method is the simplest efficient algorithm for the problem. Tarjan's algorithm finds the same components in a single depth-first pass, using a stack of vertices not yet assigned to a component and a "low number" per vertex to decide when to pop a component off. The single pass makes it more efficient in practice.

## Worked example

Take eight vertices and eleven edges:

`h→j`, `j→k`, `k→h`, `k→c`, `k→g`, `c→e`, `e→c`, `e→a`, `g→a`, `a→b`, `b→a`.

Neighbors are visited in alphabetical order, and the outer loop goes `a`, `b`, `c`, `e`, `g`, `h`, `j`, `k`. The clock starts at 1 and ticks once at every discovery and once at every finish.

**Pass 1 on `G`.**

| Vertex | `d[u]` | `f[u]` | Notes |
| --- | --- | --- | --- |
| a | 1 | 4 | goes to `b`, back edge from `b` to `a` |
| b | 2 | 3 | |
| c | 5 | 8 | goes to `e` |
| e | 6 | 7 | `e→a` hits finished `a`, `e→c` is a back edge |
| g | 9 | 10 | `g→a` hits finished `a` |
| h | 11 | 16 | goes to `j` |
| j | 12 | 15 | goes to `k` |
| k | 13 | 14 | `k→c` and `k→g` hit finished vertices, `k→h` is a back edge |

Timestamps run from 1 to 16, which is `2|V|`. In decreasing `f` the order is `h, j, k, g, c, e, a, b`.

**The transpose `G^T`** reverses every edge. Its adjacency lists are `a: b, e, g`, `b: a`, `c: e, k`, `e: c`, `g: k`, `h: k`, `j: h`, `k: j`.

**Pass 2 on `G^T`**, with roots taken in the order `h, j, k, g, c, e, a, b`.

| Vertex | `d[u]` | `f[u]` | Tree root |
| --- | --- | --- | --- |
| h | 1 | 6 | h |
| k | 2 | 5 | h |
| j | 3 | 4 | h |
| g | 7 | 8 | g |
| c | 9 | 12 | c |
| e | 10 | 11 | c |
| a | 13 | 16 | a |
| b | 14 | 15 | a |

The search from `h` follows `h→k`, then `k→j`, and `j→h` returns to a vertex still open. It never reaches `c`, `g`, or `a`. Roots `j` and `k` are already visited and are skipped. Root `g` has only the edge `g→k` to a finished vertex. Root `c` reaches `e`, and `c→k` hits a finished vertex. Root `a` reaches `b`, and its edges to `e` and `g` hit finished vertices.

The four trees give the components `{h, j, k}`, `{g}`, `{c, e}`, and `{a, b}`.

> [!example] The component graph and the lemma
> Its edges are `{h, j, k}→{c, e}` (from `k→c`), `{h, j, k}→{g}` (from `k→g`), `{c, e}→{a, b}` (from `e→a`), and `{g}→{a, b}` (from `g→a`). It has no cycle. The largest finish times are `f({h, j, k}) = 16`, `f({g}) = 10`, `f({c, e}) = 8`, and `f({a, b}) = 4`. Every edge of `G^SCC` goes from a larger value to a smaller one, as the lemma requires. The second pass found the components in the order 16, 10, 8, 4, which is a topological order of `G^SCC`.

## Related Notes

- [[cs/dsa/depth-first-search-algorithms|Depth-First Search (DFS)]]
- [[cs/dsa/graph-traversals-bfs-dfs|Graph Traversals]]
- [[cs/dsa/graph-representations|Graph Representations]]
- [[cs/dsa/topological-sorting|Topological Sorting]]
- [[cs/math/graph-theory|Graph Theory]]

## Sources

- Strongly connected component, Wikipedia. https://en.wikipedia.org/wiki/Strongly_connected_component . Backs the definition and the partition into components, the condensation being a directed acyclic graph with the reason a nontrivial component contains a cycle, Kosaraju's two-pass description, Tarjan's single pass with a stack and low numbers (1972), and the linear `Theta(V + E)` bound.
- Kosaraju's algorithm, Wikipedia. https://en.wikipedia.org/wiki/Kosaraju%27s_algorithm . Backs the steps of the two passes, the finish-order list read in reverse, the post-order property that if `u` reaches `v` across components then `u` comes earlier in the list, the `Theta(V + E)` bound with adjacency lists and `O(V^2)` with a matrix, and Kosaraju's method being the simplest efficient algorithm while Tarjan's and the path-based algorithm need only one traversal.
- Jeff Erickson, Algorithms, Chapter 6: Depth-First Search. https://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf . Backs the strong-component definition as the equivalence classes of mutual reachability, the strong component graph as a dag, the sink-component peeling idea, the last vertex of a postordering lying in a source component, the reversed graph used in one of the two passes with the other pass in reverse postorder, the interval nesting of start and finish times, and the `O(V + E)` bound.
- Transpose graph, Wikipedia. https://en.wikipedia.org/wiki/Transpose_graph . Backs the transpose as the graph with every edge reversed and Kosaraju's use of a search on the graph and then on its reversal.
