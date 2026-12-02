---
title: "Edmonds-Karp"
description: "Ford-Fulkerson with breadth-first search. Always taking a path with the fewest edges limits the number of steps, whatever the capacities are."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Edmonds-Karp Algorithm
  - Shortest Augmenting Path
---

## Overview

[[cs/dsa/ford-fulkerson|Ford-Fulkerson]] can take as many steps as the flow value when it picks bad paths. **Edmonds-Karp** adds one rule: always augment along a path with the fewest edges. [[cs/dsa/breadth-first-search-algorithms|Breadth-first search]] on the residual network finds one.

> [!note] The idea
> Choosing the path with the fewest edges means no vertex ever gets closer to `s` in the residual network. Each step also removes at least one residual edge, and an edge can come back only after its starting vertex has moved at least 2 farther from `s`. Distances are limited by the number of vertices, so the number of steps is limited by the [[cs/dsa/graphs|graph]] and not by its capacities.

## The algorithm

1. Start with zero flow.
2. Run BFS from `s` on the [[cs/dsa/residual-networks-and-augmenting-paths|residual network]], treating every edge as length 1 and saving each vertex's parent.
3. If BFS does not reach `t`, stop. The flow is a maximum.
4. Otherwise, follow the parents back from `t`, find the bottleneck, and update both directions of every edge on the path. Go back to step 2.

"Shortest" means the fewest edges. Capacity only decides whether an edge is in the residual network, so a short path that carries 1 unit is chosen before a longer one that carries 100.

> [!example] A full run
> Capacities: `s→a` 8, `s→b` 5, `a→b` 4, `a→c` 5, `b→d` 7, `d→c` 3, `c→t` 6, `d→t` 6. BFS checks neighbors in alphabetical order.
>
> | Step | BFS path    | Edges | Residual capacities | Adds | Total |
> | ---- | ----------- | ----- | ------------------- | ---- | ----- |
> | 1    | s→a→c→t     | 3     | 8, 5, 6             | 5    | 5     |
> | 2    | s→b→d→t     | 3     | 5, 7, 6             | 5    | 10    |
> | 3    | s→a→b→d→t   | 4     | 3, 4, 2, 1          | 1    | 11    |
> | 4    | s→a→b→d→c→t | 5     | 2, 3, 1, 3, 1       | 1    | 12    |
>
> The path length goes 3, 3, 4, 5 and never gets shorter.
>
> After step 4, BFS reaches only `s`, `a` and `b`, because `a→c` and `b→d` are full. By the [[cs/dsa/max-flow-min-cut-theorem|max-flow min-cut theorem]], those two edges form a minimum cut with a capacity of 5 + 7 = 12, so a flow of 12 is a maximum.
>
> Final flow/capacity: `s→a` 7/8, `s→b` 5/5, `a→b` 2/4, `a→c` 5/5, `b→d` 7/7, `d→c` 1/3, `c→t` 6/6, `d→t` 6/6.

## Why the number of steps is limited

Let `level(v)` be the fewest edges from `s` to `v` in the current residual network. It is infinite if `v` cannot be reached.

**Levels never go down.** Augmenting adds a residual edge only by reversing an edge on the path. The path was shortest, so each of its edges went from one level to the next. Every new edge therefore points one level back toward `s`, and it cannot create a shorter route. The other changes only remove edges.

**An edge can disappear at most `V/2` times.** Suppose `u→v` disappears. It was on a shortest path, so `level(v) = level(u) + 1`. It comes back only when a later path uses `v→u`, and at that point `level(u) = level(v) + 1`. Levels never go down, so:

```
new level(u) = new level(v) + 1
             ≥ old level(v) + 1
             = old level(u) + 2
```

So `u` moves at least 2 farther away each time the edge leaves and comes back. A finite level is always less than `V`, so this can happen only `O(V)` times for each edge.

**Putting it together.** There are `O(E)` possible residual edges, and each disappears `O(V)` times. Every step makes its bottleneck edge disappear, so there are `O(VE)` steps.

## Complexity

| Part                        | Cost               |
| --------------------------- | ------------------ |
| Steps                       | `O(VE)`            |
| BFS and update in each step | `O(V + E)`         |
| **Total**                   | **`O(VE(V + E))`** |

If every vertex can be reached from `s`, then `E ≥ V - 1` and the total is `O(VE²)`. The capacities are not part of the bound, so it holds even when they are irrational, assuming exact arithmetic with constant-time operations.

The `O(E · |f*|)` bound from Ford-Fulkerson still applies when capacities are integers, because Edmonds-Karp is one version of it. When the maximum flow is small, that can be the better bound.

## Other choices

- **Widest path:** Edmonds and Karp also studied choosing the path with the largest bottleneck. With integer capacities, it takes `O(E² log E · log|f*|)` time. That is polynomial in the input size, but it still depends on the flow value.
- **Dinitz's algorithm:** It also uses shortest paths, with extra bookkeeping that lowers the time to `O(V²E)`. Yefim Dinitz published in 1970, and Edmonds and Karp published independently in 1972.

## Pitfalls

> [!warning] Fewest edges, not least capacity
> Do not run [[cs/dsa/dijkstras-algorithm|Dijkstra's algorithm]] with capacities as edge lengths. Capacity limits how much can be sent, and it is not a distance.

> [!warning] Run BFS again after each step
> Each step changes the residual network. A saved parent tree can include a full edge or miss a backward edge that just appeared.

## Related Notes

- [[cs/dsa/ford-fulkerson|Ford-Fulkerson]]
- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]
- [[cs/dsa/max-flow-min-cut-theorem|Max-Flow Min-Cut Theorem]]
- [[cs/dsa/flow-networks|Flow Networks]]
- [[cs/dsa/breadth-first-search-algorithms|Breadth-First Search]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/graph-theory|Graph Theory]]

## Sources

- Jeff Erickson, Algorithms, Chapter 10: Maximum Flows & Minimum Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/10-maxflow.pdf . Backs the fewest-edges rule, the proofs that levels never go down and that each edge disappears at most `V/2` times, the resulting `O(VE²)` bound, and the widest-path rule with its `O(E² log E log|f*|)` bound for integer capacities.
- Maximum flow: Ford-Fulkerson and Edmonds-Karp, cp-algorithms. https://cp-algorithms.com/graph/edmonds_karp.html . Backs Edmonds-Karp as Ford-Fulkerson with BFS, and its `O(VE²)` bound even with irrational capacities.
- Edmonds-Karp algorithm, Wikipedia. https://en.wikipedia.org/wiki/Edmonds%E2%80%93Karp_algorithm . Backs the 1970 and 1972 publications and the `O(V²E)` running time of Dinitz's algorithm.
