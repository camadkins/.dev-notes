---
title: "Traveling Salesman Problem"
description: "TSP is NP-complete by reduction from HAM-CYCLE, and a minimum spanning tree gives a 2-approximation only when the triangle inequality holds."
draft: false
comments: true
tags:
  - cs
  - dsa
  - np-completeness
  - approximation
date: 2026-12-03
updated:
aliases:
  - TSP
  - Travelling Salesman Problem
  - Metric TSP
---

## Overview

A courier has to visit `n` cities once each and return home, and wants the shortest total distance. Checking a proposed route is just adding up its legs. Finding the shortest one means choosing among an enormous number of routes. Two facts organize everything about the problem. It is NP-hard because [[cs/dsa/hamiltonian-cycle|HAM-CYCLE]] hides inside it. And what you can do about that hardness depends sharply on whether distances behave like real distances.

> [!note] The idea
> **TSP** takes a complete graph with a cost `c(u, v)` on every pair of vertices and asks for a **tour**, a Hamiltonian cycle, of minimum total cost. Its decision version, "is there a tour of cost at most `k`?", is NP-complete, by reduction from HAM-CYCLE with edge costs 0 and 1 and budget `k = 0`. If costs obey the **triangle inequality**, a [[cs/dsa/minimum-spanning-trees-kruskal-prim|minimum spanning tree]] yields a tour at most twice the optimum, written `OPT`. Without the triangle inequality, no polynomial-time algorithm achieves any constant ratio unless `P = NP`.

## The problem

The input is a complete graph on `V`, with `n = |V|` and a symmetric cost `c(u, v) ≥ 0`. A **tour** visits every vertex once and returns to the start, and its cost is the sum of its `n` edge costs. The goal is the cheapest tour. A symmetric instance has `(n - 1)! / 2` distinct tours, since a starting point and a direction do not change a tour. Brute force over that many tours is hopeless beyond small `n`. A classic exact method, the Held-Karp dynamic program, takes `O(n^2 2^n)` time, still exponential. [[cs/dsa/branch-and-bound|Branch and bound]] prunes routes already costlier than the best found, which helps in practice without changing the worst case.

## Why TSP is NP-complete

**In NP.** The decision version fixes a budget `k`. A certificate is an ordering of the cities, and the verifier checks it is a permutation and adds up `n` costs, which is polynomial.

**NP-hard.** The reduction from HAM-CYCLE gives each edge of `G = (V, E)` cost 0, each non-edge cost 1, and sets the budget to `k = 0`. A tour of cost 0 uses only edges of `G`, so it is a Hamiltonian cycle in `G`, and the converse is immediate. The [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]] note proves this in full and traces it on a small graph. The rest of this note builds on the map, using the graphs `G1` (edges `AB, BC, CD, DE, EA, BD`, which has the Hamiltonian cycle `A, B, C, D, E`) and `G2` (edges `AB, BC, CD, DE, BD, AC`, which has none) from the [[cs/dsa/hamiltonian-cycle|HAM-CYCLE]] note. Under the 0 and 1 map their optimal tours cost 0 and 1, so the budget 0 separates them.

The same reduction works with costs 1 for edges and 2 for non-edges and budget `k = n`. Any three costs drawn from 1 and 2 satisfy the triangle inequality, which matters below.

## Approximating with the triangle inequality

The cost function is **metric** when for every three vertices `c(u, w) ≤ c(u, v) + c(v, w)`: going directly never costs more than going through a detour. Straight-line distance between points in the plane satisfies it. The 0 and 1 costs above do not: in `G1`, `c(A, C) = 1` but `c(A, B) + c(B, C) = 0`.

For metric instances there is a simple algorithm:

1. Pick a root vertex `r`.
2. Compute a minimum spanning tree `M` of the complete graph, for example with Prim's algorithm.
3. Walk `M` in preorder from `r` and list vertices in the order they are first reached.
4. Return that list as the tour `H`, closing it back to `r`.

Prim's algorithm with a simple array search runs in `O(n^2)` time on `n` vertices, and the preorder walk is linear in the tree, so the whole algorithm is `O(n^2)`.

**Why the cost is at most `2·OPT`.** Three facts chain together.

- `c(M) ≤ OPT`. Delete any one edge from an optimal tour and what is left is a spanning tree, so the minimum spanning tree costs no more than the optimal tour.
- Walking all the way around `M`, down each edge and back up, crosses every tree edge twice, so that full walk costs `2·c(M)`.
- The tour `H` is that walk with repeated vertices skipped. Each skip replaces a stretch of the walk with one direct edge, and by the triangle inequality the direct edge costs no more than the stretch it replaces. So `c(H) ≤ 2·c(M)`.

Together: `c(H) ≤ 2·c(M) ≤ 2·OPT`. Keeping only the first visit to each vertex in the walk gives exactly the preorder order.

> [!example] The MST tour on six points
> Six points in the plane with straight-line costs: `A(3,2)`, `B(0,0)`, `C(2,2)`, `D(2,1)`, `E(0,3)`, `F(0,2)`. Root at `A`.
>
> **Tree `M`.** Edges `AC = 1`, `CD = 1`, `EF = 1`, `BF = 2`, `CF = 2`, so `c(M) = 7`. Vertex `C` touches `A, D, F`, and `F` touches `E, B, C`.
>
> **Preorder walk.** From `A`, visiting children in alphabetical order: `A, C, D, F, B, E`. The full walk around the tree is `A C D C F B F E F C A`, which costs `2·7 = 14`.
>
> **The tour `H`.** `A, C, D, F, B, E, A` with legs `AC = 1`, `CD = 1`, `DF = sqrt(5) = 2.24`, `FB = 2`, `BE = 3`, `EA = sqrt(10) = 3.16`. Total `c(H) = 12.40`.
>
> **The optimum.** Checking all `5! = 120` orderings from `A` (60 distinct tours) gives `OPT = 9.89`, achieved by `A, C, E, F, B, D, A` with legs `1, 2.24, 1, 2, 2.24, 1.41`.
>
> The chain holds: `c(M) = 7 ≤ OPT = 9.89 ≤ c(H) = 12.40 ≤ 14 = 2·c(M) ≤ 2·OPT = 19.77`. Here `c(H) / OPT = 1.25`, well inside the worst-case 2.

A refined method, Christofides' algorithm, reaches a ratio of 3/2 on metric instances by adding a minimum-cost perfect matching on the odd-degree vertices of the tree instead of doubling every edge. The [[cs/dsa/approximation-algorithms|approximation algorithms]] note defines the approximation ratio, and the [[cs/dsa/approximation-schemes-ptas-and-fptas|approximation schemes]] note covers how far ratios can be pushed for problems that allow it.

## Without the triangle inequality: no constant ratio

The reduction from HAM-CYCLE can be made to say something stronger. Fix any ratio `ρ ≥ 1` and suppose a polynomial-time `ρ`-approximation algorithm existed for general TSP. Given `G`, build a complete instance with `c(u, v) = 1` on edges of `G` and `c(u, v) = ρn + 1` on non-edges.

- If `G` has a Hamiltonian cycle, `OPT = n`, so the algorithm returns a tour of cost at most `ρn`.
- If `G` has none, every tour uses at least one non-edge, so every tour costs at least `(n - 1) + ρn + 1 = ρn + n`, which exceeds `ρn`.

So running the algorithm and comparing its cost to `ρn` decides HAM-CYCLE in polynomial time. That is impossible unless `P = NP`. The inflated non-edge cost is the entire trick: the gap between yes and no instances is made wider than any ratio the algorithm may be off by.

> [!example] The gap on the small graphs
> Take `ρ = 2` and `n = 5`, so non-edges cost `ρn + 1 = 11` and the threshold is `ρn = 10`. On `G1` the best tour costs 5, at most 10, so the algorithm must answer yes. On `G2` the best tour costs `4 · 1 + 11 = 15`, which exceeds 10, so the algorithm cannot return anything cheaper than 15 and the comparison says no.

This is also why the triangle inequality changes everything. A non-edge cost of `ρn + 1` is far larger than 2, which is what going around a missing edge through one other vertex would cost, so these instances break the triangle inequality. With costs 1 and 2, every instance obeys it, but the gap between a yes and a no instance shrinks to a single unit, too small to rule out a constant ratio. That is why metric TSP is still NP-hard yet admits the 2-approximation above.

## Pitfalls

> [!warning] The 2 is a ceiling, not a typical result
> The bound says `c(H) ≤ 2·OPT` on every metric instance. The six-point example landed at 1.25. The bound is a guarantee about cost only, and `H` is generally not the optimal tour.

> [!warning] Preorder needs the metric assumption at the shortcut step
> The tree and the doubled walk need no assumption. Only the skipping of repeated vertices does. On a non-metric instance the direct edge `H` uses can cost far more than the stretch it replaces, and then `c(H) ≤ 2·c(M)` fails.

> [!warning] Euclidean is one metric case, not the only one
> Points in the plane satisfy the triangle inequality, which makes the six-point example metric. The guarantee covers every cost function satisfying the inequality, not only straight-line distances.

The big picture in one line: TSP is NP-hard because it contains HAM-CYCLE with costs 0 and 1, a minimum-spanning-tree walk is within a factor of 2 of the optimum when costs satisfy the triangle inequality, and without that inequality no constant factor is achievable unless `P = NP`.

## Related Notes

- [[cs/dsa/hamiltonian-cycle|Hamiltonian Cycle]] - the problem TSP is proved hard from
- [[cs/dsa/minimum-spanning-trees-kruskal-prim|Minimum Spanning Trees]] - the tree the 2-approximation is built on
- [[cs/math/graph-theory|Graph Theory]] - Hamilton circuits and complete graphs
- [[cs/dsa/branch-and-bound|Branch and Bound]] - the pruned exact search often used on TSP
- [[cs/dsa/approximation-algorithms|Approximation Algorithms]] - the ratio and the other classic examples
- [[cs/dsa/approximation-schemes-ptas-and-fptas|Approximation Schemes (PTAS and FPTAS)]] - how close a ratio can get to 1
- [[cs/dsa/np-completeness|NP-Completeness]] - the framework for the hardness half
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]] - the technique used in both directions of this note
- [[cs/dsa/p-and-np|P and NP]] - why the "unless P = NP" qualifier appears

## Sources

- David P. Williamson and David B. Shmoys, The Design of Approximation Algorithms. https://www.designofapproxalgs.com/book.pdf . Backs the TSP definition and tour representation, the reduction from Hamiltonian cycle with edge cost 1 and inflated non-edge cost, the theorem that no approximation ratio is achievable for general TSP unless `P = NP`, the metric (triangle inequality) restriction and that it rules out that reduction while non-edges of cost at most 2 keep it, the double-tree algorithm (minimum spanning tree, double every edge, Eulerian traversal, skip repeated cities) and its factor 2 guarantee via shortcutting, and that the minimum spanning tree costs at most the optimal tour.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the NP-hardness of TSP and NP-completeness of its decision version, Karp's 1972 result on Hamiltonian cycle, the Held-Karp `O(n^2 2^n)` bound, the `(n - 1)! / 2` count of tours in a symmetric instance, the metric TSP definition, and the 3/2 Christofides bound.
- Prim's algorithm, Wikipedia. https://en.wikipedia.org/wiki/Prim%27s_algorithm . Backs the `O(|V|^2)` running time of the simple array-based implementation.
- Christofides algorithm, Wikipedia. https://en.wikipedia.org/wiki/Christofides_algorithm . Backs the triangle inequality for metric instances, the 3/2 guarantee, and that shortcutting does not increase weight under the triangle inequality.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs that TSP is NP-hard by the observation that giving every edge weight 1 reduces the Hamiltonian cycle question to it, and that TSP stays NP-hard when weights are only 1 or 2.
