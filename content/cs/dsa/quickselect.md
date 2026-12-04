---
title: Quickselect
description: "Partition like quick sort but recurse into only the side that holds the target rank: expected linear time, quadratic in the worst case."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - Hoare's Selection Algorithm
  - Randomized Select
  - Find Algorithm
---

## Overview

Quick sort partitions around a pivot and then sorts both sides. To find only the k-th smallest value, one side is enough. After a partition, the pivot's final position says how many values are smaller, and that count shows which side holds rank `k`. The other side never needs another look.

> [!note] The idea
> **Quickselect** finds the k-th smallest value by partitioning around a pivot and recursing into **one** side only. With a random pivot the expected time is `O(n)`, because each round shrinks the segment by a constant fraction on average and the work forms a geometric series. A consistently bad pivot gives `O(n²)` in the worst case.

The notation is the one from [[cs/dsa/order-statistics|Order Statistics]]: `n` distinct values, 1-based rank `k`, 0-based inclusive segments `A[l..r]`, and `q` for the rank of the pivot inside its segment.

## How it works

The partition procedure is the Lomuto scheme described in [[cs/dsa/quick-sort|Quick Sort]], used here unchanged. It moves the pivot to its final sorted position `m`, with smaller values to its left and larger values to its right, and returns `m`.

Within `A[l..r]`, the pivot has rank `q = m - l + 1`. Three cases follow:

1. `k = q`: the pivot is the answer.
2. `k < q`: the answer is in `A[l..m-1]`, and the rank stays `k`.
3. `k > q`: the answer is in `A[m+1..r]`, and the rank becomes `k - q`, because `q` values (the pivot and everything left of it) have been discarded.

The rank change in case 3 is the part most often forgotten. The right side starts at its own rank 1.

```pseudo
function QUICKSELECT(A, l, r, k):      // k is the rank within A[l..r]
    while true:
        if l == r: return A[l]
        t = random(l, r)
        swap(A[t], A[r])               // random pivot to the end
        m = PARTITION_LOMUTO(A, l, r)  // as in Quick Sort
        q = m - l + 1
        if k == q: return A[m]
        else if k < q: r = m - 1
        else: l = m + 1; k = k - q
```

The loop form is the usual one because only one recursive call would remain, and it would be the last thing the function does.

> [!example] Finding rank 3
> Take `A = [9, 3, 7, 1, 8, 2, 5]` with `n = 7` and `k = 3`. To make the trace repeatable, the pivot is always the last element instead of a random one.
>
> | Round | Segment | Pivot | After partition | `m` | `q` | Decision |
> | --- | --- | --- | --- | --- | --- | --- |
> | 1 | `A[0..6]` | 5 | `[3, 1, 2, 5, 8, 7, 9]` | 3 | 4 | `k = 3 < 4`, go left, `k` stays 3 |
> | 2 | `A[0..2]` | 2 | `[1, 2, 3, 5, 8, 7, 9]` | 1 | 2 | `k = 3 > 2`, go right, `k = 3 - 2 = 1` |
> | 3 | `A[2..2]` | | | | | One value left, return 3 |
>
> The answer is 3, and it matches the sorted array `[1, 2, 3, 5, 7, 8, 9]`. Partitioning touched 6 values in round 1 and 2 in round 2, which is 8 comparisons in total. Asking for `k = 4` on the same array stops in round 1, since the pivot 5 already has `q = 4`.

The first partition in that trace is the one worked in the [[cs/dsa/quick-sort|Quick Sort]] example, so only the two later rounds are new.

## Why expected time is linear

A partition of a segment of size `s` costs about `s` comparisons. Let `T(n)` be the expected cost on `n` values for the worst choice of `k`.

A random pivot lands in the middle half of the ranks, between `n/4` and `3n/4`, with probability about `1/2`. In that case the surviving segment has at most `3n/4` values. Otherwise the segment is at most `n` values, which is no progress at all. So:

```
T(n) ≤ n + (1/2) T(n) + (1/2) T(3n/4)
T(n) ≤ 2n + T(3n/4)
     ≤ 2n (1 + 3/4 + (3/4)² + ...) = 8n
```

The expected number of partitions until a good pivot is 2, and each good one cuts the size to at most three quarters, so the total is a geometric series dominated by its first term. That is the "geometric series" behind the linear bound. The constant 8 comes from a simple bound and is loose. The [[cs/statistics/expected-value|expected value]] is taken over the random pivots, so it holds for every input order.

This is the central contrast with [[cs/dsa/quick-sort|Quick Sort]]. Quick sort recurses on both sides, so the work per level stays near `n` and there are about `log n` levels. Quickselect recurses on one side, so the work per level drops geometrically and the total is a constant multiple of `n`, not `n log n`.

## The worst case is still quadratic

If every pivot is the minimum or maximum of its segment, each round discards only one value, and the cost is `(n - 1) + (n - 2) + ... + 1 = n(n - 1) / 2`.

A fixed last-element pivot makes this easy to trigger: sorted input with `k = 1` makes every pivot the maximum of its segment. For `n = 10` that costs 45 comparisons, and for `n = 1000` it costs 499,500. A random pivot makes the bad case unlikely for every input, since no input is bad in expectation.

> [!warning] Cheap pivot rules can still be attacked
> Taking the median of three values helps on partly sorted data, but contrived sequences still force worst-case behavior. A random pivot is the standard fix. When a hard time bound is required, the pivot has to be chosen with a guarantee, which is what [[cs/dsa/median-of-medians|Median of Medians]] provides. Library implementations often combine the two: run quickselect, and fall back to median of medians if the progress is too slow. That hybrid is called **introselect**.

## Pitfalls

> [!warning] The partition must place the pivot
> Quickselect needs the pivot's final position, and the Lomuto scheme provides it. The Hoare scheme in [[cs/dsa/quick-sort|Quick Sort]] returns a boundary and the pivot may end up anywhere inside it, so the three-case test above does not apply to it without changes.

> [!warning] The input array is rearranged
> Partitioning swaps values in place. After the call, `A` is partly reordered, with the answer in place relative to its neighbors but the rest of the array unsorted. Copy first if the original order matters.

> [!warning] Repeated values need a different partition
> A partition that sends all equal values to one side makes every round discard little when many values match. The three-way partition from [[cs/dsa/quick-sort|Quick Sort]] fixes this. If the pivot's equal block covers rank `k`, return the pivot value at once.

> [!tip] Summary
> Quickselect is quick sort with one recursive branch. Partition around a random pivot, compare `k` with the pivot's rank `q`, and continue on the matching side with the rank adjusted when going right. Expected time is `O(n)`, the worst case is `O(n²)`, and a guaranteed pivot choice removes the worst case.

## Related Notes

- [[cs/dsa/order-statistics|Order Statistics]]
- [[cs/dsa/quick-sort|Quick Sort]]
- [[cs/dsa/median-of-medians|Median of Medians]]
- [[cs/dsa/divide-and-conquer|Divide and Conquer]]
- [[cs/statistics/expected-value|Expected Value]]
- [[cs/dsa/weighted-median|Weighted Median]]
- [[cs/dsa/heaps|Heaps]]

## Sources

- Quickselect, Wikipedia. https://en.wikipedia.org/wiki/Quickselect . Backs the description of recursing into one side instead of both, the use of a partition that places the pivot in its final position and the comparison of the target index with the pivot index, the restriction to the Lomuto scheme and not Hoare's, the linear average time from a search set that shrinks exponentially, the quadratic worst case on sorted data with a bad pivot choice, the random pivot as the easiest fix, median of three not removing contrived worst cases, introselect as quickselect with a median-of-medians fallback, and the attribution to Tony Hoare.
- Selection algorithm, Wikipedia. https://en.wikipedia.org/wiki/Selection_algorithm . Backs the expected `O(n)` time for a uniformly random pivot and that a badly chosen pivot can give `O(n²)`.
