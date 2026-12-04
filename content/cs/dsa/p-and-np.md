---
title: "P and NP"
description: "P holds the decision problems that can be solved in polynomial time, NP holds those whose yes-answers can be checked in polynomial time, and nobody knows whether the two are the same."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
date: 2026-12-03
updated:
aliases:
  - P vs NP
  - P versus NP
  - Polynomial time and verification
  - Certificate and verifier
---

## Overview

Finding a route that visits every city once is hard to do by hand. Checking a route someone hands you takes a minute with a pencil. That gap between producing an answer and confirming one is the whole subject of **P and NP**. Complexity theory turns it into two classes of problems and one open question: if an answer can always be confirmed quickly, can it always be found quickly?

> [!note] The idea
> **P** is the set of decision problems that can be *solved* in polynomial time. **NP** is the set of decision problems where every yes-instance has a short **certificate** that a **verifier** can *check* in polynomial time. Every problem in P is also in NP, so `P ⊆ NP`. Whether `P = NP` is unsolved.

## Polynomial time and decision problems

Both classes are about [[cs/dsa/decision-search-and-optimization-problems|decision problems]], whose answer is yes or no. Optimization questions enter by adding a bound: "what is the shortest tour?" becomes "is there a tour of length at most `k`?" This keeps the theory clean, and the optimization version is at least as hard as its decision version, because an optimizer answers the yes-or-no question as a side effect.

"Quickly" means polynomial in the input size: the running time is `O(n^c)` for some constant `c`, where `n` is the size of the input. That is a crude line, since `n^100` is not fast in practice, but it is a line that does not move when the machine model changes. The word *size* carries a trap: it means the number of bits needed to write the input, which matters for problems with numeric inputs (see [[cs/dsa/pseudo-polynomial-time|pseudo-polynomial time]]). For a graph, a list of vertices and edges is polynomially related to the adjacency matrix, so `n` is safe to treat as the vertex count there. Ordinary [[cs/dsa/time-complexity-analysis|time complexity analysis]] supplies the tools for measuring the running time itself.

## P: solve it fast

A problem is in P if some algorithm answers every instance in polynomial time. Shortest paths and [[cs/dsa/max-flow-min-cut-theorem|maximum flow]] are in P in the sense that matters here, since their decision versions ("is there a path of length at most `k`?") have polynomial algorithms. Deciding whether a graph can be 2-colored is also in P.

## NP: check it fast

NP is the set of decision problems with this property: if the answer is yes, there is a proof of that fact that can be checked in polynomial time. The proof is the certificate, and the polynomial-time checker is the verifier. Two conditions are easy to overlook. The certificate must be short, meaning polynomial in the input size, or the checker could not even read it. And the verifier gets the certificate for free. Nothing in the definition says how to find one.

The name is an abbreviation of *nondeterministic polynomial time*, from an equivalent definition using nondeterministic machines. It does not mean "not polynomial."

> [!example] Checking a Hamiltonian cycle
> A **Hamiltonian cycle** visits every vertex exactly once and returns to the start. Take a graph on vertices 1 to 5 with edges `1-2, 2-3, 3-4, 4-5, 5-1, 1-3, 2-4`. Is there a Hamiltonian cycle?
>
> Given the certificate `1, 2, 3, 4, 5`, the verifier checks two things:
>
> 1. The list contains each of the 5 vertices exactly once.
> 2. Every consecutive pair is an edge, including the closing pair: `1-2, 2-3, 3-4, 4-5, 5-1`. All five are edges, so the answer is yes.
>
> That is `n` edge lookups. A second certificate, `1, 3, 2, 4, 5`, also passes: its pairs are `1-3, 3-2, 2-4, 4-5, 5-1`, all edges. These are the only two cycles in this graph.
>
> Finding a cycle with no certificate is a search. In a complete graph on `n` vertices there are `(n-1)!/2` distinct cycles, because a cycle has no fixed start (divide by `n`), and no fixed direction (divide by 2). That gives 12 candidates for `n = 5`, 181,440 for `n = 10`, 43,589,145,600 for `n = 15` and 60,822,550,204,416,000 for `n = 20`. A check costs at most 20 lookups at every one of those sizes. This is the shape of [[cs/dsa/combinatorial-explosion|combinatorial explosion]], and the counts show why checking every candidate fails. They do not show that no clever algorithm exists, and no one has proved that.

The same pattern fits [[cs/dsa/subset-sum|subset sum]]. For the numbers `{3, 34, 4, 12, 5, 2}` and target 9, the certificate `{4, 5}` is checked by one pass of additions. Searching blind means up to `2^6 = 64` subsets, and the number doubles with every extra element.

## Why P sits inside NP

If a problem is in P, the verifier can ignore the certificate and solve the instance from scratch, in polynomial time. So every problem in P is in NP. The picture is nested: P is a region inside NP, and the open question is whether NP has anything outside it.

NP problems are also all decidable. A brute-force loop over every possible short certificate always terminates, which separates NP from the undecidable problems in [[cs/math/decidability-and-computability|decidability and computability]]. NP stays inside the decidable problems, and the question is only about speed.

## The open question

The statement `P = NP?` asks whether every problem whose yes-answers can be checked quickly can also be solved quickly. Stephen Cook stated it precisely in 1971, and Leonid Levin independently did so in 1973. It is one of the seven Millennium Prize Problems, and each carries a US$1,000,000 prize for the first correct solution.

Most computer scientists believe `P ≠ NP`. Gasarch's polls put that share at 61% in 2001, 83% in 2011 and 88% in 2018. A poll measures belief, and no proof has been found in either direction. The practical consequence of the belief is in [[cs/dsa/np-completeness|NP-completeness]]: a small family of problems is known to be so expressive that a fast algorithm for any one of them would settle the question for all of NP.

## Where it gets subtle

> [!warning] NP does not mean hard
> Membership in NP is a statement about checking. Every problem in P is in NP, easy ones included. A problem that is in NP can still have a fast solving algorithm. Hardness needs a separate argument, which is what [[cs/dsa/np-completeness|NP-complete and NP-hard]] formalize.

> [!warning] Yes-answers only
> The definition gives a short proof for yes-instances. For a no-instance it says nothing. "This circuit can never output true" has no known short proof, which is the territory of **co-NP**, the class of problems whose no-answers have short proofs. Whether NP and co-NP are equal is also open.

> [!warning] The certificate is the part that costs nothing
> A verifier that must search for its own evidence is just a solver. The speed of checking comes from being handed the evidence. Reading "easy to verify" as "easy to find" is the mistake the open question is named after.

> [!warning] Optimization problems are not in NP as stated
> NP is a class of decision problems. "Find the shortest tour" is not a yes-or-no question, so it is not in NP until it is turned into "is there a tour of length at most `k`?" Hardness results are normally stated for the decision version for this reason.

In short, P is solving in polynomial time, NP is checking a certificate in polynomial time, `P ⊆ NP`, and the open question is whether that inclusion is strict.

## Related Notes

- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/pseudo-polynomial-time|Pseudo-Polynomial Time]]
- [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]
- [[cs/dsa/hamiltonian-cycle|Hamiltonian Cycle]]
- [[cs/dsa/subset-sum|Subset Sum]]
- [[cs/dsa/decision-search-and-optimization-problems|Decision, Search, and Optimization Problems]]
- [[cs/dsa/combinatorial-explosion|Combinatorial Explosion]]
- [[cs/math/decidability-and-computability|Decidability and Computability]]

## Sources

- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the definitions of P, NP and co-NP as classes of decision problems, the certificate-checking description of NP, circuit satisfiability as a problem in NP with a satisfying input as its proof, the point that every problem in P is in NP because the answer can be recomputed, the absence of a known short proof that a circuit is unsatisfiable, the belief that NP and co-NP differ, polynomial time as `O(n^c)` in the input size, and NP standing for nondeterministic polynomial time.
- P versus NP problem, Wikipedia. https://en.wikipedia.org/wiki/P_versus_NP_problem . Backs the statement that P is the class solvable in polynomial time and NP the class whose yes-answers can be verified in polynomial time, `P ⊆ NP`, Cook's 1971 and Levin's 1973 statements of the problem, the US$1,000,000 Millennium Prize, and the poll figures of 61% in 2001, 83% in 2011 and 88% in 2018 believing `P ≠ NP`.
- NP-hardness, Wikipedia. https://en.wikipedia.org/wiki/NP-hardness . Backs the statement that all problems in NP are decidable.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the count `(n-1)!/2` of distinct tours for a symmetric instance, through its seven-city example giving `(7-1)!/2 = 360`.
- NP-completeness, Wikipedia. https://en.wikipedia.org/wiki/NP-completeness . Backs the statement that graph 2-coloring is in P.
