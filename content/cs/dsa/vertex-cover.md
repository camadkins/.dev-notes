---
title: "Vertex Cover"
description: "What is left after removing a clique from the complement graph is a vertex cover, which makes the problem NP-complete, and a maximal matching gives a cover within twice the optimum."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
  - np-completeness
  - approximation
  - graphs
date: 2026-12-03
updated:
aliases:
  - Vertex Cover
  - VERTEX-COVER
  - Minimum Vertex Cover
  - Vertex Cover 2-Approximation
  - APPROX-VERTEX-COVER
  - Clique to Vertex Cover
---

## Overview

A **vertex cover** of a graph is a set of vertices that includes at least one endpoint of every edge. Think of the edges as corridors and the vertices as intersections: a cover is a set of intersections that watches every corridor. **VERTEX-COVER** asks, for a graph and a number `k`, whether some cover has at most `k` vertices.

Two things are true about this problem at once. It is NP-complete, by a short reduction from [[cs/dsa/clique-problem|CLIQUE]] using the complement graph. And its optimization form has a simple greedy algorithm that always returns a cover at most twice the minimum size, with a proof that never has to find the minimum.

> [!note] The idea
> The vertices of a clique in `G` have no edges between them in the complement graph `Ḡ`, so they are an independent set there, and what is **left over** in `Ḡ` after removing them is a vertex cover. So a graph `G` has a clique of size `k` exactly when its complement `Ḡ` has a vertex cover of size `|V| - k`. That gives the reduction. For the approximation, pick edges that share no endpoint until no edge is left and take both ends of each picked edge. The picked edges are disjoint, so any cover needs one vertex per picked edge, and the algorithm's cover has two per picked edge. Hence at most twice the best.

## Independent sets and covers are complements

An **independent set** is a set of vertices with no edge between any two of them. The key fact is:

> A set `I` is an independent set of `G` exactly when the remaining vertices `V \ I` form a vertex cover of `G`.

One direction: if `I` is independent, take any edge. Its two endpoints cannot both be in `I`, so at least one is in `V \ I`, and the edge is covered. The other direction: if `V \ I` covers every edge, no edge can have both endpoints outside the cover, so no edge has both endpoints in `I`. So the largest independent set and the smallest cover always add up to all the vertices: if the smallest cover has size `k`, the largest independent set has size `n - k`.

The second ingredient comes from the clique note. A clique in `G` is an independent set in the complement graph `Ḡ`. Chain the two facts: a clique `S` in `G` is independent in `Ḡ`, so `V \ S` is a vertex cover of `Ḡ`. Going the other way, the complement of a cover of `Ḡ` is a clique of `G`.

## The reduction from CLIQUE

Given a graph `G` and a number `k`, build `Ḡ` (same vertices, opposite edges) and ask for a vertex cover of size `|V| - k`. Then `G` has a `k`-clique exactly when `Ḡ` has a cover of size `|V| - k`, by the complement fact above. Building `Ḡ` means testing every pair, which is polynomial time. VERTEX-COVER is also in [[cs/dsa/p-and-np|NP]], since a proposed cover is checked by scanning the edges once. So VERTEX-COVER is NP-complete, and it was one of Karp's 21 original NP-complete problems.

Put the whole [[cs/dsa/polynomial-time-reductions|chain]] together. A 3-CNF formula `φ` with `m` clauses becomes a graph `G` with `3m` vertices, and `φ` is satisfiable exactly when `G` has an `m`-clique. Then `φ` is satisfiable exactly when `Ḡ` has a vertex cover of size `3m - m = 2m`.

> [!example] The three-clause formula, complemented
> The graph from the clique note had 9 vertices and 21 edges, with vertex 1 for `x1` in clause 1, vertex 5 for `x2` in clause 2, vertex 8 for `¬x3` in clause 3, and so on. Its complement `Ḡ` has the 15 pairs that were not edges:
>
> `1-2 1-3 2-3 | 4-5 4-6 5-6 | 7-8 7-9 8-9 | 1-4 4-9 2-7 5-7 3-6 6-8`
>
> The first nine are the pairs inside a clause (the three triangles), and the last six join complementary literals. With `k = 3`, the cover size to look for is `9 - 3 = 6`.
>
> Take the clique `{1, 5, 8}`. The vertices left over are `{2, 3, 4, 6, 7, 9}`. Check each of the 15 edges against that set: `1-2` has 2, `1-3` has 3, `1-4` has 4, `2-3` has 2, `2-7` has 2, `3-6` has 3, `4-5` has 4, `4-6` has 4, `4-9` has 4, `5-6` has 6, `5-7` has 7, `6-8` has 6, `7-8` has 7, `7-9` has 7, and `8-9` has 9. Every edge has an endpoint in the set, so it is a cover of size 6.
>
> A brute-force search finds that 6 is the smallest cover size, with 12 covers of that size. The 12 triangles in `G` correspond to them one for one, each by taking the leftover vertices. No cover of size 5 exists, which matches the fact that `G` has no 4-clique.

## The 2-approximation

Finding a smallest cover is NP-hard, but a cover that is only a bit too big is easy to build. This is an [[cs/dsa/approximation-algorithms|approximation algorithm]] with a guarantee: the cover it returns is never more than twice the minimum size.

**The algorithm.** Keep a set `C`, initially empty, and a list of remaining edges.

1. Pick any remaining edge `{u, v}`.
2. Add both `u` and `v` to `C`.
3. Delete every remaining edge that touches `u` or `v`.
4. Repeat until no edges remain, and return `C`.

The edges picked this way form a **maximal matching** `M`: a set of edges that share no endpoint and that cannot be extended by another edge. (A *maximal* matching cannot be extended, while a *maximum* one, like the matchings in [[cs/dsa/bipartite-matching|bipartite matching]], has the most possible edges. The algorithm needs only maximal.) It runs in polynomial time, with one pass over the edges.

**It returns a cover.** Suppose an edge `e` were not covered. Neither endpoint is in `C`, so no picked edge touched `e`, and `e` would still have been available at the end. Then `M ∪ {e}` would be a larger matching, which contradicts the fact that the algorithm only stops when no edge is left.

**It is within a factor of 2.** Let `OPT` be the size of a smallest cover. Each picked edge `{u, v}` must be covered by any cover, so every cover contains `u` or `v`. The picked edges share no endpoints, so these requirements are about different vertices, and every cover has at least `|M|` vertices:

```
|M| ≤ OPT
|C| = 2|M|
therefore |C| ≤ 2 · OPT
```

The proof never computes `OPT`. It finds something computable, the size of a matching, that is a lower bound on `OPT`, and shows the algorithm's answer is twice that lower bound.

> [!example] Running it on the example graph
> On `Ḡ` pick `1-2` first. Its endpoints go into `C`, and the edges `1-3`, `1-4`, `2-3` and `2-7` disappear. Pick `3-6` next, which removes `3-6`, `4-6`, `5-6` and `6-8`. Pick `4-5`, which removes `4-9` and `5-7`. Only `7-8`, `7-9` and `8-9` are left. Pick `7-8`, and that removes all three.
>
> The matching is `{1-2, 3-6, 4-5, 7-8}`, so `|M| = 4` and `C = {1, 2, 3, 4, 5, 6, 7, 8}`, with `|C| = 8`. The optimum is 6. The ratio is 8/6, about 1.33, inside the guarantee. The lower bound is also visible: `|M| = 4 ≤ 6`.

## The factor 2 can actually happen

On the path `a - b - c - d` the smallest cover is `{b, c}`, size 2. If the algorithm picks `a-b` and then `c-d`, it returns all four vertices, which is exactly twice the optimum. On the complete bipartite graph with three vertices on each side, every edge picked removes one vertex from each side, so the algorithm takes all 6 vertices while one side alone (3 vertices) is a cover. So the analysis of this particular algorithm cannot be tightened.

How far can any algorithm go? Under the Unique Games Conjecture, no polynomial-time algorithm achieves a constant factor better than 2. Without that assumption, Dinur and Safra showed in 2005 that a factor of 1.3606 cannot be reached for graphs of sufficiently large degree unless P = NP. Algorithms with a factor of `2 - Θ(1/√(log|V|))` are known, a slight improvement. The problem is APX-complete, which means no [[cs/dsa/approximation-schemes-ptas-and-fptas|polynomial-time approximation scheme]] exists for it unless P = NP.

A second route to 2 comes from [[cs/math/linear-programming-and-duality|linear programming]]. Write the weighted problem as an integer program with one 0/1 variable `x_v` per vertex and the constraint `x_u + x_v ≥ 1` for each edge. Relax the 0/1 requirement to `0 ≤ x_v ≤ 1`. There is an optimal solution of the relaxation using only the values 0, 1/2 and 1, and rounding the vertices with `x_v ≥ 1/2` up to 1 gives a cover within a factor 2.

## Pitfalls

> [!warning] Approximating the cover does not approximate the clique
> The reduction maps size `k` to `|V| - k`, so a cover that is off by a factor of 2 can turn into a meaningless clique. In the example, the optimum cover has 6 vertices and the algorithm returns 8. Reading the leftover `9 - 8 = 1` vertex as an independent set (or clique in `G`) gives a set of size 1 when the best is 3. The guarantee is for the covering problem only, and reductions preserve yes or no answers, not approximation quality.

> [!warning] Picking a smart edge does not matter for the guarantee
> The proof works for any maximal matching, so the order of edge picking does not change the factor of 2. It changes the actual cover. The path example shows two orders: pick `b-c` first and the algorithm returns `{b, c}`, which is optimal.

## Where it leads

Vertex cover is itself the starting point of further reductions, to the [[cs/dsa/hamiltonian-cycle|Hamiltonian cycle]] problem in directed graphs and to [[cs/dsa/subset-sum|Subset Sum]]. It is also the special case of [[cs/dsa/set-cover|set cover]] in which the elements are edges and each set is the edges at one vertex, so every element lies in exactly two sets. The [[cs/dsa/traveling-salesman-problem|traveling salesman problem]] is another hard graph problem in this family.

## Related Notes

- [[cs/math/graph-theory|Graph Theory]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/linear-programming-and-duality|Linear Programming and Duality]]
- [[cs/dsa/clique-problem|Clique Problem]]
- [[cs/dsa/three-cnf-sat|3-CNF-SAT]]
- [[cs/dsa/bipartite-matching|Bipartite Matching]]
- [[cs/dsa/approximation-algorithms|Approximation Algorithms]]
- [[cs/dsa/approximation-schemes-ptas-and-fptas|Approximation Schemes (PTAS and FPTAS)]]
- [[cs/dsa/set-cover|Set Cover]]
- [[cs/dsa/hamiltonian-cycle|Hamiltonian Cycle]]
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]
- [[cs/dsa/subset-sum|Subset Sum]]
- [[cs/dsa/np-completeness|NP-Completeness]]

## Sources

- Vertex cover, Wikipedia. https://en.wikipedia.org/wiki/Vertex_cover . Backs the definition of a vertex cover, NP-completeness as one of Karp's 21 problems, a set being a cover exactly when its complement is independent, the maximal-matching 2-approximation with both correctness and the factor-2 argument, the 2 minus Theta of 1 over the square root of the log of the vertex count algorithm, the Unique Games Conjecture bound, Dinur and Safra's 1.3606 (2005), APX-completeness and no PTAS unless P = NP, and the linear programming relaxation with half-integral optimum and factor 2.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the complement graph definition, independent sets in a graph being cliques in its complement, an independent set being the complement of a vertex cover so the sizes add to the vertex count, and the reductions from vertex cover to directed Hamiltonian cycle and to Subset Sum.
- Clique problem, Wikipedia. https://en.wikipedia.org/wiki/Clique_problem . Backs a clique in a graph being an independent set in its complement.
- Karp's 21 NP-complete problems, Wikipedia. https://en.wikipedia.org/wiki/Karp%27s_21_NP-complete_problems . Backs vertex cover appearing in Karp's list below clique, in the direction of the reductions.
