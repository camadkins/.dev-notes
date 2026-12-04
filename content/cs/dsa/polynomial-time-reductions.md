---
title: "Polynomial-Time Reductions"
description: "A reduction turns instances of problem A into instances of problem B so that B's solver answers A, which moves hardness from A to B and easiness from B to A, never the other way."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
date: 2026-12-03
updated:
aliases:
  - Reductions
  - Polynomial-time reduction
  - Karp reduction
  - Many-one reduction
  - Cook reduction
---

## Overview

A reduction is a translator plus a borrowed solver. To answer questions about problem `A`, rewrite each instance as an instance of problem `B`, hand it to a solver for `B`, and read off the answer. If the rewrite is cheap, `A` can be no harder than `B` plus the cost of the rewrite. The technique runs through all of [[cs/dsa/np-completeness|NP-completeness]], and it is easy to apply backward.

> [!note] The idea
> `A ≤p B` ("A reduces to B") means there is a function `f`, computable in polynomial time, that maps every instance `x` of `A` to an instance `f(x)` of `B` such that `x` is a yes-instance of `A` if and only if `f(x)` is a yes-instance of `B`. Then `B` is at least as hard as `A`. If `B` has a polynomial-time algorithm, so does `A`. If `A` has none, neither does `B`. To prove `B` is hard, reduce a known-hard `A` **to** `B`.

## The mechanism

A reduction has three stages, and only the middle one is borrowed.

1. **Translate.** Run `f` on an instance `x` of `A`, producing an instance `f(x)` of `B`. This must finish in polynomial time in the size of `x`.
2. **Solve.** Run an algorithm for `B` on `f(x)`. For a hardness proof this algorithm is hypothetical.
3. **Return.** Give the answer to `f(x)` back as the answer to `x`, unchanged.

This one-call, answer-unchanged form is a **many-one reduction**, also called a **Karp reduction**. A **Turing reduction**, also called a **Cook reduction**, is more general: it may call the solver for `B` a polynomial number of times and process the answers. Every Karp reduction is a Cook reduction, and as far as anyone knows the reverse fails. Complexity theory prefers Karp reductions for NP-completeness because NP is closed under them. Each reduction written out here has the Karp form.

Reductions compose. If `A ≤p B` and `B ≤p C`, run the first translation and then the second. A polynomial of a polynomial is a polynomial, so `A ≤p C`. That is what lets hardness flow down a chain of problems, from [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT]] through [[cs/dsa/three-cnf-sat|3-CNF-SAT]], [[cs/dsa/clique-problem|CLIQUE]] and [[cs/dsa/vertex-cover|VERTEX-COVER]] to [[cs/dsa/hamiltonian-cycle|HAM-CYCLE]] and [[cs/dsa/traveling-salesman-problem|TSP]].

The same move is used outside complexity: [[cs/math/decidability-and-computability|undecidability proofs]] reduce a known-undecidable problem to a new one, with computable translations in place of polynomial-time ones.

## One reduction, two readings

The statement `A ≤p B` supports two conclusions, depending on what is already known.

- **B is easy, so A is easy.** Bipartite matching reduces to maximum flow: orient each edge from one side to the other, add a source joined to every left vertex and a sink joined from every right vertex, and give every edge capacity 1. A matching corresponds to a flow of the same value and back. A maximum-flow algorithm therefore solves matching. See [[cs/dsa/bipartite-matching|bipartite matching]] and [[cs/dsa/max-flow-min-cut-theorem|max-flow min-cut]].
- **A is hard, so B is hard.** If `B` were easy, `A` would be easy through the reduction. `A` is believed not to be, so `B` is not either. This is a proof by contradiction, or equivalently by contrapositive (see [[cs/math/proof-techniques|proof techniques]]).

Both readings rest on the same function `f`. The difference is which end of the arrow you already trust.

## What a correct reduction must satisfy

- **Polynomial time.** The translation itself must be cheap, or the borrowed solver's speed is hidden behind it. This also bounds the size of `f(x)`, since a polynomial-time function cannot write more than polynomially many symbols.
- **Both directions of the answer.** A yes-instance must map to a yes-instance, and a no-instance must map to a no-instance. The second is the half that is forgotten.
- **Any bound is translated too.** Problems with a parameter such as `k` need the parameter mapped along with the instance.

> [!example] HAM-CYCLE reduces to TSP
> **The problems.** HAM-CYCLE: does graph `G` have a cycle visiting every vertex exactly once? TSP (decision form): given a complete graph with edge weights and a bound `k`, is there a cycle visiting every vertex exactly once with total weight at most `k`?
>
> **The map `f`.** Keep the vertices. Make the graph complete. Give each pair that is an edge of `G` weight 0 and each added pair weight 1. Set `k = 0`. Writing the weights examines every vertex pair, so it takes `O(|V|^2)` time.
>
> **Yes goes to yes.** A Hamiltonian cycle in `G` uses only edges of `G`, each of weight 0, so it is a tour of total weight 0, which is at most `k`.
>
> **No goes to no.** A tour of total weight at most 0 cannot contain a weight-1 pair, so every edge in it is an edge of `G`, and it visits every vertex once. It is a Hamiltonian cycle of `G`. So if `G` has no Hamiltonian cycle, no tour of weight 0 exists.
>
> **Trace on 4 vertices.**
>
> | Graph | Edges of G | Cheapest tour found | Weight | At most 0? | HAM-CYCLE answer |
> |---|---|---|---|---|---|
> | G1 | `1-2, 2-3, 3-4, 4-1, 1-3` | `1, 2, 3, 4` | 0 | yes | yes |
> | G2 | `1-2, 2-3, 3-4` | every tour needs a pair outside G2 | 1 | no | no |
>
> In G2 the tour `1, 2, 3, 4` returns from 4 to 1, and `4-1` is not an edge, so it costs 1. Checking all three distinct tours on 4 vertices gives a minimum of 1. The two answers match in both rows.
>
> If TSP requires positive weights, use weight 1 for edges of `G`, weight 2 for added pairs, and bound `k = |V|`. A tour has `|V|` edges, so its weight is at least `|V|`, with equality only when every edge has weight 1. That is the same argument.

## Reducing the wrong way

> [!warning] Reducing the new problem to a known hard one proves nothing about hardness
> `B ≤p A` says `B` is no harder than `A`. Many easy problems reduce to hard ones. The decision problem SAT is NP-complete, so every problem in NP reduces to it, easy ones included. Graph 2-coloring is in P, and it reduces to SAT: one variable per vertex, and for each edge `u-v` the two clauses `(x_u ∨ x_v)` and `(¬x_u ∨ ¬x_v)`, which force the endpoints to differ. A path on three vertices gives a satisfiable formula and a triangle gives an unsatisfiable one, matching the colorings. That is a valid reduction into a hard problem from an easy one, and it says nothing about 2-coloring being hard. The only direction that transfers hardness runs from the known-hard problem to the new one.

> [!warning] Mapping yes to yes is half the job
> Take HAM-CYCLE to TSP above but set the bound to `k = 1` instead of 0. The path `1-2-3-4` has no Hamiltonian cycle, yet its cheapest tour weighs 1, which is at most 1. A no-instance now maps to a yes-instance, so TSP's answer would be wrong for HAM-CYCLE. The bound had to be exactly the weight a cycle made only of real edges can reach.

> [!warning] A slow translation breaks the transfer
> If `f` may take exponential time, it can solve `A` by brute force, output a trivial yes-instance or no-instance of `B`, and "reduce" any problem to anything. The argument "if `B` is polynomial then `A` is polynomial" holds only when the translation adds polynomial time. This is why the polynomial bound is part of the definition and not an extra.

> [!warning] Writing numbers in binary versus unary
> A reduction that produces large numbers is fine when the numbers are written in binary, because their bit-length stays polynomial. The standard reduction from VERTEX-COVER to SUBSET-SUM (constructed in [[cs/dsa/subset-sum|subset sum]]) uses one base-4 digit per edge plus one, so with `|E|` edges the target is about `4^|E|`. That is exponential in the graph size but takes a number of bits proportional to `|E|` to write. Spelling the numbers in unary would make the output exponentially long and the translation exponential. This is the link to [[cs/dsa/pseudo-polynomial-time|pseudo-polynomial time]]: an algorithm polynomial in the numbers' values is not polynomial in the graph.

In short, a reduction carries hardness from the known problem to the new one only when it is polynomial-time and correct on yes-instances and no-instances alike. Reading the arrow backward carries nothing.

## Related Notes

- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/p-and-np|P and NP]]
- [[cs/dsa/pseudo-polynomial-time|Pseudo-Polynomial Time]]
- [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]
- [[cs/dsa/three-cnf-sat|3-CNF-SAT]]
- [[cs/dsa/hamiltonian-cycle|Hamiltonian Cycle]]
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]
- [[cs/dsa/subset-sum|Subset Sum]]
- [[cs/dsa/bipartite-matching|Bipartite Matching]]
- [[cs/dsa/decision-search-and-optimization-problems|Decision, Search, and Optimization Problems]]
- [[cs/math/proof-techniques|Proof Techniques]]
- [[cs/math/decidability-and-computability|Decidability and Computability]]

## Sources

- Polynomial-time reduction, Wikipedia. https://en.wikipedia.org/wiki/Polynomial-time_reduction . Backs the definition of a many-one (Karp) reduction as a polynomial-time transformation of inputs followed by one call whose answer is returned, the definition of a Turing (Cook) reduction as polynomially many calls to a subroutine, many-one reductions being a restricted form of Turing reductions, and the direction of hardness: a reduction proves the first problem is no more difficult than the second, so an efficient algorithm for the second gives one for the first.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the rule to reduce a known hard problem to the new one and its proof-by-contradiction logic, every Karp reduction being a Cook reduction with the reverse not known, NP being closed under Karp reductions, the circuit-to-formula reduction with its proof in both directions, TSP as NP-hard by reduction from Hamiltonian cycle, and the vertex-cover-to-subset-sum target being exponentially larger than the input graph.
- Jeff Erickson, Algorithms, Chapter 11: Applications of Flows and Cuts. https://jeffe.cs.illinois.edu/teaching/algorithms/book/11-maxflowapps.pdf . Backs the reduction of bipartite matching to maximum flow with edges oriented from left to right, a new source and sink, and unit capacities.
- NP-completeness, Wikipedia. https://en.wikipedia.org/wiki/NP-completeness . Backs SAT being NP-complete so that every problem in NP reduces to it, and graph 2-coloring being in P.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the decision version of TSP being NP-complete and Karp's Hamiltonian cycle result implying TSP is NP-hard.
