---
title: Shortest Paths in a DAG
description: Single-source shortest paths in linear time on a directed acyclic graph, by relaxing edges in topological order, with negative weights allowed.
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-10-12
updated:
aliases:
  - DAG Shortest Paths
  - DAG-SHORTEST-PATHS
---

## Overview

When a directed graph has no cycles, shortest paths get easy. There is an order of the vertices in which every edge points forward, and processing vertices in that order means each one is finished before anything that depends on it is touched. One pass, each edge [[cs/dsa/edge-relaxation|relaxed]] once, `O(V + E)` total. Negative weights cost nothing extra, because a graph with no cycles has no negative cycles.

> [!note] The idea
> [[cs/dsa/topological-sorting|Topologically sort]] the DAG. Then walk the vertices in that order and relax every edge leaving each one. By the time a vertex is reached, every edge into it has already been relaxed, so its distance is final.

## Pseudocode

```pseudo
function DAG-SHORTEST-PATHS(G, w, s):
    order = TOPOLOGICAL-SORT(G)
    for each vertex v:
        dist[v] = ∞
        pred[v] = NIL
    dist[s] = 0

    for each vertex u in order:
        if dist[u] == ∞: continue          // not reachable from s
        for each edge (u, v) in Adj[u]:
            if dist[u] + w(u, v) < dist[v]:
                dist[v] = dist[u] + w(u, v)
                pred[v] = u
    return (dist, pred)
```

Vertices that come before `s` in the order can never be reached from it, so they keep `∞` and relax nothing.

## Why one pass is enough

Take a shortest path `s → v1 → v2 → ... → v`. Every edge on it points forward in the topological order, so the algorithm reaches `s` before `v1`, `v1` before `v2`, and so on. That means the path's edges get relaxed in path order, first to last, and each relaxation starts from a distance that is already correct. [[cs/dsa/bellman-ford|Bellman-Ford]] needs `V - 1` passes to guarantee that ordering happens by brute force. Here the sort hands it over for free.

There is also a recurrence underneath. The distance to `v` is the smallest `dist[u] + w(u, v)` over every edge into `v`, and 0 for the source. On a general graph that definition is circular. On a DAG each term refers to a vertex earlier in the order, so it is a well-founded [[cs/dsa/dynamic-programming|dynamic program]], and the loop above just fills the table in dependency order.

> [!example] A trace with negative edges
> Topological order `s, a, b, c, d`. Edges: `s→a` 2, `s→b` 1, `a→b` -3, `a→c` 5, `b→c` 1, `b→d` 4, `c→d` -2.
>
> | Process | s | a | b | c | d |
> |---|---|---|---|---|---|
> | init | 0 | ∞ | ∞ | ∞ | ∞ |
> | s | 0 | 2 | 1 | ∞ | ∞ |
> | a | 0 | 2 | -1 | 7 | ∞ |
> | b | 0 | 2 | -1 | 0 | 3 |
> | c | 0 | 2 | -1 | 0 | -2 |
> | d | 0 | 2 | -1 | 0 | -2 |
>
> Seven edges, seven relaxations. Dijkstra gets this graph wrong. It settles `b` at 1 before `a` is processed, so the edge `a→b` of weight -3 arrives too late, and everything past `b` comes out too high.

## Complexity

The topological sort is `O(V + E)`. The main loop visits each vertex once and each edge once. **Time: `O(V + E)`. Space: `O(V)`.** No priority queue is involved, which is why this beats Dijkstra's `O((V + E) log V)` even on graphs where Dijkstra would also be correct.

## Longest paths and scheduling

Finding a longest path is hard on general graphs, but on a DAG it is the same algorithm. Negate every weight and run shortest paths, or flip the comparison and start every distance at `-∞`. Negating creates no negative cycles because there are no cycles to begin with.

This is what the critical path method in project scheduling computes. Tasks and their dependencies form a DAG, weights are task durations, and the longest path from start to finish is the shortest time the whole project can take. Dependency graphs in general have this shape, and the [[cs/software-engineering/the-commit-dag|commit DAG]] in version control is one of them.

## Pitfalls

> [!warning] It has to be a DAG
> If the graph has a cycle, no topological order exists and the algorithm has no valid order to run in. A cycle check comes free with a DFS-based topological sort, which finds a back edge when one exists.

> [!warning] Stopping early for one target
> To get the distance to a single target `t`, it is safe to stop once the loop reaches `t` in the order, because nothing after `t` has an edge back into it. Stopping the first time `t` gets a value is not safe. A later vertex, still ahead of `t` in the order, may lower it.

## Related Notes

- [[cs/dsa/topological-sorting|Topological Sorting]]
- [[cs/dsa/edge-relaxation|Edge Relaxation]]
- [[cs/dsa/bellman-ford|Bellman-Ford]]
- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]
- [[cs/dsa/dynamic-programming|Dynamic Programming]]
- [[cs/dsa/depth-first-search-algorithms|Depth-First Search]]
- [[cs/software-engineering/the-commit-dag|The Commit DAG]]

## Sources

- Jeff Erickson, Algorithms, Chapter 8: Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/08-sssp.pdf . Backs the recurrence for `dist(v)` as the minimum of `dist(u) + w(u→v)` over incoming edges, the point that it is a true recurrence only on directed acyclic graphs because each call visits an earlier vertex in topological order, the `O(V + E)` time, and the statement that this dynamic programming algorithm is another instance of Ford's generic relaxation algorithm.
- Topological sorting, Wikipedia. https://en.wikipedia.org/wiki/Topological_sorting . Backs the algorithm as written: initialize the source to 0 and everything else to infinity, loop over vertices in topological order starting from the source, and relax each outgoing edge, which computes shortest paths through a weighted directed acyclic graph.
- Longest path problem, Wikipedia. https://en.wikipedia.org/wiki/Longest_path_problem . Backs the longest-path section: a longest path in `G` is a shortest path in the graph with every weight negated, that transformation creates no negative cycles when `G` is a DAG so the problem is solvable in linear time there, and the critical path method builds a DAG weighted by activity durations whose longest path gives the project's total time.
