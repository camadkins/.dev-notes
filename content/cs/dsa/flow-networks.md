---
title: "Flow Networks"
description: "A directed graph with capacities, a source and a sink, and the two rules that decide whether a flow is valid."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Flow Network
  - Maximum Flow Problem
  - Max Flow
---

## Overview

A shortest path asks for the cheapest single route through a [[cs/dsa/graphs|graph]]. A flow asks how much can move through the whole graph at once, using every route together. Pipes, rail lines and network links all fit: each connection has a limit, and nothing is stored along the way.

> [!note] The idea
> A **flow network** is a directed graph where every edge `(u, v)` has a capacity `c(u, v) ≥ 0`, with one **source** `s` and one **sink** `t`. A flow gives every edge an amount. It is valid when no edge goes over its capacity and every vertex other than `s` and `t` sends out exactly what it takes in. The **maximum flow problem** asks for a valid flow that moves as much as possible from `s` to `t`.

## The two rules

**Capacity.** For every edge, `0 ≤ f(u, v) ≤ c(u, v)`. An edge with `f = c` is **saturated**.

**Conservation.** For every vertex `v` other than `s` and `t`, the total flow in equals the total flow out:

```
Σ f(u, v) = Σ f(v, w)
```

Capacity is checked one edge at a time. Conservation is checked one vertex at a time, and it connects the choices: raising the flow on one edge means changing others to keep the next vertex balanced.

## The value of a flow

The value `|f|` is the **net** flow out of the source:

```
|f| = Σ f(s, v) - Σ f(v, s)
```

The subtraction matters when edges enter `s`, because flow that leaves and comes back has not been delivered. The same number is the net flow into `t`. Every edge's flow leaves one vertex and enters another, so net outflow summed over all vertices is zero. Conservation makes every middle vertex contribute zero, so what `s` sends must be what `t` receives.

> [!example] Checking a flow
> Each edge is written as flow/capacity.
>
> | Edge | f/c | Edge | f/c |
> | ---- | --- | ---- | --- |
> | s→a  | 5/8 | b→d  | 5/7 |
> | s→b  | 4/5 | d→c  | 1/3 |
> | a→b  | 1/4 | c→t  | 5/6 |
> | a→c  | 4/5 | d→t  | 4/6 |
>
> No edge is over capacity. Conservation, in = out:
>
> - `a`: 5 = 1 + 4
> - `b`: 4 + 1 = 5
> - `c`: 4 + 1 = 5
> - `d`: 5 = 1 + 4
>
> The flow is valid. Its value is 5 + 4 = 9 leaving `s`, and 5 + 4 = 9 arriving at `t`. It is not the maximum. [[cs/dsa/edmonds-karp|Edmonds-Karp]] reaches 12 on this same network.

## Making a problem fit

The definition allows one source, one sink and limits on edges only. Common variations reduce to it.

| Problem                             | Change                                                                                                                                               |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Several sources or sinks            | Add a supersource with an infinite-capacity edge to each source, and a supersink with one from each sink                                             |
| Edges both ways between `u` and `v` | Split one of them with a new vertex `x`: replace `u→v` with `u→x→v`, giving both new edges the original capacity                                     |
| A limit on a vertex                 | Split `v` into `v_in` and `v_out`, joined by an edge with the vertex's capacity. Edges into `v` now enter `v_in`, and edges out of `v` leave `v_out` |

Splitting one edge of an opposing pair leaves the maximum flow unchanged. It keeps the [[cs/dsa/residual-networks-and-augmenting-paths|residual network]] simple: between two vertices, one direction is real capacity and the other is only flow that can be undone. An implementation can also keep opposing edges as separate records, each with its own reverse edge.

## Representation

Flow algorithms keep checking how much room is left on an edge and on its reverse. In an [[cs/dsa/graph-representations|adjacency list]], each edge record stores its remaining capacity and a reference to its reverse record, so both can be updated in constant time. A capacity matrix also gives constant-time updates, but it uses `O(V²)` space.

## Pitfalls

> [!warning] Capacity is not flow
> A capacity is a limit and a flow is an amount. Adding up the capacities out of `s` gives an upper bound on the answer, not the answer. In the example that sum is 13, but the maximum is 12.

> [!warning] Cycles are allowed
> Flow can go around a cycle and still satisfy both rules without adding anything to the value. Some maximum flow always has no flow cycles, but an algorithm may return one that does.

## Related Notes

- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]
- [[cs/dsa/max-flow-min-cut-theorem|Max-Flow Min-Cut Theorem]]
- [[cs/dsa/ford-fulkerson|Ford-Fulkerson]]
- [[cs/dsa/bipartite-matching|Bipartite Matching]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/dsa/graph-representations|Graph Representations]]
- [[cs/math/graph-theory|Graph Theory]]

## Sources

- Jeff Erickson, Algorithms, Chapter 10: Maximum Flows & Minimum Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/10-maxflow.pdf . Backs the conservation constraint, the value as net flow out of `s` and the proof that it equals net flow into `t`, feasibility as `0 ≤ f(e) ≤ c(e)`, saturated edges, subdividing an edge to remove opposing pairs without changing the maximum flow, and the existence of an acyclic maximum flow.
- Jeff Erickson, Algorithms, Chapter 11: Applications of Flows and Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/11-maxflowapps.pdf . Backs the vertex-capacity reduction that splits `v` into `v_in` and `v_out`.
- Maximum flow problem, Wikipedia. https://en.wikipedia.org/wiki/Maximum_flow_problem . Backs joining several sources and sinks to a supersource and supersink with infinite-capacity edges.
