---
title: Edge Relaxation
description: The one operation every single-source shortest path algorithm is built from, and the generic loop that Dijkstra, Bellman-Ford, and the DAG algorithm all specialize.
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-10-12
updated:
aliases:
  - Relaxation
  - Tense Edge
---

## Overview

Every single-source shortest path algorithm keeps the same two values per vertex: `dist[v]`, the best distance from the source found so far, and `pred[v]`, the vertex that distance came through. Every one of them improves those values with the same three-line step. **Relaxing** an edge `u → v` asks whether going through `u` beats what `v` already has, and takes the shortcut if it does.

The algorithms differ in one thing only, which is the order they relax edges in. [[cs/dsa/dijkstras-algorithm|Dijkstra's algorithm]], [[cs/dsa/bellman-ford|Bellman-Ford]], and [[cs/dsa/shortest-paths-in-a-dag|shortest paths in a DAG]] are three schedules for one operation.

> [!note] The idea
> An edge `u → v` is **tense** when `dist[u] + w(u, v) < dist[v]`. A tense edge is proof that `dist[v]` is too high. Relaxing it lowers `dist[v]` to `dist[u] + w(u, v)` and records `u` as the predecessor. Keep relaxing tense edges until none are left, and the distances are correct.

## The operation

```pseudo
function INIT(G, s):
    for each vertex v:
        dist[v] = ∞
        pred[v] = NIL
    dist[s] = 0

function RELAX(u, v, w):
    if dist[u] + w(u, v) < dist[v]:      // the edge is tense
        dist[v] = dist[u] + w(u, v)
        pred[v] = u
```

Two cases show the whole behavior. With `dist[u] = 5`, an edge of weight 2, and `dist[v] = 9`, the edge is tense because 7 is less than 9, so `dist[v]` drops to 7. With `dist[v] = 6` instead, 7 is not less than 6 and nothing changes. A relaxation can only lower a distance or leave it alone.

## The generic algorithm

Lester Ford's formulation is one sentence long: initialize, then repeatedly relax any tense edge until there are none.

```pseudo
function GENERIC-SSSP(G, s):
    INIT(G, s)
    while some edge u → v is tense:
        RELAX(u, v, w)
```

It says nothing about which tense edge to pick. That missing choice is the entire design space, the same way the generic "add a safe edge" loop underlies both algorithms for [[cs/dsa/minimum-spanning-trees-kruskal-prim|minimum spanning trees]].

## Why it is correct

Three facts carry the argument.

1. **`dist[v]` is never too low.** At every moment, `dist[v]` is either `∞` or the length of some real walk from `s` to `v`. That follows by [[cs/math/mathematical-induction|induction]] on the number of relaxations, since each one extends a walk that already exists by one edge. So `dist[v]` is always an upper bound on the true distance, and once it reaches the true distance it stays there.
2. **No tense edges means every distance is right.** If no edge is tense, then `dist[v] ≤ dist[u] + w(u, v)` holds on every edge. Walk along a true shortest path from `s`, and that inequality forces each vertex on it to have its correct distance in turn.
3. **The predecessor pointers form a shortest path tree.** When the loop stops, following `pred` back from any reachable vertex traces a shortest path to it.

The condition in fact 2 is the triangle inequality for shortest paths: the shortest way to `v` is never longer than the shortest way to `u` plus the edge from `u` to `v`. A tense edge is a place where the current numbers violate it.

> [!warning] Negative cycles
> If a cycle with negative total weight is reachable from the source, some edge on it is always tense, and the generic loop never stops. The true distance to anything past that cycle is not defined, because one more lap always makes the walk shorter. With no negative cycle the loop always halts, since each distance is the length of a simple path and there are only finitely many of those.

## The schedules

| Algorithm | Order of relaxation | Requires | Time |
|---|---|---|---|
| [[cs/dsa/breadth-first-search-algorithms\|Breadth-first search]] | Vertices in FIFO queue order | Every edge weight equal | `O(V + E)` |
| [[cs/dsa/shortest-paths-in-a-dag\|DAG shortest paths]] | Vertices in [[cs/dsa/topological-sorting\|topological order]] | No cycles | `O(V + E)` |
| [[cs/dsa/dijkstras-algorithm\|Dijkstra]] | Closest unfinished vertex first, from a [[cs/dsa/priority-queue\|priority queue]] | No negative edges | `O((V + E) log V)` with a binary heap |
| [[cs/dsa/bellman-ford\|Bellman-Ford]] | Every edge, `V - 1` times | Nothing | `O(VE)` |

Read top to bottom, each row needs less from the graph and pays more for it. The first three get away with relaxing each edge once, because their ordering guarantees `dist[u]` is already final when `u → v` is relaxed. Bellman-Ford has no such ordering to lean on, so it repeats.

## Pitfalls

> [!warning] Infinity plus a weight
> In code, `∞` is usually a large integer. Adding a negative weight to it gives a value below "infinity" and makes an unreachable vertex look reachable. Skip the relaxation when `dist[u]` is still `∞`.

> [!warning] Final too early
> A distance is only an upper bound until the algorithm's own ordering argument says it is final. In Dijkstra that moment is when the vertex leaves the queue, never when it is first given a value.

## Related Notes

- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]
- [[cs/dsa/bellman-ford|Bellman-Ford]]
- [[cs/dsa/shortest-paths-in-a-dag|Shortest Paths in a DAG]]
- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/difference-constraints|Difference Constraints]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/mathematical-induction|Mathematical Induction]]

## Sources

- Jeff Erickson, Algorithms, Chapter 8: Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/08-sssp.pdf . Backs the definition of a tense edge as `dist(u) + w(u→v) < dist(v)`, the relax step, Ford's generic algorithm stated as repeatedly relaxing tense edges until none remain, the four correctness claims this note condenses into three (distances are always `∞` or the length of a walk, no negative cycles forces termination, no tense edges means distances and predecessor paths are correct), and the statement that a reachable negative cycle keeps some edge tense forever. It also backs treating breadth-first search and the DAG algorithm as instances of the same relaxation strategy.
- Bellman-Ford algorithm, Wikipedia. https://en.wikipedia.org/wiki/Bellman%E2%80%93Ford_algorithm . Backs the contrast in the schedules table: Dijkstra greedily selects the closest unprocessed vertex and relaxes its outgoing edges, while Bellman-Ford relaxes all the edges and does so `|V| - 1` times.
- Topological sorting, Wikipedia. https://en.wikipedia.org/wiki/Topological_sorting . Backs the DAG row: looping over vertices in topological order and relaxing each outgoing edge computes shortest paths from a source in a weighted directed acyclic graph.
