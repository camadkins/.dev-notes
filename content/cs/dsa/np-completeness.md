---
title: "NP-Completeness"
description: "NP-complete problems are the hardest problems in NP: a fast algorithm for any one of them would solve every problem in NP fast, and a new problem joins them by a two-step proof."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
date: 2026-12-03
updated:
aliases:
  - NP-complete
  - NP-hard
  - NP-hardness
  - NPC
  - Proving NP-completeness
---

## Overview

[[cs/dsa/p-and-np|NP]] contains easy problems and, probably, hard ones. A surprising fact is that the hard ones are not scattered. A large family of problems sits at the top, and each of them is as hard as everything below it. Solve one of them quickly and every problem in NP falls with it. Those are the **NP-complete** problems, and the proof technique that finds new ones is the working skill of the subject.

> [!note] The idea
> A problem is **NP-hard** if every problem in NP can be turned into it by a polynomial-time reduction, so it is at least as hard as all of NP. A problem is **NP-complete** if it is NP-hard *and* in NP. NP-hard problems do not have to be in NP. To prove a new problem `B` NP-complete, do two things: show `B` is in NP by giving a polynomial-time verifier, then reduce a known NP-complete problem `A` to it, written `A ≤p B`.

## Hardest in NP

Fix a problem `H`. Say `H` is NP-hard when every problem `L` in NP satisfies `L ≤p H`: a polynomial-time translation of `L`-instances into `H`-instances that preserves the answer (the mechanism is in [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]]). If `H` also lies in NP, it is NP-complete. The picture is a ring around the top of NP: NP-complete is the overlap of the NP-hard problems and NP itself.

Two consequences follow, and both are worth stating plainly.

- A polynomial-time algorithm for even one NP-complete problem gives a polynomial-time algorithm for every problem in NP, so `P = NP`.
- Equivalently, if `P ≠ NP`, no NP-complete problem has a polynomial-time algorithm. Thousands of problems are known to be NP-complete, which is why a fast algorithm for one of them is considered very unlikely.

None of this is proved to be impossible. It is a very strong reason to stop looking for an exact fast algorithm and to reach for something else, such as [[cs/dsa/approximation-algorithms|approximation]].

## Why anything is NP-complete at all

The definition asks that every problem in NP reduces to `H`, which looks impossible to check one problem at a time. The first example had to be proved directly. Stephen Cook proved in 1971, and Leonid Levin independently, that circuit satisfiability (and Boolean satisfiability, SAT) is NP-complete: any problem with a polynomial-time checker can be rewritten as the question "is there an input that makes this circuit output true?" This is the **Cook-Levin theorem**, and it established for the first time that NP-complete problems exist. See [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]].

In 1972 Richard Karp used it to show 21 problems NP-complete by polynomial-time reductions, in the paper "Reducibility Among Combinatorial Problems". After that, nobody needed to reduce all of NP again. A single known NP-complete problem is the starting point for every later proof.

## NP-hard is different

NP-hard asks only for the "at least as hard as all of NP" half. It does not require membership in NP, and the two halves separate in practice.

- The halting problem is NP-hard but not NP-complete. Boolean satisfiability reduces to it, since a program can try every assignment and halt only if it finds a satisfying one. It is not in NP because it is undecidable, and everything in NP is decidable (see [[cs/math/decidability-and-computability|decidability and computability]]).
- Optimization versions of NP-complete problems are NP-hard but cannot be NP-complete, because NP-completeness is defined for decision problems. The decision version of the [[cs/dsa/traveling-salesman-problem|traveling salesman problem]] ("is there a tour of total weight at most `k`?") is NP-complete. "Find the cheapest tour" is NP-hard. Knapsack, maximum clique and graph coloring are other optimization problems in the NP-hard group.

The practical reading: NP-complete is a statement about decision problems whose yes-answers are checkable. NP-hard is the broader "at least this hard" label.

## The two-step recipe

To show a new decision problem `B` is NP-complete:

1. **`B` is in NP.** Name a certificate and give a verifier that checks it in polynomial time. The certificate must have polynomial size.
2. **`B` is NP-hard.** Pick a problem `A` already known to be NP-complete and give a function `f` that turns every instance `x` of `A` into an instance `f(x)` of `B` such that:
   - `f` runs in polynomial time, and
   - `x` is a yes-instance of `A` if and only if `f(x)` is a yes-instance of `B`. Both directions need proving.

Step 2 is enough for the "every problem in NP" half of the definition because reductions chain. Any `L` in NP reduces to `A`, and `A` reduces to `B`. Feeding the output of the first translation into the second gives a translation from `L` to `B` that is still polynomial, since a polynomial of a polynomial is a polynomial. Hardness travels along the arrow from the known problem to the new one.

> [!example] The recipe's shape, on VERTEX-COVER from CLIQUE
> **Step 1, in NP.** The certificate is a set of vertices. The verifier checks that its size is at most `k` and that every edge has an endpoint in it.
>
> **Step 2, NP-hard.** Reduce the known NP-complete CLIQUE to it by sending `(G, k)` to `(Ḡ, |V| - k)`, where `Ḡ` is the complement graph, in `O(|V|^2)` time. The proof that the answers agree in both directions, and a hand trace, are in [[cs/dsa/vertex-cover|VERTEX-COVER]]. The source problem is [[cs/dsa/clique-problem|CLIQUE]].

## The chain of standard problems

Hardness spreads along a tree of reductions starting from CIRCUIT-SAT. One common route, with each arrow pointing from the problem already known to be hard toward the problem being proved:

`CIRCUIT-SAT → SAT → 3-CNF-SAT → CLIQUE → VERTEX-COVER → HAM-CYCLE → TSP`

with a branch `VERTEX-COVER → SUBSET-SUM`.

| Arrow | The idea of the translation |
|---|---|
| CIRCUIT-SAT → SAT | One variable per wire and one equivalence per gate, joined by AND with the output variable. |
| SAT → 3-CNF-SAT | Name every subformula, write each as clauses, and pad short clauses to exactly three literals with fresh variables. See [[cs/dsa/three-cnf-sat|3-CNF-SAT]]. |
| 3-CNF-SAT → CLIQUE | One vertex per literal in each clause, edges between literals in different clauses that do not contradict, `k` equal to the number of clauses. |
| CLIQUE → VERTEX-COVER | Complement graph, `k` becomes `\|V\| - k`, as in the example above. |
| VERTEX-COVER → HAM-CYCLE | Gadgets built from each vertex and edge. See [[cs/dsa/hamiltonian-cycle|Hamiltonian cycle]]. |
| HAM-CYCLE → TSP | Complete graph with weight 0 on original edges and weight 1 on added ones, bound 0. See [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]]. |
| VERTEX-COVER → SUBSET-SUM | One base-4 integer per vertex and per edge, with one digit per edge plus a top digit counting vertices. See [[cs/dsa/subset-sum|subset sum]]. |

Textbooks route the same facts differently. Karp's original tree hangs CLIQUE directly under SAT and VERTEX-COVER under CLIQUE, while another standard presentation reduces CIRCUIT-SAT straight to 3-CNF-SAT and proves VERTEX-COVER hard through INDEPENDENT-SET, and some presentations hang SUBSET-SUM directly under 3-CNF-SAT instead of under VERTEX-COVER. All of these routes are valid because each problem in the tree is also in NP and reductions compose. What is stable is the method, not which route a given textbook uses.

## Where it gets subtle

> [!warning] Reduce from the known problem, toward the new one
> Proving `B` hard needs `A ≤p B` with `A` known hard. Reducing `B` to a known hard `A` proves only that `B` is no harder than `A`. The full treatment, with a counter-case, is in [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]].

> [!warning] NP-complete is not proved exponential
> Nobody has shown that NP-complete problems need exponential time. The claim is conditional: a polynomial algorithm for one would collapse `P` and `NP`. That is strong evidence, and it is not a proof.

> [!warning] A hard problem class does not make every instance hard
> NP-completeness is a worst-case statement over all instances. A small change in the problem can flip it: graph 2-coloring is in P, while 3-coloring is NP-complete, even on planar graphs. Special cases, small instances and approximate answers are the usual ways around it: see [[cs/dsa/approximation-schemes-ptas-and-fptas|approximation schemes]].

> [!warning] Numbers can hide the hardness
> SUBSET-SUM and knapsack are NP-complete, yet a dynamic program solves them in time proportional to the target number or capacity. That is not a polynomial-time algorithm because the target's value is exponential in the bits that write it. See [[cs/dsa/pseudo-polynomial-time|pseudo-polynomial time]]. Problems like TSP stay NP-hard even when all the numbers are tiny.

> [!warning] Optimization versions are NP-hard, not NP-complete
> "Find the cheapest tour" is NP-hard. Only the decision version can be NP-complete. See [[cs/dsa/decision-search-and-optimization-problems|decision, search and optimization problems]].

Taken together: NP-complete means in NP and NP-hard, NP-hard alone does not need membership in NP, and a new problem is proved NP-complete by a verifier plus a reduction from a known NP-complete problem.

## Related Notes

- [[cs/dsa/p-and-np|P and NP]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/pseudo-polynomial-time|Pseudo-Polynomial Time]]
- [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]
- [[cs/dsa/three-cnf-sat|3-CNF-SAT]]
- [[cs/dsa/clique-problem|Clique Problem]]
- [[cs/dsa/vertex-cover|Vertex Cover]]
- [[cs/dsa/hamiltonian-cycle|Hamiltonian Cycle]]
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]
- [[cs/dsa/subset-sum|Subset Sum]]
- [[cs/dsa/approximation-algorithms|Approximation Algorithms]]
- [[cs/dsa/approximation-schemes-ptas-and-fptas|Approximation Schemes: PTAS and FPTAS]]
- [[cs/dsa/set-cover|Set Cover]]
- [[cs/dsa/decision-search-and-optimization-problems|Decision, Search, and Optimization Problems]]
- [[cs/math/decidability-and-computability|Decidability and Computability]]
- [[cs/dsa/time-complexity-analysis|Time Complexity Analysis]]

## Sources

- NP-completeness, Wikipedia. https://en.wikipedia.org/wiki/NP-completeness . Backs the definition of NP-complete as in NP and NP-hard, the definition of NP-hard as everything in NP transformable to it in polynomial time without needing to be in NP, the two-step method of showing membership in NP and reducing a known NP-complete problem, the Cook-Levin theorem as the first proof that NP-complete problems exist, Karp's 1972 follow-up, the consequence that a polynomial algorithm for one NP-complete problem solves all of NP, the examples of NP-complete problems, and graph 2-coloring being in P while 3-coloring is NP-complete even on planar graphs.
- NP-hardness, Wikipedia. https://en.wikipedia.org/wiki/NP-hardness . Backs the statement that NP-hard problems need not be in NP and may be undecidable, the halting problem as NP-hard but not NP-complete with the reason, travelling salesman as NP-hard, knapsack, maximum clique and graph coloring as NP-hard optimization problems, and the requirement that NP-complete problems lie in NP.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs NP-hard as "a polynomial-time algorithm would imply one for every problem in NP", NP-complete as NP-hard and in NP, thousands of known NP-complete problems, the Cook-Levin theorem credited to Cook and Levin independently, the rule to reduce a known hard problem to the new one, the circuit-to-formula and circuit-to-3-CNF reductions, the independent-set route to clique and vertex cover through the complement graph, the vertex-cover route to Hamiltonian cycle and subset sum, the traveling salesman problem as NP-hard via Hamiltonian cycle, and the strong NP-hardness of TSP with weights 1 or 2.
- Karp's 21 NP-complete problems, Wikipedia. https://en.wikipedia.org/wiki/Karp%27s_21_NP-complete_problems . Backs Karp's 1972 paper "Reducibility Among Combinatorial Problems", its use of Cook's 1971 result, and the original tree in which CLIQUE sits under SAT, VERTEX-COVER under CLIQUE, and Hamilton circuit under VERTEX-COVER.
- Clique problem, Wikipedia. https://en.wikipedia.org/wiki/Clique_problem . Backs the reduction from satisfiability to clique with one vertex per literal in a clause, edges between compatible literals in different clauses, and `k` equal to the number of clauses, and the clique decision problem being NP-complete.
- Subset sum problem, Wikipedia. https://en.wikipedia.org/wiki/Subset_sum_problem . Backs subset sum being NP-complete and its pseudo-polynomial dynamic program.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the decision version of TSP being NP-complete and Karp's Hamiltonian cycle result implying TSP is NP-hard.
- Pseudo-polynomial time, Wikipedia. https://en.wikipedia.org/wiki/Pseudo-polynomial_time . Backs knapsack being NP-hard with an `O(nW)` dynamic program that is pseudo-polynomial because `W` takes only `log W` bits.
