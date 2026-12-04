---
title: "Approximation Algorithms"
description: "How to prove a solution is within a fixed factor of the best possible without ever computing the best possible: bound the algorithm against a lower bound on the optimum."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
  - np-hard
date: 2026-12-03
updated:
aliases:
  - Approximation Ratio
  - Approximation Algorithm
  - Performance Guarantee
  - rho-approximation
---

## Overview

Many optimization problems are [[cs/dsa/np-completeness|NP-hard]], so no polynomial-time algorithm is known that always returns the best answer. An **approximation algorithm** gives up exactly that: it runs in polynomial time and returns a feasible answer that is provably within a stated factor of the best one. The puzzle is in the word "provably". To say "this answer is at most twice the optimum" you seem to need the optimum, and finding the optimum is the hard part.

> [!note] The idea
> Write `ALG` for the value the algorithm returns and `OPT` for the value of the best solution. A **ratio** `ρ ≥ 1` is a guarantee that holds on every input: `ALG ≤ ρ·OPT` for a minimization problem, `ALG ≥ OPT/ρ` for a maximization problem. You prove it without computing `OPT` by finding a **lower bound** `LB ≤ OPT` (an **upper bound** `UB ≥ OPT` for maximization) that is easy to compute, then proving `ALG ≤ ρ·LB`. The chain `ALG ≤ ρ·LB ≤ ρ·OPT` finishes the proof.

## The ratio

The guarantee is a statement about the worst case, so it is a different kind of claim from "this algorithm usually does well". It is also stated the same way for both directions of optimization if `ρ` is kept at least 1.

- **Minimization** (cost, size, length): `ALG ≤ ρ·OPT`. A `2`-approximation never returns more than twice the smallest possible cost.
- **Maximization** (value, profit): `ALG ≥ OPT/ρ`. A `2`-approximation never returns less than half the largest possible value.

Some authors write the maximization factor as a number below 1, so that a "1/2-approximation" means the same thing as a `2`-approximation here ([[cs/dsa/approximation-schemes-ptas-and-fptas|approximation schemes]] use that convention for their `1 - ε` guarantee). This note and its siblings always keep `ρ ≥ 1`.

A ratio of exactly 1 would mean the algorithm is always optimal. The term is also called the performance guarantee or approximation factor, and an approximation algorithm is required to run in polynomial time, otherwise brute force would qualify with `ρ = 1`.

> [!warning] A ratio is a proven worst case, not an average
> `ρ = 2` says "never worse than 2" over all inputs. Most inputs usually land far closer to `OPT`. Whether the bound can be improved is a separate question: either someone finds a family of inputs where the algorithm really does reach `ρ` (the analysis is **tight**), or the proof is simply loose and the true worst case is smaller.

## The lower-bound trick

The optimum is unknown, but it does not have to be known to be *compared against*. Any quantity that is provably no larger than `OPT` and that the algorithm can reason about will do.

For a minimization problem the proof has two parts:

1. **A lower bound on `OPT`.** Show `LB ≤ OPT` for every instance, using only what any solution must satisfy.
2. **An upper bound on `ALG` in terms of `LB`.** Show `ALG ≤ ρ·LB`, using only how the algorithm behaves.

Together, `ALG ≤ ρ·LB ≤ ρ·OPT`. The lower bound is often much weaker than `OPT`, and that is fine, as long as the algorithm's cost is comparable to it. For maximization the roles flip: bound `OPT` from above by `UB`, and show `ALG ≥ UB/ρ`.

A maximization proof can also lean on a lower bound. If the algorithm loses an additive amount `A`, so `ALG ≥ OPT - A`, that is a small fraction of `OPT` only when `OPT` is at least comparable to `A`. A bound `LB ≤ OPT` with `A ≤ ε·LB` gives `ALG ≥ OPT - ε·LB ≥ (1 - ε)·OPT`. The knapsack scheme in [[cs/dsa/approximation-schemes-ptas-and-fptas|approximation schemes]] works this way: its rounding loses at most `ε·M`, where `M`, the value of the most valuable item, is a lower bound on `OPT`. The two uses fit together. The upper bound `UB` is how a maximization proof bounds `ALG` against `OPT` from the outside, and the lower bound `LB` is how it shows an additive loss is small relative to `OPT`.

Two lower bounds appear in nearly every treatment, and each has its own note that carries the full proof.

**Vertex cover.** A [[cs/dsa/vertex-cover|vertex cover]] is a set of vertices touching every edge. The algorithm repeatedly picks any uncovered edge and adds *both* its endpoints. The picked edges share no vertex, so they form a matching `M`. Any cover, the optimal one included, needs at least one endpoint from each matching edge, and those endpoints are all different, so `OPT ≥ |M|`. That is the lower bound. The algorithm's cover has exactly two vertices per matching edge, so `ALG = 2|M| ≤ 2·OPT`. The full argument, and what makes the edge choice safe, are in the vertex cover note.

**Metric TSP.** In the [[cs/dsa/traveling-salesman-problem|traveling salesman problem]] with distances that obey the triangle inequality, delete one edge from the optimal tour and a spanning tree remains, so the weight of a minimum spanning tree is at most the optimal tour length: `MST ≤ OPT`. Walking around the doubled tree and skipping repeated cities costs at most `2·MST`, because the triangle inequality says a shortcut is never longer. So `ALG ≤ 2·MST ≤ 2·OPT`. The same note also shows why dropping the triangle inequality makes any constant ratio impossible unless P equals NP.

> [!example] Bounding against a matching, by hand
> The path with vertices `1, 2, 3, 4, 5, 6` has edges `12, 23, 34, 45, 56`. Run the vertex cover algorithm and pick edge `23` first, then `45`.
>
> - Picking `23` adds vertices `2, 3` and removes the edges touching them: `12, 23, 34`.
> - Picking `45` adds `4, 5` and removes `45, 56`. No edges are left.
> - The cover is `{2, 3, 4, 5}`, so `ALG = 4`. The picked edges form the matching `M = {23, 45}`, so `LB = |M| = 2`.
>
> The guarantee holds: `4 ≤ 2·2 = 4 ≤ 2·OPT`. The optimum is `OPT = 3`, for example `{2, 4, 5}`, so the true ratio on this input is `4/3`, below the proven `2`. The bound `OPT ≥ 2` was loose, and the proof still worked.
>
> Whether `2` can be reached by this algorithm is a question about the worst input and the worst edge choices, and the [[cs/dsa/vertex-cover|vertex cover]] note works that case.

## Where lower bounds come from

The matching and the spanning tree are both found by looking at the problem's structure. Two other sources are common.

- **A relaxation.** Drop a hard requirement and the solver can sometimes find the best answer to the easier problem exactly. For a minimization problem the relaxed optimum can only be smaller, so it is a lower bound on `OPT`. Replacing "choose each set or not" by "choose each set to a fraction between 0 and 1" turns a covering problem into a [[cs/math/linear-programming-and-duality|linear program]], and the relaxed value is a lower bound on the integer optimum. Duality then supplies a certificate for that bound.
- **A greedy accounting.** The analysis of [[cs/dsa/set-cover|greedy set cover]] charges each element a cost as it is covered, then compares the charges to the optimal cover. No explicit lower-bound number appears, but the structure is the same: bound what the algorithm pays by what any cover must pay.

## What the ratio buys, and what it cannot

A ratio only exists where the problem allows one. Some problems have constant-ratio algorithms (vertex cover has `2`, metric TSP has `2` by the spanning-tree method). [[cs/dsa/set-cover|Set cover]] has a ratio that grows slowly with the number of elements `n` to cover, about `ln n`. Others resist approximation altogether: the general traveling salesman problem has no polynomial-time `α`-approximation for any constant `α` unless P equals NP, and the same holds for maximum clique. These **hardness of approximation** results are reductions in the style of [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]], used to show that a good enough approximation would solve an NP-complete problem exactly.

This is also why an optimization problem and its yes-or-no version behave differently here. Approximation talks about *how good* an answer is, so it lives on the optimization side of the split described in [[cs/dsa/decision-search-and-optimization-problems|decision, search, and optimization problems]], and its natural companion is a [[cs/dsa/greedy-algorithms|greedy]] or local rule that is fast but not guaranteed optimal.

Closer and closer ratios cost more time. When a family of algorithms offers any ratio `1 + ε` you ask for, in time that depends on `ε`, it is an approximation scheme, covered in [[cs/dsa/approximation-schemes-ptas-and-fptas|PTAS and FPTAS]].

## Related Notes

- [[cs/dsa/vertex-cover|Vertex Cover]]: the matching lower bound and the 2-approximation proof
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]: the spanning-tree lower bound and the no-constant-ratio result
- [[cs/dsa/set-cover|Set Cover]]: a ratio that grows with the problem
- [[cs/dsa/approximation-schemes-ptas-and-fptas|Approximation Schemes (PTAS and FPTAS)]]: choosing the ratio and paying in time
- [[cs/dsa/greedy-algorithms|Greedy Algorithms]]
- [[cs/dsa/decision-search-and-optimization-problems|Decision, Search, and Optimization Problems]]
- [[cs/math/linear-programming-and-duality|Linear Programming and Duality]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/p-and-np|P and NP]]

## Sources

- David P. Williamson and David B. Shmoys, The Design of Approximation Algorithms (electronic edition, Cambridge University Press, 2011), Chapters 1 to 3. https://www.designofapproxalgs.com/book.pdf . Backs the definition of an alpha-approximation algorithm as polynomial-time with a value within a factor alpha of optimal, the alternative convention of alpha above 1 for minimization and below 1 for maximization, vertex cover as a special case of set cover, the 2-approximation for vertex cover, and the theorem that no alpha-approximation exists for the general traveling salesman problem unless P equals NP.
- Approximation algorithm, Wikipedia. https://en.wikipedia.org/wiki/Approximation_algorithm . Backs the relative performance guarantee in both directions, the relaxation value used as a lower bound on the optimum (vertex cover example), and the existence of problems that cannot be approximated within any constant factor unless P equals NP (maximum clique).
- Vertex cover, Wikipedia. https://en.wikipedia.org/wiki/Vertex_cover . Backs the maximal matching argument: any cover contains an endpoint of each matching edge, so the matching size is a lower bound, and the cover is at most twice the optimum.
- Travelling salesman problem, Wikipedia. https://en.wikipedia.org/wiki/Travelling_salesman_problem . Backs the doubled minimum spanning tree method, shortcutting repeated cities by the triangle inequality, and its use as the simple 2-approximation for metric TSP.
