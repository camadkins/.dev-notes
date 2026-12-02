---
title: All-Pairs Shortest Paths
description: "The problem of finding the shortest distance between every ordered pair of vertices, and the menu of ways to solve it: repeated single-source runs, min-plus matrix products, Floyd-Warshall, and Johnson."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-10-28
updated:
aliases:
  - APSP
  - All Pairs Shortest Paths
---

## Overview

Single-source shortest paths answers "how far is everything from here." **All-pairs shortest paths** (APSP) answers it from everywhere at once: given a weighted directed graph, report the shortest distance from every vertex `u` to every vertex `v`. The answer is a table with `n²` entries, where `n = V`, so any algorithm has at least `Ω(n²)` work just to write it down.

The interesting part is that no single algorithm wins. Which one is best depends on three facts about the graph: how many edges it has, whether any weights are negative, and whether a negative cycle might exist.

> [!note] The idea
> There are two families. One reuses a single-source algorithm `n` times and lets the graph's sparsity do the work. The other treats the whole problem as a table to be filled in, and gets simple triple loops or matrix products whose cost does not depend on the edge count. [[cs/dsa/johnsons-algorithm|Johnson's algorithm]] is the bridge: it removes negative edges so the fast single-source algorithm applies to graphs it normally could not handle.

## What the output looks like

The result is two `n × n` matrices.

- **Distance matrix `D`.** `D[u][v]` is the length of a shortest path from `u` to `v`, `∞` if there is none, and `0` on the diagonal.
- **Predecessor matrix `Π`.** `Π[u][v]` is the vertex just before `v` on a shortest path from `u`. Following it backward from `v` rebuilds the route one hop at a time.

Storing the predecessor, instead of the full path for each pair, is what keeps the memory at `O(n²)`. Storing every path explicitly would cost far more.

## Option 1: a single-source algorithm from every vertex

The obvious first try is to run the single-source algorithm once per vertex. The cost is `V` times whatever one run costs.

| Single-source algorithm | Needs | One run | From every vertex |
|---|---|---|---|
| [[cs/dsa/bellman-ford\|Bellman-Ford]] | any weights, no negative cycle | `O(VE)` | `O(V²E)` |
| [[cs/dsa/shortest-paths-in-a-dag\|DAG method]] | acyclic graph | `O(V + E)` | `O(V(V + E))` |
| [[cs/dsa/dijkstras-algorithm\|Dijkstra]], binary heap | no negative edges | `O(E log V)` | `O(VE log V)` |
| Dijkstra, Fibonacci heap | no negative edges | `O(E + V log V)` | `O(VE + V² log V)` |

On a dense graph `E` is about `V²`, so Bellman-Ford from every vertex is `O(V⁴)` and Dijkstra with a binary heap is `O(V³ log V)`. On a sparse graph, where `E` is about `V`, repeated Dijkstra drops to roughly `O(V² log V)`, which is hard to beat. Its weakness is the requirement: one negative edge and it is off the table.

## Option 2: the dedicated algorithms

**Min-plus matrix multiplication.** Define `L^(m)[i][j]` as the shortest path from `i` to `j` using at most `m` edges. Each step is a matrix product in which `+` becomes `min` and `×` becomes `+`. Doing it one edge at a time is `O(V⁴)`, and repeated squaring brings it to `O(V³ log V)`. The mechanics are in [[cs/dsa/min-plus-matrix-multiplication|Min-Plus Matrix Multiplication]].

**Floyd-Warshall.** A [[cs/dsa/dynamic-programming|dynamic program]] over which intermediate vertices are allowed, written as three nested loops. `O(V³)` time and `O(V²)` space, negative edges fine, and a negative value on the diagonal reveals a negative cycle. See [[cs/dsa/floyd-warshall|Floyd-Warshall]].

**Johnson's algorithm.** Reweight the edges so none are negative, then run Dijkstra from every vertex. `O(V² log V + VE)` with a Fibonacci heap, and it also detects a negative cycle before it spends the Dijkstra time.

## Choosing

| Situation | Reach for | Time |
|---|---|---|
| Dense graph, negative edges allowed | Floyd-Warshall | `O(V³)` |
| Sparse graph, no negative edges | Dijkstra from every vertex | `O(VE + V² log V)` with a Fibonacci heap |
| Sparse graph, negative edges, no negative cycle | Johnson | `O(V² log V + VE)` |
| Acyclic graph | DAG method from every vertex | `O(V(V + E))` |
| Only reachability, not distances | [[cs/dsa/transitive-closure\|Transitive closure]] | `O(V³)`, with cheap constants |
| You want the matrix product view, or a tool for a related problem | Min-plus squaring | `O(V³ log V)` |

Two rules cover most cases. Dense graphs go to Floyd-Warshall because its inner loop is tiny, and running a single-source algorithm `V` times gains nothing once `E` is already close to `V²`. Sparse graphs go to Dijkstra or Johnson because they spend time only on edges that exist.

## Negative edges and negative cycles

A negative edge is fine for Bellman-Ford, Floyd-Warshall, matrix squaring, and Johnson. A **negative cycle** is a different matter: when one is reachable, "shortest" has no answer, because every lap makes the walk cheaper. Each algorithm has its own way of noticing. Bellman-Ford fails its final check pass. Floyd-Warshall and min-plus squaring leave a negative number on the diagonal, since a vertex can reach itself for less than zero. Johnson's first phase is a Bellman-Ford run, which aborts the whole thing.

> [!warning] Do not fix negative edges by adding a constant
> Adding the same amount to every edge until all weights are positive looks like it would let Dijkstra run. It changes the answer, because a path with more edges gets longer faster than a path with fewer edges, so the shortest path can switch. The correct way to remove negative edges is covered in [[cs/dsa/johnsons-algorithm|Johnson's Algorithm]].

## Beyond cubic

For general real weights, no algorithm is known that runs in `O(V^2.999)` time, though special cases have faster methods. Unweighted undirected graphs, and directed graphs with small integer weights, can use fast matrix multiplication. Those results lean on subtraction, which the min-plus structure does not have.

## Related Notes

- [[cs/dsa/min-plus-matrix-multiplication|Min-Plus Matrix Multiplication]]
- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/johnsons-algorithm|Johnson's Algorithm]]
- [[cs/dsa/transitive-closure|Transitive Closure]]
- [[cs/dsa/bellman-ford|Bellman-Ford]]
- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]
- [[cs/dsa/adjacency-matrix|Adjacency Matrix]]
- [[cs/networking/ospf-and-link-state-routing|OSPF and Link-State Routing]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 19: Shortest Paths III (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/73130e7e79d3ba645da93604e084d436_lec19.pdf . Backs the input and output description (an `n × n` matrix of shortest-path lengths), Bellman-Ford from every vertex costing `O(V²E)` and `Θ(n⁴)` on a dense graph, Dijkstra `|V|` times costing `O(VE + V² lg V)` for nonnegative weights, the matrix view where `+` maps to `min` and `·` maps to `+`, repeated squaring giving `Θ(n³ lg n)`, the diagonal check for negative-weight cycles, Floyd-Warshall at `Θ(n³)`, and Johnson's algorithm at `O(VE + V² lg V)`.
- Jeff Erickson, Algorithms, Chapter 9: All-Pairs Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/09-apsp.pdf . Backs Dijkstra from every vertex at `O(VE log V)` with a binary heap and `O(VE + V² log V)` with a Fibonacci heap, Bellman-Ford from every vertex at `O(V²E)`, the warning that increasing all edge weights by the same amount does not work because paths with more edges get longer faster, the point that fast matrix multiplication algorithms use subtraction and min has no inverse, the fast methods for unweighted undirected graphs and small integer weights, and the statement that nobody knows how to do general-weight APSP in `O(V^2.999999)` time.
- Floyd-Warshall algorithm, Wikipedia. https://en.wikipedia.org/wiki/Floyd%E2%80%93Warshall_algorithm . Backs the predecessor matrix recording the vertex before the endpoint so paths can be rebuilt, the memory cost of storing full paths for every pair, a negative diagonal value revealing a negative cycle, and the guidance that Floyd-Warshall tends to win on dense graphs while Dijkstra dominates on sparse ones.
