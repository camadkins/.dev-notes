---
title: "Max-Flow Min-Cut Theorem"
description: "The largest flow from source to sink equals the capacity of the smallest cut between them, so a cut can prove a flow is the best possible."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-12-01
updated:
aliases:
  - Max-Flow Min-Cut
  - Minimum Cut
  - Min Cut
  - s-t Cut
---

## Overview

Finding a flow of value 12 shows that at least 12 is possible. It does not show that 13 is impossible. The **max-flow min-cut theorem** says there is always a short proof of that upper limit: a set of edges whose total capacity is exactly the maximum flow.

> [!note] The idea
> A **cut** splits the vertices into a set `S` containing `s` and a set `T` containing `t`. Everything delivered to `t` has to cross from `S` to `T`, so no flow can be larger than the capacity of any cut. The theorem says the two limits meet: the **maximum** flow value equals the **minimum** cut capacity.

## Capacity and net flow use different edges

For a cut `(S, T)` of a [[cs/dsa/flow-networks|flow network]]:

- **Capacity** `c(S, T)` adds the capacities of edges from `S` to `T`. Edges from `T` to `S` do not count.
- **Net flow** `f(S, T)` is the flow from `S` to `T` **minus** the flow from `T` to `S`.

For every cut, the net flow equals `|f|`. Conservation cancels the middle vertices in `S`, so what is left is the net flow crossing the cut.

> [!example] One flow, three cuts
> This is the flow of value 9 from [[cs/dsa/flow-networks|Flow Networks]], written as flow/capacity: `s→a` 5/8, `s→b` 4/5, `a→b` 1/4, `a→c` 4/5, `b→d` 5/7, `d→c` 1/3, `c→t` 5/6, `d→t` 4/6.
>
> | S         | Edges out of S | Capacity       | Net flow          |
> | --------- | -------------- | -------------- | ----------------- |
> | {s, a}    | s→b, a→b, a→c  | 5 + 4 + 5 = 14 | 4 + 1 + 4 = 9     |
> | {s, a, c} | s→b, a→b, c→t  | 5 + 4 + 6 = 15 | 4 + 1 + 5 - 1 = 9 |
> | {s, a, b} | a→c, b→d       | 5 + 7 = 12     | 4 + 5 = 9         |
>
> The net flow is always 9, while the capacity changes. In the second row, `d→c` goes from `T` back to `S`, so its 1 unit is subtracted from the net flow and its capacity is ignored.

## Every flow is at most every cut

For any flow `f` and any cut `(S, T)`:

```
|f| = (flow from S to T) - (flow from T to S)
    ≤ (flow from S to T)
    ≤ c(S, T)
```

The first step drops a number that cannot be negative. The second uses the capacity rule. Both are equalities exactly when every `S→T` edge is full and every `T→S` edge is empty. If a flow and a cut have the same value, both must be optimal.

## Why the two limits meet

These three statements are equivalent:

1. `f` is a maximum flow.
2. The [[cs/dsa/residual-networks-and-augmenting-paths|residual network]] `G_f` has no augmenting path.
3. `|f| = c(S, T)` for some cut `(S, T)`.

**1 implies 2.** An augmenting path would raise the value of `f`, so `f` would not be a maximum.

**2 implies 3.** Let `S` be every vertex that `s` can reach in `G_f`, and let `T` be the rest. There is no augmenting path, so `t` is in `T`. No residual edge goes from `S` to `T`, because its endpoint would then be reachable. So every original edge from `S` to `T` is full, or it would have a forward residual edge. Every original edge from `T` to `S` is empty, or it would have a backward residual edge from `S` to `T`. Those are the equality conditions above, so `|f| = c(S, T)`.

**3 implies 1.** No flow can be larger than `c(S, T)`, and `f` already equals it.

This proves the equality once a maximum flow exists. Even when capacities are irrational and an augmenting method might never stop, a maximum still exists: the valid flows form a closed, bounded set, and the value is a continuous function on it.

## Finding a minimum cut

Step 2 of the proof is also the method:

1. Run any maximum flow algorithm.
2. Search the final residual network from `s`, and call the vertices it reaches `S`.
3. Return the original edges that go from `S` to the other vertices.

The search takes `O(V + E)` time after the flow is found.

> [!example] The network's minimum cut
> [[cs/dsa/edmonds-karp|Edmonds-Karp]] finds a maximum flow of 12 on this network. In its final residual network, `s` can reach `a` (1 unit left on `s→a`) and then `b` (2 units left on `a→b`). `a→c` and `b→d` are full, so the search stops with `S = {s, a, b}`. The cut is `a→c` and `b→d`, with a capacity of 5 + 7 = 12. It matches the flow, so both are optimal.

## The link to linear programming

Maximum flow can be written as a [[cs/math/linear-programming-and-duality|linear program]]. Minimum cut can be written as its dual, so the theorem is a special case of linear programming duality. "Every flow is at most every cut" is weak duality, and the two limits meeting is strong duality.

Ford and Fulkerson proved the theorem first. Peter Elias, Amiel Feinstein and [[cs/military-computing/shannon-and-information-theory|Claude Shannon]] also proved it independently.

## Pitfalls

> [!warning] A full edge might not be in a minimum cut
> In the maximum flow above, `s→b`, `a→c`, `b→d`, `c→t` and `d→t` are all full. No minimum cut uses `s→b`. Use the set that `s` can reach to find the cut, not a list of full edges.

> [!warning] There can be more than one minimum cut
> `c→t` and `d→t` form another cut with a capacity of 6 + 6 = 12. Searching from `s` finds only one of them. Raising the capacity of a single edge might not raise the maximum flow, because another minimum cut can still hold it at 12.

> [!warning] This is not the cut property from spanning trees
> [[cs/dsa/minimum-spanning-trees-kruskal-prim|Minimum spanning trees]] also use cuts, but that rule picks the lightest edge across a cut. An `s-t` cut adds up the capacities in one direction and has to separate two specific vertices.

## Related Notes

- [[cs/dsa/flow-networks|Flow Networks]]
- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]
- [[cs/dsa/ford-fulkerson|Ford-Fulkerson]]
- [[cs/dsa/bipartite-matching|Bipartite Matching]]
- [[cs/dsa/minimum-spanning-trees-kruskal-prim|Minimum Spanning Trees]]
- [[cs/math/linear-programming-and-duality|Linear Programming and Duality]]
- [[cs/math/graph-theory|Graph Theory]]
- [[cs/military-computing/shannon-and-information-theory|Shannon and Information Theory]]

## Sources

- Jeff Erickson, Algorithms, Chapter 10: Maximum Flows & Minimum Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/10-maxflow.pdf . Backs the definition and one-way capacity of an `s-t` cut, the proof that every flow is at most every cut and when the two are equal, the theorem and its proof using the vertices reachable in the residual graph, and the proofs by Ford and Fulkerson and by Elias, Feinstein and Shannon.
- Max-flow min-cut theorem, Wikipedia. https://en.wikipedia.org/wiki/Max-flow_min-cut_theorem . Backs the primal and dual linear programs and the theorem as a special case of linear programming duality.
