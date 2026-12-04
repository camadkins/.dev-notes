---
title: "Pseudo-Polynomial Time"
description: "An algorithm that is polynomial in a number's value is exponential in the bits that write it, which is how subset sum has a fast-looking dynamic program and is still NP-complete."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
date: 2026-12-03
updated:
aliases:
  - Pseudo-polynomial
  - Pseudopolynomial time
  - Weakly NP-complete
  - Strongly NP-complete
  - Weak and strong NP-hardness
---

## Overview

The dynamic program for [[cs/dsa/subset-sum|subset sum]] runs in time proportional to `n × t`, where `n` is the number of items and `t` is the target. That looks polynomial, and subset sum is [[cs/dsa/np-completeness|NP-complete]]. If both were true, `P = NP` would be settled. The resolution is a definition: "polynomial time" is measured against the length of the input, and a number's length is not its value.

> [!note] The idea
> The **input size** of a number is the count of bits needed to write it, about `log2` of its value. A number with `b` bits can have a value near `2^b`. An algorithm whose running time is polynomial in the numeric *values* in the input, but not in the *bit length*, is **pseudo-polynomial**. Its running time is exponential in the input size, so it is not a polynomial-time algorithm.

## Size is bits

A natural number `N` can be written in binary with no more than `log2 N + 1` bits, so the memory needed grows logarithmically with the value. Doubling a number adds one bit. This is the [[cs/math/logarithms-and-exponentials|logarithm and exponential]] pair doing its job: bit length is the logarithm of the value, and value is the exponential of the bit length.

Two forms of the same relationship follow, and both are used below.

- Running time as a function of the *value* `N` can be sub-linear and still be hopeless in terms of the bit length `b`, because `N` is about `2^b`.
- If numbers are written in **unary**, as a string of `N` ones, then the length is `N` and the value and length coincide. In unary an algorithm polynomial in value is polynomial in length.

For graphs the issue does not arise: the number of vertices is polynomially related to the length of an adjacency matrix. It appears for problems whose input contains numbers, such as targets, weights and capacities.

> [!example] Trial division
> To test whether `n` is prime, divide it by every integer up to `√n`. When `n` is prime the loop runs about `√n` times. That is fewer than `n` steps, yet the cost per added bit is a factor of `√2`.
>
> | `n` | Bits | Divisions, about `√n` |
> |---|---|---|
> | `2^31 - 1` | 31 | 46,340 |
> | `2^61 - 1` | 61 | 1,519,000,000 |
>
> Thirty more bits made the input about twice as long and the work about 32,768 times larger (`2^15`). The step count is a polynomial in the value `n`, and an exponential in the input size. Primality does have a genuine polynomial-time algorithm, the AKS test of 2002, which runs in `O((log n)^6)`. Pseudo-polynomial describes this *algorithm*, not the problem.

## The subset sum bound

Given `S = {x_1, ..., x_n}` and a target `t`, the [[cs/dsa/dynamic-programming|dynamic programming]] table has `n + 1` rows and `t + 1` columns and each cell takes constant work, so the time is `O(nt)`. The table and a hand trace are in [[cs/dsa/subset-sum|subset sum]]. This note keeps only the question of what `t` costs to write.

## Why it is not polynomial

Let `n = 30` items and a target `t` each be written with 40 bits. The input is about `30 × 40 + 40 = 1,240` bits. A 40-bit target can be as large as `2^40 - 1 = 1,099,511,627,775`, so the table has `(30 + 1)(2^40) = 34,084,860,461,056` entries, about 3.4 × 10^13. Each additional bit in `t` doubles that, while the input grows by one bit.

If `t` is bounded by a polynomial in `n`, the same program is fast, because the table is then polynomial in the input. Pseudo-polynomial algorithms are practical exactly when the numbers are small.

The consequence for [[cs/dsa/p-and-np|P versus NP]]: the program does not collapse them. A fast algorithm needs polynomial time in bits. The hardness proofs force exactly the large numbers that defeat it. The standard reduction from VERTEX-COVER to SUBSET-SUM (built in [[cs/dsa/subset-sum|subset sum]]) uses one base-4 digit per edge plus one, so its target is about `4^|E|`: exponential in the graph size, yet only a number of bits proportional to `|E|` to write. Feeding such an instance to the `O(nt)` program takes exponential time in the size of the graph it came from. See [[cs/dsa/polynomial-time-reductions|polynomial-time reductions]].

## Weak and strong NP-hardness

The distinction gives NP-hard problems with numbers two flavors.

- **Weakly NP-hard** (or weakly NP-complete): a pseudo-polynomial algorithm exists. Equivalently, the problem is solvable in polynomial time when the numbers are written in unary and NP-hard when they are written in binary. SUBSET-SUM and knapsack (`O(nW)` for capacity `W`) are in this group.
- **Strongly NP-hard**: the problem stays NP-hard even when the numbers are written in unary. A strongly NP-hard problem has no pseudo-polynomial algorithm unless `P = NP`. [[cs/dsa/traveling-salesman-problem|TSP]] is the standard example, and it remains NP-hard even when the graph is complete and every edge weight is 1 or 2.

The difference says where the hardness lives. In a weakly NP-hard problem it is in the size of the numbers, and small numbers defuse it. In a strongly NP-hard problem the combinatorial structure is hard on its own, and tiny weights change nothing.

## Where it gets subtle

> [!warning] Reading `t` as a size
> The most common mistake is to treat the target `t` like the item count `n`. Whether `t` is "small" depends on the application, but the complexity class depends on the bit length of `t`. Quote the dependence on `t` explicitly, and do not call the result polynomial.

> [!warning] Pseudo-polynomial describes an algorithm
> Trial division is pseudo-polynomial and primality is in P, because a different algorithm is polynomial. For subset sum no algorithm polynomial in the bit length is known, and the dynamic program is the basic method when the target is small.

> [!warning] The same count can be polynomial or exponential
> The program's step count does not change between encodings. What changes is the input length it is compared against: it is exponential against binary input and polynomial against unary input.

To close the loop: input size is bits, a running time that is polynomial in numeric values can be exponential in bits, subset sum's `O(nt)` program is therefore pseudo-polynomial, and its NP-completeness is unaffected.

## Related Notes

- [[cs/dsa/knapsack-problem|Knapsack Problem]]
- [[cs/dsa/dynamic-programming|Dynamic Programming]]
- [[cs/math/logarithms-and-exponentials|Logarithms and Exponentials]]
- [[cs/dsa/subset-sum|Subset Sum]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/p-and-np|P and NP]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/traveling-salesman-problem|Traveling Salesman Problem]]
- [[cs/dsa/approximation-schemes-ptas-and-fptas|Approximation Schemes: PTAS and FPTAS]]
- [[cs/dsa/time-complexity-analysis|Time Complexity Analysis]]

## Sources

- Pseudo-polynomial time, Wikipedia. https://en.wikipedia.org/wiki/Pseudo-polynomial_time . Backs the definition as running time polynomial in the numeric value and the bit length, positional notation making value exponential in length, unary encoding making length and value equal, trial division being sub-linear in value but exponential in length, the AKS test of 2002 running in `O((log n)^6)`, knapsack's `O(nW)` dynamic program being pseudo-polynomial because `W` needs only `log W` bits, and the definitions of weakly and strongly NP-complete including that strong hardness rules out a pseudo-polynomial algorithm unless `P = NP`.
- Subset sum problem, Wikipedia. https://en.wikipedia.org/wiki/Subset_sum_problem . Backs the dynamic program over states "a subset of the first `i` elements sums to `s`", its running time `O(N · (B − A))` being polynomial in values but not in the bit length of the problem, and subset sum being weakly NP-complete because the unary version is in P.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the `O(nt)` subset sum algorithm not being polynomial because running time must be polynomial in the number of bits of input, the reduction from vertex cover producing a target exponentially larger than the input graph, weakly NP-hard defined as solvable in polynomial time in unary but NP-hard in binary, strongly NP-hard as NP-hard even in unary, and TSP as strongly NP-hard even for complete graphs with weights 1 or 2.
- Logarithm, Wikipedia. https://en.wikipedia.org/wiki/Logarithm . Backs the statement that any natural number `N` can be represented in binary with no more than `log2 N + 1` bits, so the memory needed grows logarithmically with `N`.
