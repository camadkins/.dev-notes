---
title: "Weighted Median"
description: "The median when each value counts by weight: the value where the weight below stays under one half and the weight up to it reaches one half."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - Weighted Lower Median
  - Weighted Median Problem
  - Lower Weighted Median
---

## Overview

The ordinary median gives every value one vote and returns the value with half the votes on each side. Often the values are not equally important. Delivery stops differ in how many parcels they receive, readings differ in how reliable they are, and houses differ in how many people live in them. The **weighted median** keeps the idea of a balance point but measures the balance in weight instead of in count.

> [!note] The idea
> Take distinct values `x_1 < x_2 < ... < x_n`, each with a positive weight `w_i`, where the weights add up to 1. The **weighted median** is the value `x_k` where the weight strictly below it is less than `1/2` and the weight up to and including it is at least `1/2`. With every weight equal to `1/n` it is the ordinary lower median. It can be found in `O(n)` time by repeatedly taking the median of what is left and keeping the side that must hold it.

## The definition and why one value qualifies

Let `C_k = w_1 + ... + w_k` be the weight up to and including `x_k`, with `C_0 = 0`. The weighted median is the `x_k` with

- `C_{k-1} < 1/2` (the weight strictly below `x_k` is under one half), and
- `C_k ≥ 1/2` (the weight up to and including `x_k` reaches one half).

Exactly one `k` satisfies both. Each weight is positive, so `C_k` strictly increases from `0` to `1`. It crosses `1/2` once, and the value where it first reaches `1/2` or more is the answer.

Because the weights sum to 1, the second condition is the same as saying the weight strictly above `x_k` is at most `1/2`. The weighted median is the value that neither side can outweigh: the weight below is under half, and the weight above is no more than half.

The same weights produce an ambiguity if the cumulative weight lands exactly on `1/2`. A common general definition only asks for at most `1/2` on each side, and then two neighboring values can both qualify. For `{1, 2, 3, 4}` with equal weights, the lower choice is 2 and the upper is 3. The definition above always takes the lower one, which is the convention used in [[cs/dsa/order-statistics|Order Statistics]] for an even number of values.

> [!example] A six-value case by sorting
> Values with weights: `7` (0.10), `3` (0.25), `12` (0.20), `5` (0.05), `9` (0.10), `1` (0.30). The weights add to 1. Sorted by value:
>
> | Value | Weight | Weight up to and including |
> | --- | --- | --- |
> | 1 | 0.30 | 0.30 |
> | 3 | 0.25 | 0.55 |
> | 5 | 0.05 | 0.60 |
> | 7 | 0.10 | 0.70 |
> | 9 | 0.10 | 0.80 |
> | 12 | 0.20 | 1.00 |
>
> The first row where the last column reaches `0.5` is the value 3. The weight strictly below it is 0.30, which is under `1/2`, and the weight up to it is 0.55, which is at least `1/2`. The ordinary lower median of these six values is the third smallest, which is 5. Value 1 alone holds 30 percent of the weight, so the weighted median sits further left than the plain median.

## The plain median is the equal-weight case

Give each of `n` values the weight `1/n`. Then `C_k = k/n`, and the two conditions become `(k-1)/n < 1/2` and `k/n ≥ 1/2`. The first says `k < n/2 + 1` and the second says `k ≥ n/2`, so `k = ⌈n/2⌉`. That is the middle value for odd `n` and the lower median for even `n`, which is the rank `⌊(n + 1) / 2⌋` from [[cs/dsa/order-statistics|Order Statistics]].

So the weighted median is a strict generalization. A routine for it also answers every plain median question.

## Finding it by sorting, then without sorting

Sorting the values, carrying their weights along, and adding weights from the small end until the running total reaches `1/2` takes `O(n log n)` time. [[cs/dsa/sorting|Sorting]] does more work than the question needs, because only one position matters.

A selection routine avoids ordering the values, just as it does for the plain median. The method keeps a running total `L` for the weight of every value already thrown away on the low side, and starts with `L = 0` and all `n` values in play.

1. Find the lower median `m` of the values still in play, using a selection routine.
2. Split the values into those below `m`, `m` itself, and those above `m`.
3. Let `below` be `L` plus the weight of the values below `m`.
4. If `below ≥ 1/2`, the answer is below `m`. Keep only the values below `m`.
5. Otherwise, if `below` plus the weight of `m` is at least `1/2`, the answer is `m`. Stop.
6. Otherwise, the answer is above `m`. Set `L` to `below` plus the weight of `m`, and keep only the values above `m`.

Each round removes at least half of the values in play, since `m` is their median. The work per round is selection plus one pass to add weights, which is linear in the values still in play. The sizes form `n + n/2 + n/4 + ...`, which adds to at most `2n`. With [[cs/dsa/median-of-medians|median of medians]] as the selection routine the whole method is `O(n)` in the worst case. With [[cs/dsa/quickselect|quickselect]] it is `O(n)` in expectation.

> [!example] The same six values without sorting
> Round 1: all six values are in play and the lower median (rank 3) is `m = 5`. The weight below 5 is that of 1 and 3, which is `0.30 + 0.25 = 0.55`. That is at least `1/2`, so the answer is below 5. Keep `{1, 3}` and leave `L = 0`.
>
> Round 2: the lower median of `{1, 3}` is `m = 1`. The weight below it is `0`, and adding the weight of 1 gives `0.30`, under `1/2`. The answer is above 1. Set `L = 0.30` and keep `{3}`.
>
> Round 3: only 3 remains, so `m = 3`. The weight below it is `L = 0.30`, and adding its own weight gives `0.55`, which is at least `1/2`. The answer is 3, matching the sorted table.

## A real use: where to put the post office on a line

In the one-dimensional **post-office location problem**, points `p_1, ..., p_n` lie on a line, point `p_i` has weight `w_i` (for example, the number of customers), and the office goes at the position `p` that minimizes the total weighted distance `c(p) = Σ w_i |p - p_i|`. The weighted median of the points is a best choice.

The reason is the slope of `c(p)`. Between two neighboring points, `c` is a straight line. Moving `p` to the right shortens the distance to every point on its right and lengthens the distance to every point on its left, so the slope is the weight on the left minus the weight on the right. While the weight on the left is under `1/2` the slope is negative and moving right helps. Once the weight on the left passes `1/2` the slope turns positive. The turn happens at the weighted median.

> [!example] Costs for the six points
> Take the points above as positions on a line, each with the weight shown. Then `c(1) = 4.30`, `c(3) = 3.50`, `c(5) = 3.70`, `c(7) = 4.10`, `c(9) = 4.90` and `c(12) = 6.70`. The cheapest of these is at 3, the weighted median. Putting the office at the plain median, 5, costs 3.70, which is 0.20 more. Between two points the cost is a straight line, so the value at any position in between, such as `c(4) = 3.60`, lies on the line joining `c(3)` and `c(5)`.

If the weights are probabilities, `c(p)` is the [[cs/statistics/expected-value|expected]] distance to a randomly drawn point, so the weighted median also minimizes expected absolute distance.

The two-dimensional version with Manhattan distance `|x_1 - x_2| + |y_1 - y_2|` splits into two independent one-dimensional problems. Take the weighted median of the `x` coordinates and the weighted median of the `y` coordinates separately.

## Pitfalls

> [!warning] Exactly half is the boundary case
> When a running total lands exactly on `1/2`, the strict test for the weight below and the "at least" test for the weight up to the value decide which of two neighbors is returned. Keep both tests as written. Decimal weights add a second risk: `0.7 + 0.1 + 0.1 + 0.1` evaluates to `0.9999999999999999` in double precision, so a comparison against an exact threshold can fail. Integer weights or exact fractions keep the comparison safe.

> [!warning] The weights have to sum to 1
> The tests compare against `1/2` because the total is 1. If the weights are raw counts instead, compare twice the weight against the total weight, or divide by the total first.

> [!warning] A selection routine finds a rank, not a weight
> Selection returns the value at a given count position, and the weighted median is defined by weight. The method above needs a pass over the values after each selection to add up the weight on each side. Selecting the value at rank `n / 2` once and stopping would give the plain median.

## Related Notes

- [[cs/dsa/order-statistics|Order Statistics]]
- [[cs/dsa/quickselect|Quickselect]]
- [[cs/dsa/median-of-medians|Median of Medians]]
- [[cs/dsa/sorting|Sorting]]
- [[cs/dsa/divide-and-conquer|Divide and Conquer]]
- [[cs/statistics/expected-value|Expected Value]]
- [[cs/dsa/median-of-two-sorted-arrays|Median of Two Sorted Arrays]]

## Sources

- Weighted median and post-office location solutions, Introduction to Algorithms problem set solutions, MIT OpenCourseWare 6.046J. https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/918110223b953b1865bd166dac2ddf77_ps2sol.pdf . Backs the definition of the weighted lower median for positive weights summing to 1 (weight strictly below under `1/2`, weight above at most `1/2`), the equal-weight case reducing to the plain median, the `O(n log n)` method of sorting and accumulating weights, the `Θ(n)` method of taking the median and recursing on the side that holds the weighted median, the one-dimensional post-office problem and the proof that the weighted median minimizes `Σ w_i |p - p_i|` through the slope of the cost, and the Manhattan-distance case splitting into one problem per coordinate.
- Weighted median, Wikipedia. https://en.wikipedia.org/wiki/Weighted_median . Backs the looser definition with at most `1/2` on each side, the lower and upper weighted medians when the cumulative weight is exactly `1/2` and the lower being the generally accepted choice, the `{1, 2, 3, 4}` equal-weight example with lower median 2 and upper median 3, and the existence of a selection-based method that avoids sorting.
- Selection algorithm, Wikipedia. https://en.wikipedia.org/wiki/Selection_algorithm . Backs median of medians as the first linear-time deterministic selection algorithm and the geometric series of recursive costs summing to `O(n)`.
