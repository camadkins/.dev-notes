---
title: "Hamiltonian Cycle"
description: "A cycle through every vertex exactly once is easy to check once someone hands it to you and has no known fast way to find, which is why HAM-CYCLE is NP-complete."
draft: false
comments: true
tags:
  - cs
  - dsa
  - np-completeness
  - graphs
date: 2026-12-03
updated:
aliases:
  - HAM-CYCLE
  - Hamiltonian Circuit
  - Hamilton Cycle
---

## Overview

Someone gives you a graph and a list of its vertices in some order, and claims the list is a lap that touches every vertex once. Checking the claim takes a few minutes of tracing edges. Now someone gives you only the graph and asks whether such a lap exists. There is no known method that answers that quickly for every graph, and the gap between those two situations is the whole subject of this note.

> [!note] The idea
> A **Hamiltonian cycle** in `G = (V, E)` is a cycle that visits every vertex exactly once and returns to its start. **HAM-CYCLE** asks whether `G` has one. A proposed cycle is verified in polynomial time, so HAM-CYCLE is in NP. Every problem in NP can be turned into it, so it is NP-complete: a fast algorithm for it would give a fast algorithm for all of NP, and no such algorithm is known.

Throughout, `n = |V|`. A cycle that visits every vertex once is also called a **tour** when the graph is complete and weighted, which is where [[cs/dsa/traveling-salesman-problem|TSP]] picks the story up.

## Checking is easy

A yes answer comes with a short certificate, the vertex order itself, and checking that order takes `O(n)` edge lookups. The [[cs/dsa/p-and-np|P and NP]] note walks through that check in full. Two small graphs on vertices `A, B, C, D, E` are used here and in the [[cs/dsa/traveling-salesman-problem|TSP]] note.

- `G1` has edges `AB, BC, CD, DE, EA, BD`. It has the Hamiltonian cycle `A, B, C, D, E`; the chord `BD` goes unused.
- `G2` has edges `AB, BC, CD, DE, BD, AC`. Vertex `E` has only one edge, `DE`, and a cycle uses two edges at every vertex it visits, so `G2` has no Hamiltonian cycle.

The asymmetry is the point. For `G1` the proof of yes is a five-vertex list. For `G2` the proof of no happened to be a one-line degree argument, which is luck of the example: the certificate above only ever confirms a yes.

## Finding is hard

The direct approach is brute force: fix a start vertex and try every ordering of the rest. In a complete graph that is `(n - 1)!` orderings, or `(n - 1)! / 2` distinct cycles once an ordering and its reverse are identified. That factorial growth is a textbook case of [[cs/dsa/combinatorial-explosion|combinatorial explosion]], and it is why [[cs/dsa/brute-force-search|brute force]] only works on small graphs.

Cleverer exact methods exist and are still exponential:

- The **Held-Karp** dynamic program runs in `O(n^2 2^n)` time.
- A randomized method by Bjorklund runs in `O(1.657^n)` time on arbitrary graphs.
- [[cs/dsa/backtracking-algorithms|Backtracking]] extends a path one vertex at a time and abandons it when it gets stuck. For graphs where no vertex has more than three neighbors, a backtracking algorithm reaches `O(1.251^n)`. Rubin's search is still the fastest in practice.

None of these is polynomial. NP-completeness is the evidence that this is not a failure of imagination, though it is not a proof that no fast algorithm exists. Whether one does is the open question of whether `P = NP`.

> [!warning] Euler is not Hamilton
> An **Euler circuit** uses every *edge* exactly once and is easy to find: a graph has one when it is connected and every vertex has even degree, and a depth-first search builds it in linear time. A Hamiltonian cycle uses every *vertex* exactly once. The names sound alike and the problems sit on opposite sides of the line between easy and hard. The [[cs/math/graph-theory|graph theory]] note sets the two side by side.

## Why HAM-CYCLE is NP-complete

NP-complete means two things, and they have different proofs.

**In NP.** The verifier above.

**NP-hard.** Pick a problem already known to be NP-hard and show it can be rewritten as HAM-CYCLE, with a polynomial-time conversion that preserves the answer. If HAM-CYCLE could be solved fast, so could the known-hard problem, so HAM-CYCLE is at least as hard. The [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]] note explains the direction, and [[cs/dsa/np-completeness|NP-completeness]] explains why one known-hard starting point is enough.

The starting point here is [[cs/dsa/vertex-cover|VERTEX-COVER]]: given an undirected graph `G` and an integer `k`, is there a set of at most `k` vertices touching every edge? A smaller cover can always be padded with extra vertices to exactly `k`, so "at most `k`" and "exactly `k`" are the same question. The standard proof builds, from `G` and `k`, a directed graph `H` such that `H` has a Hamiltonian cycle if and only if `G` has a vertex cover of size `k`. `H` has three kinds of part.

1. **An edge gadget for every edge `uv` of `G`.** It has four vertices, `(u,v,in)`, `(u,v,out)`, `(v,u,in)` and `(v,u,out)`, and six directed edges: `(u,v,in)` to `(u,v,out)`, `(v,u,in)` to `(v,u,out)`, and a two-way connection between the two `in` vertices and another between the two `out` vertices. Every `in` vertex also receives one outside edge and every `out` vertex sends one outside edge. A Hamiltonian cycle that enters the gadget on `u`'s side can go straight from `(u,v,in)` to `(u,v,out)`, or take the detour `(u,v,in)`, `(v,u,in)`, `(v,u,out)`, `(u,v,out)`, which also picks up `v`'s side. Entering on `v`'s side works the same way. So the gadget is crossed in exactly one of three patterns: straight through on both sides, a detour from `u`'s side to `v`'s and back, or the mirror detour. They stand for "both `u` and `v` are in the cover", "only `u`", and "only `v`".
2. **A vertex chain for every vertex `u` of `G`.** If `u` has neighbors `v1, ..., vd`, an edge runs from `(u,v_i,out)` to `(u,v_(i+1),in)` for each `i`. All the gadgets of edges touching `u` become one directed path, so a cycle that enters `u`'s chain must walk all of it.
3. **`k` selector vertices.** Each has an edge into the first vertex of every chain and an edge out of the last vertex of every chain.

A Hamiltonian cycle must pass through all `k` selectors, and each time it leaves one it enters the start of some chain, walks the entire chain, and arrives at another selector. So it walks exactly `k` chains, and the vertices owning those chains form the cover. Every edge gadget has to be visited, and the only way into a gadget is along one of its two endpoints' chains, so every edge has an endpoint in the cover. Going the other direction, a cover of size `k` tells the cycle which chains to walk. Inside a chain for `u`, a gadget for `uv` is crossed straight when `v` is also in the cover, and by the detour when `v` is not, because then the detour is the only way to visit `v`'s side. The conversion takes `O(V^2)` time. Checking all the cases at each gadget is the remaining work of the full proof.

The construction is for directed graphs. A further reduction from directed to undirected Hamiltonian cycle carries NP-hardness over to the undirected `HAM-CYCLE` of this note.

> [!tip] What the reduction shows
> The gadgets turn a *choice* (which `k` vertices) into a *route* (which chains the cycle walks). Reductions to graph problems often work this way: choices become local patterns, and constraints become the requirement that the pattern fits together into one cycle.

## Variants that stay hard

HAM-CYCLE and the **Hamiltonian path** problem (a path through every vertex, no return needed) reduce to each other. To turn a path question into a cycle question, add one new vertex joined to every vertex of `G`: a Hamiltonian path in `G` closes up into a cycle through the new vertex. That shows the cycle version is no easier than the path version. The other direction is also a short construction: pick a vertex `v`, add a copy `v'` joined to the same neighbors as `v`, then attach a new vertex `s` to `v` and a new vertex `t` to `v'`. Since `s` and `t` each have one neighbor, any Hamiltonian path must run from `s` to `t`, and merging `v` and `v'` back together turns it into a Hamiltonian cycle of the original graph. So the path version is no easier than the cycle version either.

The cycle problem is also a special case of [[cs/dsa/traveling-salesman-problem|TSP]]: give edges of `G` cost 0 and missing edges cost 1, and ask for a tour of cost 0. That one-line transformation is what makes TSP NP-hard, and the [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]] note works it through.

## Where it gets subtle

> [!warning] Hard in the worst case, not on every graph
> NP-completeness is a statement about the whole family of graphs. Individual instances can be trivial. A complete graph on three or more vertices always has a Hamiltonian cycle, and a vertex of degree one rules a cycle out immediately, as with `E` in `G2`. A good solver uses easy facts like these to prune the search long before the exponential part bites.

> [!warning] A found cycle is a proof, a failed search is not
> If a search stops without finding a cycle, that is only a proof of no if the search was exhaustive. A heuristic that gives up proves nothing.

HAM-CYCLE decides yes or no. The [[cs/dsa/decision-search-and-optimization-problems|decision, search and optimization]] note covers why complexity theory states hardness for the yes-no form.

The big picture in one line: a Hamiltonian cycle is quick to check, no polynomial method is known to find one, and vertex cover can be encoded into it, so solving HAM-CYCLE quickly would solve every NP problem quickly.

## Related Notes

- [[cs/math/graph-theory|Graph Theory]] - Euler and Hamilton paths and circuits side by side
- [[cs/dsa/graphs|Graphs]] - vertices, edges, and the cycle vocabulary used here
- [[cs/dsa/backtracking-algorithms|Backtracking Algorithms]] - the practical search that prunes a doomed partial path
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]] - the weighted version, shown NP-hard by reduction from this problem
- [[cs/dsa/vertex-cover|Vertex Cover]] - the problem this one is proved hard from
- [[cs/dsa/np-completeness|NP-Completeness]] - what the two-part proof establishes
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]] - the technique behind the NP-hard half
- [[cs/dsa/p-and-np|P and NP]] - the classes and the verification idea

## Sources

- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the definition of a Hamiltonian cycle and its contrast with an Euler circuit, the reduction from vertex cover to directed Hamiltonian cycle (edge gadgets crossed in three ways, vertex chains, `k` extra vertices, `O(V^2)` conversion), the statement that a reduction exists from directed to undirected Hamiltonian cycle and path, and the mutual reduction between cycle and path versions.
- Hamiltonian path problem, Wikipedia. https://en.wikipedia.org/wiki/Hamiltonian_path_problem . Backs polynomial-time verification of a candidate cycle, the Held-Karp `O(n^2 2^n)` bound, Bjorklund's `O(1.657^n)` randomized bound, the `O(1.251^n)` backtracking bound for maximum degree three, Rubin's search being the fastest in practice, the added-universal-vertex reduction from path to cycle, and the cycle problem as a special case of the traveling salesman problem.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the count of `(n - 1)! / 2` distinct tours for a symmetric instance and Karp's 1972 result that Hamiltonian cycle is NP-complete.
- David P. Williamson and David B. Shmoys, The Design of Approximation Algorithms. https://www.designofapproxalgs.com/book.pdf . Backs that deciding whether an undirected graph has a Hamiltonian cycle is NP-complete and that a connected graph is Eulerian exactly when every vertex has even degree.
