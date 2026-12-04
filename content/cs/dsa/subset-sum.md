---
title: "Subset Sum"
description: "SUBSET-SUM is NP-complete, yet a dynamic programming table solves it in time proportional to the target, so it is easy exactly when the target is small."
draft: false
comments: true
tags:
  - cs
  - dsa
  - np-completeness
  - dynamic-programming
date: 2026-12-03
updated:
aliases:
  - SUBSET-SUM
  - Subset Sum Problem
---

## Overview

Given the numbers `3, 34, 4, 12, 5, 2`, can some of them add up to exactly `9`? Yes: `4 + 5`. Given a few hundred numbers with thirty digits each and a thirty-digit target, no method is known that answers quickly in every case. The question is identical in both situations. What changed is how large the numbers are, and that is the lesson of the note.

> [!note] The idea
> **SUBSET-SUM** takes positive integers `S = {x_1, x_2, ..., x_n}` and a target `t`, and asks whether some [[cs/math/set-theory-basics|subset]] of `S` sums to exactly `t`. It is NP-complete. But a table of `n + 1` rows and `t + 1` columns decides it in `O(n t)` time, so when `t` is small the problem is easy. The running time depends on the *value* of `t`, not on the number of digits needed to write it, which is why this does not contradict NP-completeness.

## Checking is easy, searching is not

A yes answer has an obvious certificate: the subset itself. Add its elements and compare with `t`. That puts SUBSET-SUM in NP, the same way a proposed cycle puts [[cs/dsa/hamiltonian-cycle|HAM-CYCLE]] in NP.

Finding the subset directly means choosing, for each of `n` numbers, whether to include it, which is `2^n` possibilities. [[cs/dsa/backtracking-algorithms|Backtracking]] with include or exclude choices and pruning when the running sum passes `t` cuts that down but keeps an exponential worst case. A cleverer exact method, meet in the middle by Horowitz and Sahni (1974), splits the numbers into two halves of `n / 2` each and combines the halves' sums, taking `O(2^(n/2))` time and space. That is a big improvement and is still exponential. The [[cs/dsa/polynomial-time-reductions|reduction]] argument in a later section is why no polynomial method is expected.

## The dynamic programming table

The brute-force search repeats work: many different subsets reach the same partial sum. The [[cs/dsa/dynamic-programming|dynamic programming]] fix is to remember, for each prefix of the numbers, which sums can be made.

Define `reach[i][s]` to be true when some subset of the first `i` numbers `x_1, ..., x_i` sums to exactly `s`.

- `reach[0][0] = true`, and `reach[0][s] = false` for `s > 0`. With no numbers, only the empty subset exists, and it sums to 0.
- For `i ≥ 1`, `reach[i][s]` is true when either of two things holds. Leave `x_i` out: `reach[i-1][s]` is true. Or put `x_i` in: `s ≥ x_i` and `reach[i-1][s - x_i]` is true.

The answer is `reach[n][t]`. All numbers are positive, so a partial sum above `t` can never come back down, and columns only run from 0 to `t`. The table has `(n + 1)(t + 1)` cells and each takes constant work, so the time is `O(n t)`. Keeping only the previous row would reduce the space to `O(t)`.

> [!example] The table for `S = {3, 34, 4, 12, 5, 2}` and `t = 9`
> Each row adds one number. A `T` in column `s` means a sum of `s` is reachable using the numbers up to that row.
>
> | after adding | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
> | ------------ | - | - | - | - | - | - | - | - | - | - |
> | (none)       | T | . | . | . | . | . | . | . | . | . |
> | 3            | T | . | . | T | . | . | . | . | . | . |
> | 34           | T | . | . | T | . | . | . | . | . | . |
> | 4            | T | . | . | T | T | . | . | T | . | . |
> | 12           | T | . | . | T | T | . | . | T | . | . |
> | 5            | T | . | . | T | T | T | . | T | T | T |
> | 2            | T | . | T | T | T | T | T | T | T | T |
>
> Row `3`: sum 3 appears, from the empty subset plus 3. Rows `34` and `12` change nothing, because both are larger than 9. Row `4` keeps `{0, 3}` and adds `4` and `3 + 4 = 7`. Row `5` adds each earlier sum plus 5: `0 + 5`, `3 + 5 = 8`, `4 + 5 = 9`, and also keeps `7`. Row `2` adds 2 to everything, filling in 2 and 6.
>
> The bottom-right cell is `T`, so the answer is yes. **Recovering a subset:** walk from the last row up. At row `i` and sum `s`, if `reach[i-1][s]` is already true, `x_i` is not needed; otherwise take `x_i` and subtract it from `s`. Starting at `(2, 9)`: the row above (`5`) already has 9, so skip 2. At `5`: the row above (`12`) has no 9, so take 5, leaving 4. At `12`: the row above has 4, skip. At `4`: the row above (`34`) has no 4, so take 4, leaving 0. The subset is `{5, 4}`. Exactly two of the `2^6 = 64` subsets sum to 9, `{4, 5}` and `{2, 3, 4}`, and the traceback finds one of them.

## Why this is not a polynomial-time algorithm

The table size is `n` times `t`. If `t` is a number in the thousands, that is a small table. If `t` has 30 digits, the table is far too big to build. The running time is polynomial in the *value* of `t` and exponential in the *length* of `t` when written out, because adding one bit to `t` can double its value.

An algorithm is polynomial-time only when its running time is polynomial in the number of bits of the input. The `O(n t)` table is called **pseudo-polynomial**. The [[cs/dsa/pseudo-polynomial-time|pseudo-polynomial time]] note owns the bits-versus-value explanation in detail. The summary needed here: if every number were written in unary, as a row of `1`s, the table would be polynomial in the input size. SUBSET-SUM is therefore easy for small numbers and, when the numbers can have many digits, NP-hard. Problems with this profile are called weakly NP-hard.

The same table, with a value attached to each item and a maximum instead of a yes-no, is the dynamic program in the [[cs/dsa/knapsack-problem|knapsack problem]] note, which carries the same `O(nW)` pseudo-polynomial form.

## Why it is NP-hard

SUBSET-SUM can be proved NP-hard by reduction from [[cs/dsa/vertex-cover|VERTEX-COVER]]. Given a graph with `m` edges and an integer `k`, build numbers from base-4 digits with one digit position per edge and one extra top digit. Number the edges `0` to `m - 1`.

- For each **edge** `i`, include the number `b_i = 4^i`.
- For each **vertex** `v`, include `a_v = 4^m + (sum of 4^i over the edges i touching v)`.
- Set the target `t = k * 4^m + (sum of 2 * 4^i for every edge i)`.

Reading `t` in base 4, the top digit is `k` and every other digit is 2. Each edge's digit column gets at most three 1s (from its two endpoints and its own `b_i`), so no carries occur and each column can be reasoned about separately. For a column to reach 2, at least one endpoint of the edge must be chosen, which makes the chosen vertices a cover, and the top digit being `k` limits the chosen vertices to `k`. The `b_i` numbers pad out edges that only one endpoint covers.

> [!example] A graph with five edges
> Vertices `u, v, w, x` and edges `uv, uw, vw, vx, wx`, with `k = 2`. Number the edges `uv = 4, uw = 3, vw = 2, vx = 1, wx = 0`. The numbers are:
>
> | number | base 4 | value |
> | ------ | ------ | ----- |
> | `a_u`  | 111000 | 1344  |
> | `a_v`  | 110110 | 1300  |
> | `a_w`  | 101101 | 1105  |
> | `a_x`  | 100011 | 1029  |
> | `b_uv` | 010000 | 256   |
> | `b_uw` | 001000 | 64    |
> | `b_vw` | 000100 | 16    |
> | `b_vx` | 000010 | 4     |
> | `b_wx` | 000001 | 1     |
>
> The target is `t = 222222` in base 4, which is `2730`. The cover `{v, w}` corresponds to `a_v + a_w` plus the `b` numbers of the edges with exactly one endpoint in the cover: `uv, uw, vx, wx` (edge `vw` has both endpoints in the cover, so it needs no `b`). The sum is `1300 + 1105 + 256 + 64 + 4 + 1 = 2730`. Of the `2^9 = 512` subsets of the nine numbers, exactly this one sums to 2730, matching the graph's only vertex cover of size 2.

The construction takes polynomial time, so it is a valid reduction. Notice what it produces: a target with `m + 1` base-4 digits, so `t` is around `4^m`, exponentially large in the size of the graph. That is exactly why the `O(n t)` table does not help here, and why NP-hardness and the fast table coexist.

## Pitfalls

> [!warning] "Small target" means small in value
> The table is cheap when `t` is small as a number, for example at most a polynomial in `n`. A target that fits in a machine word can still be as large as billions, which is a table of billions of columns. Count columns, not digits.

> [!warning] The table only works because the numbers are positive integers
> A column per possible sum needs the sums to be whole numbers in a bounded range. With negative numbers the range of reachable sums widens from `0..t` to cover everything between the sum of the negatives and the sum of the positives.

> [!warning] SUBSET-SUM is a yes-no question
> The table decides whether `t` is reachable. Recovering which numbers to pick is the extra traceback step, and counting how many subsets work needs a different recurrence that adds instead of ORs.

The big picture in one line: SUBSET-SUM is NP-complete, but a table with a column for every sum up to `t` solves it in `O(n t)` time, which is fast when `t` is small and exponential in the digits of `t` when it is large.

## Related Notes

- [[cs/dsa/dynamic-programming|Dynamic Programming]] - the table-filling technique used here
- [[cs/dsa/knapsack-problem|Knapsack Problem]] - the same table with values attached
- [[cs/math/set-theory-basics|Set Theory Basics]] - subsets and the empty set behind the recurrence
- [[cs/dsa/pseudo-polynomial-time|Pseudo-Polynomial Time]] - the bits-versus-value explanation in full
- [[cs/dsa/backtracking-algorithms|Backtracking Algorithms]] - the include-or-exclude search with pruning
- [[cs/dsa/vertex-cover|Vertex Cover]] - the problem the hardness proof starts from
- [[cs/dsa/np-completeness|NP-Completeness]] - what NP-complete and weakly NP-hard mean
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]] - the technique behind the hardness proof
- [[cs/dsa/p-and-np|P and NP]] - verification versus solving

## Sources

- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the reduction from vertex cover to subset sum (edge numbers `4^i`, vertex numbers with a top digit, target with top digit `k` and all other base-4 digits 2, no carries), the worked five-edge example with its numbers and target 2730, the `O(nT)` dynamic program and why it is not polynomial in the input size, the definitions of pseudo-polynomial time and weakly NP-hard, and the unary-encoding characterization.
- Subset sum problem, Wikipedia. https://en.wikipedia.org/wiki/Subset_sum_problem . Backs the problem definition, NP-completeness, the dynamic programming states and transitions (include or skip each number), that the running time is not polynomial because the range of sums is not polynomial in the input size, that the problem encoded in unary is in P, and the Horowitz and Sahni 1974 meet-in-the-middle algorithm with `O(2^(n/2))` time and space.
