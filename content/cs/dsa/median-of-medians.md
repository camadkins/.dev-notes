---
title: Median of Medians
description: "A pivot rule that guarantees every partition discards at least 3n/10 values, which makes selection linear even in the worst case."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - BFPRT
  - Median of Medians Algorithm
  - Deterministic Selection
  - Worst-Case Linear Selection
---

## Overview

[[cs/dsa/quickselect|Quickselect]] is fast on average because a random pivot usually lands somewhere in the middle. The guarantee is probabilistic, so an unlucky run, or an adversarial input against a fixed pivot rule, can degrade to quadratic time. The fix is to choose the pivot with a rule that is never bad, one that always leaves a constant fraction of the values on each side.

The obvious perfect pivot, the true median, is itself the selection problem being solved. The workaround is a pivot that is only approximately central, found cheaply by recursion on a much smaller list.

> [!note] The idea
> Split the values into groups of five, take the median of each group, and use the median of those medians as the pivot. This pivot is guaranteed to have at least `3n/10` values at or below it and at least `3n/10` at or above it, so each round discards at least `3n/10` values and recurses on at most `7n/10`. The recurrence `T(n) ≤ T(n/5) + T(7n/10) + cn` solves to `O(n)`, because `1/5 + 7/10 = 9/10` is below 1.

The notation is the one from [[cs/dsa/order-statistics|Order Statistics]]: `n` distinct values, 1-based rank `k`, 0-based inclusive segments `A[l..r]`, and `q` for the rank of the pivot in its segment.

## The algorithm

Median of medians replaces the pivot choice in quickselect and leaves everything else alone.

1. If the segment has at most five values, sort it and return the value of rank `k`.
2. Split the segment into groups of five (the last group may be smaller). Sort each group and take its median.
3. Find the median of the `⌈n/5⌉` group medians by calling the same selection routine recursively. This value is the pivot `p`.
4. Partition around `p` with the Lomuto partition from [[cs/dsa/quick-sort|Quick Sort]], which returns the pivot's position `m` and so its rank `q = m - l + 1`.
5. Compare `k` with `q` exactly as in [[cs/dsa/quickselect|Quickselect]]: return the pivot if `k = q`, recurse on the left if `k < q`, and recurse on the right with rank `k - q` if `k > q`.

```pseudo
function MOM_SELECT(A, l, r, k):
    if r - l + 1 <= 5:
        sort A[l..r]; return A[l + k - 1]
    medians = []
    for each group G of up to 5 values in A[l..r]:
        sort G; append the median of G to medians
    g = |medians|
    p = MOM_SELECT(medians, 0, g - 1, floor((g + 1) / 2))   // recursive call 1
    move p to A[r]
    m = PARTITION_LOMUTO(A, l, r)
    q = m - l + 1
    if k == q: return A[m]
    else if k < q: return MOM_SELECT(A, l, m - 1, k)         // recursive call 2
    else: return MOM_SELECT(A, m + 1, r, k - q)
```

Two recursive calls appear in a single round: one on the list of medians to choose the pivot, and one on a side of the partition to finish the job. The analysis below needs both.

> [!example] Fifteen values, rank 10
> Take `n = 15` and `k = 10`, with the array in three groups of five:
>
> `A = [15, 2, 14, 1, 3,  12, 6, 4, 13, 5,  10, 7, 11, 9, 8]`
>
> | Group | Sorted | Median |
> | --- | --- | --- |
> | 1 | 1, 2, 3, 14, 15 | 3 |
> | 2 | 4, 5, 6, 12, 13 | 6 |
> | 3 | 7, 8, 9, 10, 11 | 9 |
>
> The medians are `[3, 6, 9]`, and their median (rank `⌊(3 + 1) / 2⌋ = 2`) is the pivot `p = 6`. Partitioning around 6 puts 5 values below it (`1, 2, 3, 4, 5`) and 9 above (`7` to `15`), so `q = 6`.
>
> Since `k = 10 > 6`, the answer is in the right part, now searched with rank `k - q = 4`. That part is `[8, 15, 13, 14, 10, 7, 11, 9, 12]`, 9 values in the order the partition left them, so the algorithm runs again on it. A short group takes its lower median, so the four-value group below gives its 2nd smallest.
>
> | Round | Segment | Groups, sorted | Medians | Pivot | `q` | `k` | Next |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | 2 | `[8, 15, 13, 14, 10, 7, 11, 9, 12]` | `8, 10, 13, 14, 15` and `7, 9, 11, 12` | 13, 9 | 9 | 3 | 4 | `k > q`, right side with `k = 1` |
> | 3 | `[14, 10, 15, 11, 12, 13]` | `10, 11, 12, 14, 15` and `13` | 12, 13 | 12 | 3 | 1 | `k < q`, left side `[10, 11]` |
> | 4 | `[10, 11]` | | | | | 1 | Two values, at most five, so sort and return rank 1 |
>
> The answer is 10, which matches the rank-10 value of `1` to `15`. Round 1 left 9 values from 15, round 2 left 6, round 3 left 2, and every round kept at most `7/10` of its input.
>
> The guarantee holds here: 6 values are at or below the pivot (`1` to `6`) and 10 are at or above it (`6` to `15`), both at least `3 * 15 / 10 = 4.5`. The surviving side has 9 values, at most `7 * 15 / 10 = 10.5`.

## Why the pivot is good

Write `n = 5g`, so there are `g` groups. The pivot is the lower median of the `g` group medians, so at least half of the group medians, at least `g/2` of them, are at or below it. (If `g` is odd, the lower median has rank `(g + 1) / 2`, so slightly more than half are at or below it.)

Each group whose median is at or below the pivot contains three values at or below the pivot: its median and the two smaller values in that group. That gives at least

```
3 * (g / 2) = 3n / 10
```

values at or below the pivot. The mirror argument, using groups whose median is at or above the pivot, gives at least `3n/10` values at or above it.

After partitioning, the side that does not contain rank `k` is discarded, along with the pivot. The side that remains has at most `n - 3n/10 = 7n/10` values. The exact count is a little smaller than `3n/10` when `n` is not a multiple of 5 or the ceilings bite, but for large `n` the fraction is a guaranteed 30 percent.

In the example above, the guarantee is `4.5` on each side, and the real counts were `6` and `10`.

## The recurrence

Count the cost of one round for `n` values:

- Grouping, sorting groups of five and collecting the medians: `O(n)`. Each group costs a constant.
- Choosing the pivot recursively: `T(n/5)`, on the `n/5` medians.
- Partitioning: `O(n)`.
- Recursing on one side: at most `T(7n/10)`.

Together:

```
T(n) ≤ T(n/5) + T(7n/10) + cn
```

for some constant `c`, with `T(n)` constant for `n ≤ 5`. The two recursive terms have different sizes, so the recursion tree is unbalanced and the usual master theorem formula does not apply directly. The claim `T(n) = O(n)` is proved with [[cs/math/mathematical-induction|induction]] instead.

**Claim.** `T(n) ≤ c' n` for every `n`, where `c'` is at least `10c` and large enough to also cover the small base cases.

**Step.** Assume `T(m) ≤ c' m` for every `m < n`. Then

```
T(n) ≤ c' (n/5) + c' (7n/10) + cn
     = c' (9n/10) + cn
     ≤ c' n          whenever  c' ≥ 10c
```

because `c' (9n/10) + cn ≤ c' n` rearranges to `cn ≤ c' (n/10)`, which is `c' ≥ 10c`.

The intuition without the algebra: the two subproblems together have `1/5 + 7/10 = 9/10` of the original size, strictly less than 1. Each level of recursion therefore has less total work than the level above, by a constant factor, and the levels sum to a geometric series dominated by the top level `cn`. That is the same geometric shrinking that makes [[cs/dsa/quickselect|Quickselect]] linear on average, now guaranteed for every input. Compare [[cs/dsa/divide-and-conquer|divide and conquer]] in sorting, where both halves are processed and the total per level stays at `n`.

## Why groups of five

The group size controls how the two fractions add up. With groups of three, the pivot guarantee weakens to roughly one third on each side, so the recursion on the medians takes `n/3` values and the other call takes up to `2n/3`. The fractions add to `1/3 + 2/3 = 1`, so no level gets cheaper than the one above it, and the bound is only `O(n log n)`. With five, the sum is `9/10 < 1` and the bound is linear. Five is the smallest odd group size that works, and the size is odd so that each group has a single middle value to serve as its median. Larger groups, such as seven or nine, also work, but sorting each group costs more, and counting comparisons in the worst case the constant is smallest for groups of five.

## Pitfalls

> [!warning] Linear does not mean fast in practice
> The constant is large: every round sorts groups, makes a recursive call, and then partitions. A random pivot in [[cs/dsa/quickselect|Quickselect]] is usually faster in practice, and a hybrid that falls back to median of medians only when progress is slow keeps the speed and the guarantee. That hybrid is called introselect.

> [!warning] The split is bounded, not even
> Median of medians guarantees a split no worse than about 30/70. It does not produce an even split, and the proof depends only on that bound.

> [!warning] Two different selections run at once
> The recursive call on the medians selects the pivot, with its own `k = ⌊(g + 1) / 2⌋`. The recursive call after partitioning selects the answer, with the original `k` adjusted for any discarded left side. Mixing up the two ranks is the usual bug.

> [!tip] Summary
> Groups of five, then the median of their medians, give a pivot with at least `3n/10` values on each side. Each round recurses on at most `7n/10` values plus `n/5` for choosing the pivot, and since `9/10 < 1` the recurrence solves to `O(n)` in the worst case. Quickselect is faster on average, and median of medians is the safety net.

## Related Notes

- [[cs/dsa/order-statistics|Order Statistics]]
- [[cs/dsa/quickselect|Quickselect]]
- [[cs/dsa/quick-sort|Quick Sort]]
- [[cs/dsa/divide-and-conquer|Divide and Conquer]]
- [[cs/dsa/recurrence-relations|Recurrence Relations]]
- [[cs/math/mathematical-induction|Mathematical Induction]]
- [[cs/dsa/weighted-median|Weighted Median]]

## Sources

- Median of medians, Wikipedia. https://en.wikipedia.org/wiki/Median_of_medians . Backs the grouping into at most five values, taking each group's median and then the median of those medians as the pivot, the argument that the pivot splits the values between 30/70 and 70/30, the recurrence `T(n) ≤ T(n/5) + T(7n/10) + cn`, the inductive proof of linearity with `c' ≥ 10c`, that groups of three leave too many values to give a linear bound, that five is the smallest odd group size that works, that larger groups also work with a larger constant and that the worst-case comparison count constant is smallest for groups of five, the introselect fallback, and the authors Blum, Floyd, Pratt, Rivest and Tarjan (1973), called BFPRT.
- Selection algorithm, Wikipedia. https://en.wikipedia.org/wiki/Selection_algorithm . Backs median of medians as the first linear-time deterministic selection algorithm and its geometric-series bound of `O(n)`.
