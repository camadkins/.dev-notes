---
title: "Residual Networks and Augmenting Paths"
description: "How a flow algorithm tracks the room it has left and undoes earlier choices by sending flow backward."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Residual Network
  - Residual Graph
  - Augmenting Path
  - Residual Capacity
---

## Overview

A simple way to build a flow is to find a path with spare capacity, fill it, and repeat. That [[cs/dsa/greedy-algorithms|greedy]] rule can get stuck below the maximum, because it never takes flow back. The **residual network** fixes this by adding edges that mean "undo".

> [!note] The idea
> For a flow `f`, the residual network `G_f` shows every change that is still possible. A forward edge means more flow can be added. A backward edge means flow already sent can be taken back. A path from `s` to `t` in `G_f` is an **augmenting path**, and using one always raises the value of the flow.

## Residual capacity

In a [[cs/dsa/flow-networks|flow network]] with no pair of opposing edges:

```
c_f(u, v) = c(u, v) - f(u, v)    if (u, v) is an edge    (room left)
            f(v, u)              if (v, u) is an edge    (flow that can be undone)
            0                    otherwise
```

`G_f` contains only pairs with `c_f > 0`. This gives each original edge three possible states:

| Flow on `u→v`     | Forward edge `u→v` in `G_f` | Backward edge `v→u` in `G_f` |
| ----------------- | --------------------------- | ---------------------------- |
| 0                 | `c`                         | none                         |
| between 0 and `c` | `c - f`                     | `f`                          |
| `c` (saturated)   | none                        | `c`                          |

Each original edge adds at most two residual edges, so `|E_f| ≤ 2|E|`, and searching `G_f` costs about the same as searching `G`.

## Augmenting

Let `P` be an augmenting path. Its **bottleneck** is the smallest residual capacity on it, `F = min c_f(u, v)`. For each edge `(u, v)` on `P`:

- If `(u, v)` is an original edge, add `F` to `f(u, v)`.
- Otherwise, `(v, u)` is the original edge, so subtract `F` from `f(v, u)`.

The result is still a valid flow. A forward step has at least `F` units of room, so it cannot go over capacity. A backward step has at least `F` units to undo, so it cannot go below zero. Conservation holds at each middle vertex because the changes to its inflow and outflow cancel out. For a simple path, only the first edge leaves `s`, so the value rises by exactly `F`.

## Why the backward edge is needed

In this network, every edge has capacity 1:

```
s→a   s→b   a→b   a→t   b→t
```

The maximum flow is 2, using `s→a→t` and `s→b→t`. Suppose the first path chosen is `s→a→b→t`. Now `s→a`, `a→b` and `b→t` are full. The only edge left out of `s` goes to `b`, and the only original edge out of `b` is full, so forward edges alone leave the flow stuck at 1. In the residual network, `b` can still reach `a`:

![A stuck flow beside the backward edge that frees it](cs/dsa/assets/residual-backward-edge.svg)

> [!example] Undoing a choice
> The residual network has the path `s→b→a→t`, with a bottleneck of 1. Apply it one edge at a time:
>
> | Step | Type     | Change                     |
> | ---- | -------- | -------------------------- |
> | s→b  | forward  | `f(s, b)` goes from 0 to 1 |
> | b→a  | backward | `f(a, b)` goes from 1 to 0 |
> | a→t  | forward  | `f(a, t)` goes from 0 to 1 |
>
> The flow now uses `s→a→t` and `s→b→t`, with a value of 2. Nothing physically moved from `b` to `a`. The unit that reached `b` from `a` now goes to `t` directly from `a`, and the new unit from `s` takes its place on `b→t`.

## When no path is left

If `t` cannot be reached from `s` in `G_f`, the flow is a maximum. The vertices that `s` can still reach form one side of a minimum cut, which is the key step in the proof of the [[cs/dsa/max-flow-min-cut-theorem|max-flow min-cut theorem]]. Any [[cs/dsa/graph-traversals-bfs-dfs|graph traversal]] can look for a path. The choice does not change whether a path exists, but it can change how many are needed, which is the difference between [[cs/dsa/ford-fulkerson|Ford-Fulkerson]] in general and [[cs/dsa/edmonds-karp|Edmonds-Karp]].

## Pitfalls

> [!warning] Update both directions
> Sending `F` along a residual edge lowers its residual capacity by `F` and raises the reverse edge's by `F`. Updating only the first one removes the ability to undo.

> [!warning] A backward edge is not a new connection
> Its capacity is the flow on the original edge. With no flow there is nothing to undo, so there is no backward edge.

## Related Notes

- [[cs/dsa/flow-networks|Flow Networks]]
- [[cs/dsa/max-flow-min-cut-theorem|Max-Flow Min-Cut Theorem]]
- [[cs/dsa/ford-fulkerson|Ford-Fulkerson]]
- [[cs/dsa/edmonds-karp|Edmonds-Karp]]
- [[cs/dsa/greedy-algorithms|Greedy Algorithms]]
- [[cs/dsa/graph-traversals-bfs-dfs|Graph Traversals (BFS & DFS)]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/graph-theory|Graph Theory]]

## Sources

- Jeff Erickson, Algorithms, Chapter 10: Maximum Flows & Minimum Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/10-maxflow.pdf . Backs the residual capacity definition, keeping only edges with positive residual capacity, the augmenting path and its bottleneck, the two update rules, the proof that the new flow is valid and larger, and the result that a flow with no augmenting path is a maximum.
- Maximum flow: Ford-Fulkerson and Edmonds-Karp, cp-algorithms. https://cp-algorithms.com/graph/edmonds_karp.html . Backs building the residual network from reversed edges and defining an augmenting path in it.
