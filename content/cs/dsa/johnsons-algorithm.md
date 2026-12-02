---
title: Johnson's Algorithm
description: All-pairs shortest paths on sparse graphs with negative edges, by reweighting every edge with vertex potentials so Dijkstra can run from each vertex.
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-10-28
updated:
aliases:
  - Johnson
  - Johnson Reweighting
  - Edge Reweighting
---

## Overview

[[cs/dsa/dijkstras-algorithm|Dijkstra's algorithm]] run from every vertex is the fastest way to solve [[cs/dsa/all-pairs-shortest-paths|all-pairs shortest paths]] on a sparse graph, but it breaks on negative edges. [[cs/dsa/floyd-warshall|Floyd-Warshall]] accepts negative edges but costs `O(V³)` no matter how few edges there are. **Johnson's algorithm** gets both: it rewrites the edge weights so that none are negative and no shortest path changes, then runs Dijkstra from every vertex and corrects the answers at the end.

> [!note] The idea
> Give every vertex a number `h(v)`, a potential. Replace each edge weight `w(u, v)` with `ŵ(u, v) = w(u, v) + h(u) - h(v)`. For any path, the potentials telescope away and leave only a fixed correction that depends on the endpoints, so every path between the same two vertices shifts by the same amount and the shortest one stays the shortest. Choose `h` so that every `ŵ` is nonnegative, and Dijkstra applies.

## Why adding a constant fails

The tempting repair for negative edges is to add the size of the most negative edge to every weight. It does not work, because it penalizes paths in proportion to how many edges they have.

Take a path `a → b → c → d` with weights `2, -3, 2` (total 1) and a direct edge `a → d` of weight 5. The multi-edge path is shorter. Add 3 to every edge: the long path becomes `5, 0, 5` (total 10) and the direct edge becomes 8. Now the direct edge wins. A path with three edges gained 9 while the one-edge path gained 3, so the shortest path changed.

A per-vertex potential is different because the amount added to a path depends only on where it starts and ends, not on how long it is.

## Why reweighting preserves shortest paths

Let `p = v1 → v2 → ... → vk` be any path. Its reweighted length is

```
ŵ(p) = Σ [ w(vi, vi+1) + h(vi) - h(vi+1) ]
     = w(p) + h(v1) - h(vk)
```

Each interior `h(vi)` appears once with a plus (leaving the vertex) and once with a minus (entering it), so all of them cancel. What remains is `w(p)` plus a term that depends on the two endpoints only. Every path from `u` to `v` is shifted by the same `h(u) - h(v)`, so the ordering among them is unchanged, and

```
δ̂(u, v) = δ(u, v) + h(u) - h(v)
```

The same cancellation applies around a cycle, where the start and end vertex are the same and the correction is `h(v) - h(v) = 0`. So reweighting never creates or removes a negative cycle.

## Choosing the potentials

We need `ŵ(u, v) ≥ 0` for every edge, which rearranges to

```
h(v) - h(u) ≤ w(u, v)
```

That is a [[cs/dsa/difference-constraints|system of difference constraints]], one per edge, and the note on that topic solves it directly: add a new vertex `s` with a zero-weight edge to every vertex, run [[cs/dsa/bellman-ford|Bellman-Ford]] from `s`, and set `h(v) = δ(s, v)`. Shortest distances obey the triangle inequality `δ(s, v) ≤ δ(s, u) + w(u, v)`, which is exactly the constraint above, so every reweighted edge comes out nonnegative.

Bellman-Ford halts with no tense edge left, so no reweighted edge is negative. If the graph has a negative cycle, the constraint system has no solution and Bellman-Ford reports it. Johnson's algorithm stops there, which is the right outcome since shortest paths are not defined.

## The algorithm

1. Add a vertex `s` with a zero-weight edge to every vertex.
2. Run Bellman-Ford from `s`. If it reports a negative cycle, abort. Otherwise set `h(v) = δ(s, v)`.
3. Reweight: `ŵ(u, v) = w(u, v) + h(u) - h(v)`. Remove `s`.
4. Run Dijkstra from every vertex `u` on `ŵ`, giving `δ̂(u, v)`.
5. Convert back: `δ(u, v) = δ̂(u, v) - h(u) + h(v)`.

> [!example] Five edges, one negative
> Vertices `a, b, c, d`. Edges: `a→b` 2, `a→d` 5, `b→c` -3, `c→d` 2, `d→b` 2. The only cycle is `b → c → d → b`, with weight -3 + 2 + 2 = 1, so there is no negative cycle.
>
> **Potentials.** From `s`, every vertex starts at 0. The edge `b→c` gives `c` the value -3, then `c→d` gives `d` the value -1. Nothing else improves: `a` has no incoming edge, `d→b` offers `-1 + 2 = 1`, which is not below 0. So `h = (a: 0, b: 0, c: -3, d: -1)`.
>
> **Reweight** with `ŵ = w + h(u) - h(v)`:
>
> | Edge | Calculation | ŵ |
> |---|---|---|
> | a→b | 2 + 0 - 0 | 2 |
> | a→d | 5 + 0 - (-1) | 6 |
> | b→c | -3 + 0 - (-3) | 0 |
> | c→d | 2 + (-3) - (-1) | 0 |
> | d→b | 2 + (-1) - 0 | 1 |
>
> All five are nonnegative.
>
> **Dijkstra from `a`** on `ŵ`: `b` is 2, then `c` is 2 (through `b`, cost 0), then `d` is 2 (through `c`, cost 0, beating the direct 6). So `δ̂(a, ·) = (b: 2, c: 2, d: 2)`.
>
> **Convert** with `δ(a, v) = δ̂(a, v) - h(a) + h(v)`, where `h(a) = 0`:
>
> - `δ(a, b) = 2 - 0 + 0 = 2`
> - `δ(a, c) = 2 - 0 + (-3) = -1`
> - `δ(a, d) = 2 - 0 + (-1) = 1`
>
> Check against the original graph: `a→b` is 2, `a→b→c` is 2 - 3 = -1, `a→b→c→d` is -1 + 2 = 1, and the direct edge to `d` is 5. All three match.
>
> One more, from `c`: on `ŵ`, `c→d` costs 0 and `d→b` costs 1, so `δ̂(c, d) = 0` and `δ̂(c, b) = 1`. Converting with `h(c) = -3`: `δ(c, d) = 0 + 3 + (-1) = 2` and `δ(c, b) = 1 + 3 + 0 = 4`. The original path `c→d→b` is 2 + 2 = 4.

## Complexity

| Phase | Cost |
|---|---|
| Bellman-Ford from `s` | `O(VE)` |
| Dijkstra from each of `V` vertices, Fibonacci heap | `O(V(E + V log V)) = O(VE + V² log V)` |
| Convert `V²` distances back | `O(V²)` |
| **Total** | **`O(V² log V + VE)`** |

With a binary heap the Dijkstra phase is `O(VE log V)`. The Bellman-Ford phase never dominates, since it is `O(VE)`, a factor already paid by the Dijkstra phase.

On a sparse graph `E` is close to `V`, so the total is about `O(V² log V)`, well under Floyd-Warshall's `V³`. On a dense graph `E` is close to `V²`, the bound becomes `O(V³)`, and Floyd-Warshall's simpler loop usually wins on constant factors. Johnson's algorithm is the answer when the graph is sparse and has at least one negative edge.

## Pitfalls

> [!warning] Convert the answers back
> Distances from the Dijkstra phase are for the reweighted graph. Skipping step 5 returns numbers that look reasonable and are wrong by `h(v) - h(u)`.

> [!warning] A negative cycle is not a negative edge
> A graph with negative edges but no negative cycle is the intended input. If the Bellman-Ford phase reports a cycle, there is nothing to repair, and the algorithm should return an error instead of distances.

## Related Notes

- [[cs/dsa/all-pairs-shortest-paths|All-Pairs Shortest Paths]]
- [[cs/dsa/bellman-ford|Bellman-Ford]]
- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]
- [[cs/dsa/difference-constraints|Difference Constraints]]
- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/priority-queue|Priority Queue]]
- [[cs/networking/ospf-and-link-state-routing|OSPF and Link-State Routing]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 19: Shortest Paths III (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/73130e7e79d3ba645da93604e084d436_lec19.pdf . Backs the reweighting theorem `w_h(u, v) = w(u, v) + h(u) - h(v)` with all paths between two vertices shifted by the same amount and its telescoping proof, the corollary `δ_h(u, v) = δ(u, v) + h(u) - h(v)`, the observation that `w_h ≥ 0` is equivalent to `h(v) - h(u) ≤ w(u, v)`, solving those difference constraints with Bellman-Ford or detecting a negative-weight cycle, the three-step algorithm with Dijkstra from each vertex and the final conversion `δ(u, v) = δ_h(u, v) - h(u) + h(v)`, and the total `O(VE + V² lg V)`.
- Jeff Erickson, Algorithms, Chapter 9: All-Pairs Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/09-apsp.pdf . Backs the explanation that adding the same amount to every edge fails because paths with more edges get longer faster, the price-based reweighting `w'(u→v) = π(u) + w(u→v) - π(v)`, the new source with Bellman-Ford giving nonnegative weights because Bellman-Ford halted, aborting on a negative cycle, and the `O(VE log V)` total with a binary heap and `O(VE + V² log V)` with a Fibonacci heap.
- Johnson's algorithm, Wikipedia. https://en.wikipedia.org/wiki/Johnson%27s_algorithm . Backs the four-step description (new zero-weight source, Bellman-Ford, reweight, Dijkstra from each node and adjust back), termination on a detected negative cycle, the argument that no reweighted edge can be negative, the `O(|V|² log |V| + |V||E|)` bound with Fibonacci heaps, and its advantage over Floyd-Warshall on sparse graphs.
