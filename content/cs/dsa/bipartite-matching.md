---
title: "Bipartite Matching"
description: "Pair as many items as possible across two groups by turning the problem into a maximum flow where every edge has capacity 1."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Maximum Bipartite Matching
  - Maximum Matching
  - Alternating Path
---

## Overview

Three workers can each do some of three jobs. Each worker can take one job, and each job needs one worker. How many jobs can be filled? This is **maximum bipartite matching**, and it can be solved as a maximum flow problem.

> [!note] The idea
> A **matching** is a set of edges that do not share a vertex. In a bipartite graph with sides `L` and `R`, add a source before `L` and a sink after `R`, point every edge from left to right, and give every edge capacity 1. The unit capacities limit each vertex to one partner, so the maximum flow value is the size of the maximum matching.

## Turning it into a flow

Start with a [[cs/math/graph-theory|bipartite graph]] where every edge joins `L` to `R`, and build a [[cs/dsa/flow-networks|flow network]]:

1. Add `s`, with an edge to every vertex in `L`.
2. Point every original edge from `L` to `R`.
3. Add `t`, with an edge from every vertex in `R`.
4. Give every edge capacity 1.

This works in both directions:

- **A matching gives a flow.** For each matched edge `(u, w)`, send 1 unit along `s→u→w→t`. The paths share only `s` and `t`, so no edge goes over capacity. The flow value is the number of matched edges.
- **An integer flow gives a matching.** Every edge carries 0 or 1. At most 1 unit enters each vertex in `L`, and at most 1 leaves each vertex in `R`. By conservation, the `L→R` edges carrying 1 unit cannot share a vertex, so they form a matching. Its size is the flow value.

The second direction needs an **integer** flow. A maximum flow can also send half a unit along several edges, and that does not describe a matching. The capacities are integers, so [[cs/dsa/ford-fulkerson|Ford-Fulkerson]] always finds an integer maximum flow, and so does [[cs/dsa/edmonds-karp|Edmonds-Karp]].

## Alternating paths

You can also follow the algorithm on the original graph, without `s` or `t`. An augmenting path becomes an **alternating path**. It starts at an unmatched vertex in `L`, ends at an unmatched vertex in `R`, and switches between edges outside and inside the matching.

Swap the edges along the path, so the ones outside the matching go in and the ones inside come out. The path starts and ends with an edge outside the matching, so the matching grows by exactly 1. Removing a matched edge is the same as using a backward edge in the [[cs/dsa/residual-networks-and-augmenting-paths|residual network]]. If there is no such path, the matching is a maximum. This is **Berge's lemma**.

> [!example] Fixing an early choice
> Worker `w1` can do `j1` or `j2`. Worker `w2` can do only `j1`. Worker `w3` can do `j2` or `j3`.
>
> **First choices.** Match `w1` with `j1` and `w3` with `j2`. Now `w2` has no job, because `j1` is taken. `j3` is open, but `w2` cannot do it. No edge can be added directly.
>
> **Alternating path.** Start at `w2` and end at `j3`:
>
> | Edge    | In the matching before? | After the swap |
> | ------- | ----------------------- | -------------- |
> | w2 - j1 | no                      | yes            |
> | w1 - j1 | yes                     | no             |
> | w1 - j2 | no                      | yes            |
> | w3 - j2 | yes                     | no             |
> | w3 - j3 | no                      | yes            |
>
> The result is `w2` with `j1`, `w1` with `j2`, and `w3` with `j3`. The matching went from 2 edges to 3. All three workers have a job, so it is a maximum.

## Complexity

Here `V` and `E` describe the original bipartite graph, and vertices with no edges have been removed, so `V = O(E)`. The flow network adds 2 vertices and `V` edges. A matching has at most `min(|L|, |R|)` edges, so that is the most the flow can be.

| Method                      | Time        |
| --------------------------- | ----------- |
| Ford-Fulkerson (any search) | `O(VE)`     |
| Hopcroft-Karp               | `O(√V · E)` |

Ford-Fulkerson's `O(E · |f*|)` bound is useful here because the flow value is at most `V/2`. The same bound covers Edmonds-Karp, which is one version of Ford-Fulkerson, so using [[cs/dsa/breadth-first-search-algorithms|BFS]] also takes `O(VE)` on this network. Its general `O(VE²)` bound is too high here. Hopcroft-Karp is faster because it finds several disjoint paths in each round.

## What it can model

Matching fits problems where each item on either side can be used only once and every allowed pair counts the same. Solvers for [[cs/dsa/constraint-satisfaction-problems|constraint satisfaction problems]] use it for all-different constraints: put variables on one side and values on the other. If a matching cannot cover every variable, the constraint cannot be satisfied.

In a bipartite graph, the size of a maximum matching also equals the size of a **minimum vertex cover**, the smallest set of vertices that touches every edge. This is **Kőnig's theorem**, and it can be proved with the [[cs/dsa/max-flow-min-cut-theorem|max-flow min-cut theorem]].

## Pitfalls

> [!warning] Maximal is not maximum
> A matching is **maximal** when no edge can be added directly. It is **maximum** when no other matching has more edges. The first matching in the example is maximal with 2 edges, but the maximum has 3.

> [!warning] Matching is not always about size
> This method finds the most pairs. Finding the best total when pairs have different weights is the **assignment problem**. Avoiding two people who would both rather have each other is **stable matching**. Those need different algorithms.

> [!warning] The graph has to be bipartite
> Pointing edges from left to right needs two sides with no edges inside either one. A graph with an odd cycle cannot be split that way, so this reduction does not work on it.

## Related Notes

- [[cs/dsa/flow-networks|Flow Networks]]
- [[cs/dsa/ford-fulkerson|Ford-Fulkerson]]
- [[cs/dsa/edmonds-karp|Edmonds-Karp]]
- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]
- [[cs/dsa/max-flow-min-cut-theorem|Max-Flow Min-Cut Theorem]]
- [[cs/dsa/breadth-first-search-algorithms|Breadth-First Search]]
- [[cs/dsa/constraint-satisfaction-problems|Constraint Satisfaction Problems]]
- [[cs/math/graph-theory|Graph Theory]]

## Sources

- Jeff Erickson, Algorithms, Chapter 11: Applications of Flows and Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/11-maxflowapps.pdf . Backs the matching definition, the unit-capacity reduction and its proof in both directions, the need for integer flow, alternating paths and swapping their edges, the `O(VE)` bound, Hopcroft-Karp's `O(√V · E)` bound using several disjoint paths in each round, and how matching differs from stable matching and the weighted assignment problem.
- Kuhn's Algorithm for Maximum Bipartite Matching, cp-algorithms. https://cp-algorithms.com/graph/kuhn_maximum_bipartite_matching.html . Backs Berge's lemma: a matching is maximum exactly when it has no augmenting path.
- Kőnig's theorem (graph theory), Wikipedia. https://en.wikipedia.org/wiki/K%C5%91nig%27s_theorem_%28graph_theory%29 . Backs the link between maximum matching and minimum vertex cover in bipartite graphs.
- Max-flow min-cut theorem, Wikipedia. https://en.wikipedia.org/wiki/Max-flow_min-cut_theorem . Backs deriving the Kőnig-Egerváry theorem from max-flow min-cut.
