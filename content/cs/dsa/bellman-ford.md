---
title: Bellman-Ford Algorithm
description: Single-source shortest paths that tolerate negative edge weights, by relaxing every edge V - 1 times and using one extra pass to detect a negative cycle.
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-10-12
updated:
aliases:
  - Bellman-Ford
  - Bellman–Ford
  - Bellman-Ford-Moore
---

## Overview

[[cs/dsa/dijkstras-algorithm|Dijkstra's algorithm]] is fast because it trusts one thing: the closest unfinished vertex can never get closer. One negative edge breaks that trust. **Bellman-Ford** gives up the cleverness and keeps the correctness. It [[cs/dsa/edge-relaxation|relaxes]] every edge in the graph, then does it again, `V - 1` times in total. It is slower, it handles negative weights, and it is the one single-source algorithm that can tell you the question had no answer.

> [!note] The idea
> A shortest path that visits no vertex twice has at most `V - 1` edges. Each full pass over the edges gets at least one more edge of every shortest path right. So `V - 1` passes are enough, and if anything can still be improved on pass `V`, the graph has a negative cycle reachable from the source.

## Pseudocode

```pseudo
function BELLMAN-FORD(G, w, s):
    for each vertex v:
        dist[v] = ∞
        pred[v] = NIL
    dist[s] = 0

    repeat |V| - 1 times:
        for each edge (u, v) in E:
            if dist[u] + w(u, v) < dist[v]:
                dist[v] = dist[u] + w(u, v)
                pred[v] = u

    for each edge (u, v) in E:
        if dist[u] + w(u, v) < dist[v]:
            return NEGATIVE-CYCLE
    return (dist, pred)
```

The edges can be scanned in any order, and the order can change from pass to pass. The count of passes is what the proof needs.

## Why V - 1 passes

Take any vertex `v` and a shortest path to it, `s = v0 → v1 → ... → vk = v`. The claim is that after pass `i`, `dist[vi]` is correct.

Before any pass, `dist[s] = 0` is already correct. Pass 1 relaxes every edge, including `v0 → v1`, and since `dist[v0]` is right, `dist[v1]` becomes right. Pass 2 relaxes `v1 → v2` with a correct `dist[v1]`, and so on down the path. This is an argument by [[cs/math/mathematical-induction|induction]] on the number of passes. With no negative cycles the path is simple, so `k` is at most `V - 1`, and that many passes reach the end of it.

A second way to say the same thing: after pass `i`, `dist[v]` is no worse than the shortest walk to `v` that uses at most `i` edges. That makes Bellman-Ford a [[cs/dsa/dynamic-programming|dynamic program]] over "shortest path with at most `i` edges," with the table collapsed into one array.

## Detecting a negative cycle

A cycle whose weights sum below zero has no shortest path through it, because one more lap is always cheaper. If such a cycle is reachable from the source, the distances never settle. The final scan checks for exactly that: an edge that is still tense after `V - 1` passes means some distance failed to converge, which can only happen with a reachable negative cycle.

The detection is useful on its own. Asking "is there a negative cycle" is the whole question when solving [[cs/dsa/difference-constraints|difference constraints]], where a negative cycle means the constraints contradict each other.

> [!example] A trace where the edge order is bad on purpose
> Four vertices `s, a, b, c`. Edges: `s→a` weight 4, `s→b` weight 5, `b→a` weight -3, `a→c` weight 2. Scan the edges each pass in this order: `(a,c)`, `(b,a)`, `(s,a)`, `(s,b)`.
>
> | After | s | a | b | c |
> |---|---|---|---|---|
> | init | 0 | ∞ | ∞ | ∞ |
> | pass 1 | 0 | 4 | 5 | ∞ |
> | pass 2 | 0 | 2 | 5 | 6 |
> | pass 3 | 0 | 2 | 5 | 4 |
>
> Pass 1 can only use the two edges out of `s`, because the first two edges scanned start at vertices that are still `∞`. Pass 2 finds `c` through the old value of `a`, then lowers `a` to 2 through `b`. Pass 3 pushes that improvement on to `c`. The shortest path to `c` is `s → b → a → c`, three edges, and it took three passes. The check pass finds nothing tense and the algorithm returns.
>
> Now add an edge `c→b` with weight -1. The cycle `b → a → c → b` sums to -3 + 2 - 1 = -2. Every pass lowers all three vertices again, the check pass finds a tense edge, and the algorithm reports a negative cycle.

## Complexity

Each pass looks at every edge once, which is `O(E)`. There are `V - 1` passes plus the check. **Time: `O(VE)`. Space: `O(V)`** for the two arrays.

Compare that to Dijkstra's `O((V + E) log V)` with a binary heap. On a graph with no negative edges, Dijkstra is the better choice. Bellman-Ford earns its cost only when negative weights are present, or when the negative cycle answer is what you came for.

## Variants

- **Early exit.** If a full pass relaxes nothing, no later pass will either, so stop. The worst case stays `O(VE)`, but a graph whose shortest paths are short finishes in far fewer passes.
- **Queue-based (Moore's version).** Only the edges out of a vertex whose distance just changed can be tense. Keeping those vertices in a queue skips the rest. Same worst case, usually much faster in practice.
- **Distributed.** Distance-vector routing protocols such as RIP run a distributed form of this algorithm. Each router knows only its neighbors' advertised distances and relaxes against them. Link-state protocols take the other road and run Dijkstra on a full map, as in [[cs/networking/ospf-and-link-state-routing|OSPF]].

## Choosing between the three

| Graph | Use | Time |
|---|---|---|
| No cycles at all | [[cs/dsa/shortest-paths-in-a-dag\|DAG shortest paths]] | `O(V + E)` |
| Cycles, no negative edges | [[cs/dsa/dijkstras-algorithm\|Dijkstra]] | `O((V + E) log V)` |
| Negative edges, or you need to detect a negative cycle | Bellman-Ford | `O(VE)` |

## Pitfalls

> [!warning] Reachable from the source
> The check only finds negative cycles the source can reach. A negative cycle in a part of the graph the source never touches goes unreported, and the distances it returns are still correct. To test a whole graph, add a new source with a zero-weight edge to every vertex and run from there.

> [!warning] Undirected graphs
> A single negative undirected edge is a negative cycle by itself, since you can cross it and come straight back. Bellman-Ford on an undirected graph with any negative edge will always report a cycle.

> [!warning] Infinity arithmetic
> Skip the relaxation when `dist[u]` is still `∞`. A large integer standing in for infinity plus a negative weight looks like an improvement and marks unreachable vertices as reachable.

## Related Notes

- [[cs/dsa/edge-relaxation|Edge Relaxation]]
- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]
- [[cs/dsa/shortest-paths-in-a-dag|Shortest Paths in a DAG]]
- [[cs/dsa/difference-constraints|Difference Constraints]]
- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/dynamic-programming|Dynamic Programming]]
- [[cs/networking/ospf-and-link-state-routing|OSPF and Link-State Routing]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 18: Shortest Paths II (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/512c0e7956cecb119d5478dc30255901_lec18.pdf . Backs the pseudocode shape (`|V| - 1` passes over all edges, then a check pass that reports a negative-weight cycle), the `O(VE)` running time, the correctness theorem that with no negative-weight cycles every `d[v]` equals the true distance afterward, the pass-by-pass proof along a shortest path with the fewest edges, the bound that a simple path has at most `|V| - 1` edges, and the corollary that a value failing to converge after `|V| - 1` passes means a negative-weight cycle reachable from the source.
- Jeff Erickson, Algorithms, Chapter 8: Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/08-sssp.pdf . Backs the lemma behind the dynamic programming reading (after `i` iterations, `dist(v)` is at most the length of the shortest walk to `v` with at most `i` edges), the `O(VE)` bound, the remark that Dijkstra is faster when all weights are non-negative, and Moore's queue-based version having the same `O(VE)` worst case.
- Bellman-Ford algorithm, Wikipedia. https://en.wikipedia.org/wiki/Bellman%E2%80%93Ford_algorithm . Backs the definition of a negative cycle and why no cheapest path exists through one, the early-termination improvement, Moore's 1959 variation that skips vertices whose distance has not changed, the alternate name Bellman-Ford-Moore, and the use of a distributed variant in distance-vector routing protocols such as RIP.
