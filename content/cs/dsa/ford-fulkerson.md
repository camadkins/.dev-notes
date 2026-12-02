---
title: "Ford-Fulkerson"
description: "Keep augmenting until no path is left. The result is a maximum flow, but the number of steps can depend on the size of the capacities."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Ford-Fulkerson Method
  - Ford-Fulkerson Algorithm
---

## Overview

**Ford-Fulkerson** finds a maximum flow by using [[cs/dsa/residual-networks-and-augmenting-paths|augmenting paths]] until none are left. It is often called a method because it does not say which path to choose. If it stops, the answer is correct. The path choices decide how long that takes, and with irrational capacities, whether it stops at all.

> [!note] The idea
> Being correct and being fast are separate questions here. The [[cs/dsa/max-flow-min-cut-theorem|max-flow min-cut theorem]] proves that the final flow is a maximum whatever paths were chosen. The running time depends on how many paths were needed, and poor choices can make that number as large as the flow value itself.

## The method

```
FORD-FULKERSON(G, s, t)
  for each edge (u, v) in G
      f(u, v) = 0
  while the residual network G_f has a path P from s to t
      F = smallest residual capacity on P
      for each edge (u, v) on P
          if (u, v) is an original edge
              f(u, v) = f(u, v) + F
          else
              f(v, u) = f(v, u) - F
  return f
```

This version assumes the [[cs/dsa/flow-networks|flow network]] has no opposing edge pairs. A [[cs/dsa/depth-first-search-algorithms|depth-first search]] is a common way to find `P`, but any search of the residual [[cs/dsa/graphs|graph]] works.

## Why it is correct

**Every step keeps the flow valid.** Augmenting follows both the capacity and conservation rules, which makes "`f` is a valid flow" a [[cs/dsa/loop-invariant|loop invariant]].

**Stopping means the flow is a maximum.** The loop ends only when there is no augmenting path, and the theorem says that makes `f` a maximum flow.

**With integer capacities, it stops.** Flows start at 0 and every bottleneck is a positive integer, so each step raises the value by at least 1. The value cannot go past the maximum, so the loop has to end.

The same reasoning gives the **integrality theorem**: if every capacity is an integer, some maximum flow uses an integer amount on every edge, and Ford-Fulkerson finds one. [[cs/dsa/bipartite-matching|Bipartite matching]] depends on this, because half an edge cannot be part of a matching.

## Complexity

Let `|f*|` be the maximum flow value, with integer capacities. There are at most `|f*|` steps. If every vertex is on some path from `s` to `t`, then `V = O(E)` and each search takes `O(E)`:

```
O(E · |f*|)
```

This is fine when the maximum flow is small. In general it is not polynomial in the size of the input, because `|f*|` is a number and writing a number `X` takes only about `log X` bits. Doubling the capacities adds one bit to each number but can double the number of steps.

> [!example] Two paths or two thousand
> Take `s→u`, `s→v`, `u→t` and `v→t`, each with capacity `X`, plus `u→v` with capacity 1. The maximum flow is `2X`.
>
> **Good choices.** `s→u→t` sends `X`, then `s→v→t` sends `X`. That takes 2 steps.
>
> **Bad choices.** Start with `s→u→v→t`, where `u→v` limits the flow to 1. Now `u→v` is full and its backward edge has capacity 1, so `s→v→u→t` also sends 1 and empties `u→v` again. Repeating the two paths adds 1 each time, for `2X` steps in total.
>
> With `X = 1000`, that is 2 steps against 2000 on the same five edges.

[[cs/dsa/edmonds-karp|Edmonds-Karp]] avoids this by always taking a path with the fewest edges. Here it picks the two-edge paths and never uses `u→v`.

## Capacity types

| Capacities         | Does it stop?                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| Integers           | Yes, after at most the maximum flow value in steps                                                          |
| Rational numbers   | Yes. Multiplying by a common denominator makes them integers, and the bound then uses the scaled flow value |
| Irrational numbers | It might not                                                                                                |

With irrational capacities, the steps can keep shrinking forever, and the total may not even approach the maximum. In a six-vertex example by Uri Zwick, a bad series of paths approaches `4 + √5`, about 6.24, while the true maximum is `2X + 1` for a large integer `X`.

Computers do not store irrational numbers exactly, but floating-point capacities can cause a similar problem. [[cs/standards/ieee-754-floating-point|Rounding]] can leave a tiny amount on an edge that should be full, and careless code may keep using it. Use integers where possible, scaling the capacities if needed.

## Pitfalls

> [!warning] O(E · |f*|) needs integer capacities
> The bound relies on every step adding at least 1. Fractional capacities have to be scaled to integers first, and the scaled maximum flow is the one that counts.

> [!warning] Searching only the original edges
> Without backward edges, the method becomes a greedy search that can stop too early. The theorem does not apply to it.

## Related Notes

- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]
- [[cs/dsa/max-flow-min-cut-theorem|Max-Flow Min-Cut Theorem]]
- [[cs/dsa/edmonds-karp|Edmonds-Karp]]
- [[cs/dsa/flow-networks|Flow Networks]]
- [[cs/dsa/bipartite-matching|Bipartite Matching]]
- [[cs/dsa/depth-first-search-algorithms|Depth-First Search]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/graph-theory|Graph Theory]]
- [[cs/standards/ieee-754-floating-point|IEEE 754 Floating Point]]

## Sources

- Jeff Erickson, Algorithms, Chapter 10: Maximum Flows & Minimum Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/10-maxflow.pdf . Backs the algorithm, the integrality theorem and its proof, the `O(E|f*|)` bound for integer capacities, the four-vertex worst case that takes a number of steps proportional to `X` and is exponential in the input size, stopping with rational capacities, Zwick's irrational example, and the floating-point warning.
- Ford-Fulkerson algorithm, Wikipedia. https://en.wikipedia.org/wiki/Ford%E2%80%93Fulkerson_algorithm . Backs calling it a method because the path search is not fully specified, and using breadth-first or depth-first search to find a path.
