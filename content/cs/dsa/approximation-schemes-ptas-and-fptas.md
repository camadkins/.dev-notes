---
title: "Approximation Schemes: PTAS and FPTAS"
description: "A scheme lets you pick the error you can live with and pay for it in running time, and the difference between a PTAS and an FPTAS is how steeply that price rises as the error shrinks."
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
  - PTAS
  - FPTAS
  - Polynomial-Time Approximation Scheme
  - Fully Polynomial-Time Approximation Scheme
  - Approximation Scheme
---

## Overview

A single [[cs/dsa/approximation-algorithms|approximation algorithm]] comes with one fixed ratio, such as 2. An **approximation scheme** is a whole family of algorithms, one for every error `ε > 0` you might ask for, where the algorithm for `ε` guarantees a solution within a factor `1 + ε` of optimal. You decide how much error you can tolerate. The scheme then sets the running time you pay.

> [!note] The idea
> A **PTAS** (polynomial-time approximation scheme) runs in time polynomial in the input size `n` for every fixed `ε`, but the polynomial itself may change with `ε`. An **FPTAS** (fully polynomial-time approximation scheme) runs in time polynomial in both `n` and `1/ε`. Both let `ε` go as close to 0 as you like, and neither reaches 0 (that would be an exact solution to an NP-hard problem). What separates them is the price of a small `ε`: a PTAS may charge an exponent that grows as `1/ε`, an FPTAS charges only a polynomial in `1/ε`.

## Fixing the error

Following the convention of [[cs/dsa/approximation-algorithms|approximation algorithms]], a scheme promises, for the error `ε` you choose:

- **Minimization:** `ALG ≤ (1 + ε)·OPT`.
- **Maximization:** `ALG ≥ (1 - ε)·OPT`. In terms of a ratio `ρ ≥ 1`, this is `ρ = 1/(1 - ε)`, which is close to `1 + ε` for small `ε`.

Here `ε` is an **input** to the algorithm, not a constant buried in the analysis. Asking for `ε = 0.1` guarantees within 10 percent. Asking for `ε = 0.001` guarantees within 0.1 percent and costs more time.

The two definitions differ only in what the running time may depend on:

| Scheme | Time for error `ε` on input of size `n` | Example shapes |
| ------ | ---------------------------------------- | -------------- |
| PTAS | polynomial in `n` for each fixed `ε`, any dependence on `ε` | `n^(1/ε)`, `n^(2/ε)`, `(1/ε)^(1/ε)·n` |
| FPTAS | polynomial in `n` **and** in `1/ε` | `n³/ε`, `n²/ε²` |

Every FPTAS is a PTAS. The reverse fails: unless P equals NP there are problems with a PTAS and no FPTAS.

> [!warning] "Polynomial" in a PTAS does not mean practical
> A running time like `n^(1/ε)` is polynomial in `n` for each fixed `ε`, so it qualifies. For `n = 1000` it is `10^6` operations at `ε = 0.5`, `10^30` at `ε = 0.1`, and `10^300` at `ε = 0.01`. The scheme exists and is useless at the error you actually want. The exponent is allowed to grow as `ε` shrinks, and a PTAS gives no promise about how fast. Only the FPTAS promises that the cost of shrinking `ε` stays polynomial.

A middle class, the efficient PTAS (EPTAS), requires the exponent on `n` to be a constant that does not depend on `ε`, while the constant factor may depend on `ε` arbitrarily.

## An FPTAS for knapsack

The [[cs/dsa/knapsack-problem|0/1 knapsack problem]] is NP-hard but has a dynamic program that runs in time proportional to the capacity, a [[cs/dsa/pseudo-polynomial-time|pseudo-polynomial]] bound. There is a second dynamic program, indexed by total value instead of total weight: for each achievable value, the smallest weight that reaches it. Its running time is `O(n·V)`, where `V` is the sum of the item values. If the values are huge, this is slow.

The scheme shrinks the values, runs the exact program on the small values, and argues the lost accuracy is small.

1. Let `M` be the largest item value. Choose the **scale** `μ = ε·M/n`.
2. Replace each value `v` by `v' = ⌊v/μ⌋`, rounding down.
3. Solve the rounded instance exactly with the value-indexed dynamic program.
4. Return those items, evaluated at their true values.

Each rounded value is at most `n/ε` (because `v/μ ≤ M/μ = n/ε`), so the total `V'` is at most `n²/ε`, and the dynamic program runs in `O(n·V') = O(n³/ε)` time. That is polynomial in `n` and in `1/ε`, so this is an FPTAS.

**Why the error is at most `ε`.** Rounding down changes each value by less than `μ`, so any set of at most `n` items changes in total value by less than `n·μ = ε·M`. Knapsack is a maximization problem, so the guarantee is `ALG ≥ (1 - ε)·OPT`, and the loss `ε·M` is an additive amount. An additive loss is small relative to `OPT` only if `OPT` is at least as large as something comparable to it, so this proof needs a lower bound on `OPT`, a relative of the lower-bound trick in [[cs/dsa/approximation-algorithms|approximation algorithms]] (which also covers the upper-bound form for maximization). Here the bound is `M ≤ OPT`, because the single most valuable item is a feasible solution on its own (every item fits, otherwise discard it first). Let `O` be an optimal set and `S` the returned set. `S` is optimal for the rounded values, so

```
value(S) ≥ μ·Σ_{S} v'  ≥  μ·Σ_{O} v'  ≥  value(O) - n·μ  =  OPT - ε·M  ≥  (1 - ε)·OPT
```

The error budget `ε·M` is a fraction `ε` of a number that `OPT` is at least as large as, so it is at most a fraction `ε` of `OPT`.

> [!example] One instance, two values of ε
> Four items with `(weight, value)` = `(10, 40)`, `(4, 19)`, `(7, 24)`, `(8, 18)` and capacity 12. The optimum is items 2 and 3, weight 11, value `19 + 24 = 43`. (Item 1 alone is `40`, since item 1 plus anything else exceeds the capacity.)
>
> **ε = 0.5.** `n = 4`, `M = 40`, so `μ = 0.5·40/4 = 5`. Rounded values: `⌊40/5⌋ = 8`, `⌊19/5⌋ = 3`, `⌊24/5⌋ = 4`, `⌊18/5⌋ = 3`. On the rounded data, item 1 alone scores `8`, items 2 and 3 score `3 + 4 = 7`, items 2 and 4 score `6`. Item 1 wins, so the scheme returns item 1 with true value `40`. That is below the optimum `43`, but above the guarantee `(1 - 0.5)·43 = 21.5`. The rounding blurred `24` and `19` enough to flip the winner. The total possible damage was `n·μ = 20`, and the actual loss was `3`.
>
> **ε = 0.05.** Now `μ = 0.05·40/4 = 0.5`. Rounded values: `80, 38, 48, 36`. Items 2 and 3 score `86`, beating item 1's `80`. The scheme returns the true optimum `43`.
>
> Smaller `ε` means a finer scale `μ`, larger rounded values, a bigger table, and a better answer.

## Where the line between PTAS and FPTAS falls

Knapsack gets an FPTAS because the hardness hides in the size of the numbers. Shrink the numbers and the dynamic program becomes cheap. The rounding needs a pseudo-polynomial algorithm to start from, and such an algorithm only helps when the numbers can be exponentially large relative to the input length.

Problems that stay hard even with small numbers cannot have an FPTAS (unless P equals NP). Such a problem is **strongly NP-hard**: it remains NP-hard when every number in the input is bounded by a polynomial in `n`. The argument is short. Suppose an FPTAS existed and the optimum were a whole number at most `q(n)` for some polynomial `q`. Ask the FPTAS for error `ε = 1/(2q(n))`. Its answer is within `ε·OPT ≤ 1/2` of optimal, and the value of any solution is a whole number, so the answer is exactly optimal, and the running time is polynomial in `n` and `2q(n)`, so polynomial in `n`. That would solve a strongly NP-hard problem in polynomial time. The same argument applies to scheduling jobs on identical machines, which has a PTAS but, being strongly NP-hard, no FPTAS unless P equals NP.

The Euclidean traveling salesman problem is a standard example of a problem with a PTAS: it returns a tour of length at most `(1 + ε)` times the shortest. By contrast the general [[cs/dsa/traveling-salesman-problem|traveling salesman problem]] has no constant-ratio algorithm at all unless P equals NP.

## The dependence on ε is a limit

As `ε` shrinks toward 0, the guarantee `1 + ε` approaches 1, a [[cs/math/limits-and-continuity|limit]] that is never attained for an NP-hard problem. The running time approaches infinity from the other direction. The two behaviors are the trade the scheme offers: a smooth dial between "fast and rough" and "slow and exact", whose cost curve is the whole distinction between PTAS and FPTAS. Writing the cost as a function of `n` and `1/ε` and reading off its growth is an exercise in [[cs/dsa/time-complexity-analysis|time complexity analysis]], with `1/ε` as a second input size alongside `n`.

## Related Notes

- [[cs/dsa/approximation-algorithms|Approximation Algorithms]]: the ratio and the lower-bound trick used in the knapsack proof
- [[cs/dsa/knapsack-problem|Knapsack Problem]]: the problem and its exact dynamic programs
- [[cs/dsa/pseudo-polynomial-time|Pseudo-Polynomial Time]]: why the value-indexed program is polynomial only in the numbers
- [[cs/dsa/subset-sum|Subset Sum]]: a closely related problem about sums of numbers
- [[cs/dsa/time-complexity-analysis|Time Complexity Analysis]]
- [[cs/math/limits-and-continuity|Limits and Continuity]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]

## Sources

- David P. Williamson and David B. Shmoys, The Design of Approximation Algorithms (electronic edition, Cambridge University Press, 2011), Chapter 3. https://www.designofapproxalgs.com/book.pdf . Backs the definitions of PTAS and FPTAS, that the running time may depend on 1/epsilon exponentially or worse, the knapsack scheme (scale mu = epsilon times the largest value over n, round down, run the value-based dynamic program), the O(n^3/epsilon) running time, the (1 - epsilon) proof using that the largest value is at most the optimum, and that strongly NP-complete problems have no FPTAS unless P equals NP, with the scheduling example and the choice of epsilon that forces an exact answer.
- Polynomial-time approximation scheme, Wikipedia. https://en.wikipedia.org/wiki/Polynomial-time_approximation_scheme . Backs the PTAS, EPTAS and FPTAS definitions, that O(n^(1/epsilon)) counts as a PTAS and the exponent can grow dramatically as epsilon shrinks, that FPTAS is strictly contained in PTAS unless P equals NP, and the PTAS for the Euclidean traveling salesman problem.
- Knapsack problem, Wikipedia. https://en.wikipedia.org/wiki/Knapsack_problem . Backs that knapsack has an FPTAS by rounding values to make them polynomially bounded, the scaling by the largest value, the (1 - epsilon) guarantee, and the pseudo-polynomial dynamic program.
