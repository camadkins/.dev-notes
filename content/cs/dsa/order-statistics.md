---
title: Order Statistics
description: "The k-th smallest value of a collection, and why finding the minimum, the maximum and the median are all the same selection problem."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - Order Statistic
  - Selection Problem
  - k-th Smallest Element
  - Selection
---

## Overview

Asking for the smallest value, the largest value, or the middle value sounds like three different jobs. Each one is the same question with a different number plugged in: what is the value that would land at position `k` if the collection were sorted? Sorting answers it for every `k` at once, but a single `k` needs far less work than a full sort.

> [!note] The idea
> The **k-th order statistic** of `n` values is the k-th smallest of them. The **selection problem** asks for it without sorting everything. Minimum is `k = 1`, maximum is `k = n`, and the median is `k = ⌊(n + 1) / 2⌋`. Sorting solves selection in `O(n log n)`, but selection can be solved in `O(n)`, which is the cost of looking at each value once, so the median is not harder to find than the minimum by more than a constant factor.

## Notation used across the selection notes

The same symbols are used in [[cs/dsa/quickselect|Quickselect]] and [[cs/dsa/median-of-medians|Median of Medians]].

- `n` is the number of values. All values are distinct, so every rank has exactly one answer. Repeated values need extra care, covered at the end.
- The **rank** `k` is 1-based. Rank 1 is the minimum and rank `n` is the maximum. The k-th smallest value has `k - 1` values below it and `n - k` above it.
- Positions in an array `A[l..r]` are 0-based and inclusive at both ends, matching [[cs/dsa/quick-sort|Quick Sort]]. After sorting `A[0..n-1]`, the answer for rank `k` sits at position `k - 1`.
- `q` is the rank of a pivot inside the segment it was chosen from. A pivot at position `m` in `A[l..r]` has `q = m - l + 1`.

Rank counts from 1 and positions count from 0, so rank and position differ by one. Mixing them up is the most common off-by-one in selection code.

## Min, max and median are one problem

Selection includes the minimum, median and maximum as special cases: the maximum of `n` values is `k = n`, the minimum is `k = 1`.

The median needs a convention when `n` is even, because there is no single middle value. The **lower median** is `k = n / 2` and the **upper median** is `k = n / 2 + 1`. For odd `n`, both collapse to `k = (n + 1) / 2`. Using `⌊(n + 1) / 2⌋` always picks the lower one.

> [!example] One array, three ranks
> Take `A = [9, 3, 7, 1, 8, 2, 5]`, so `n = 7`. Sorted, it reads `[1, 2, 3, 5, 7, 8, 9]`.
>
> | Question | k | Answer | Values below | Values above |
> | --- | --- | --- | --- | --- |
> | Minimum | 1 | 1 | 0 | 6 |
> | Median | ⌊(7 + 1) / 2⌋ = 4 | 5 | 3 | 3 |
> | Maximum | 7 | 9 | 6 | 0 |
>
> For an even size, `[4, 1, 3, 2]` sorts to `[1, 2, 3, 4]`. The lower median is `k = 2`, which is 2, and the upper median is `k = 3`, which is 3.

The consequence is practical. A routine that takes `k` as input covers all three questions, and so covers any percentile as well.

## The minimum needs n - 1 comparisons

Finding the minimum of `n` values takes at least `n - 1` comparisons, and a single scan that keeps the smallest value seen so far achieves it.

The lower bound is a counting argument. Every value except the minimum has to be shown not to be the minimum, and the only evidence is losing a comparison, being the larger value in some comparison. One comparison has one larger value, so it can eliminate only one candidate. Eliminating `n - 1` candidates takes `n - 1` comparisons.

The same argument works for the maximum by flipping the comparison direction. It also explains why no algorithm can skip values: an unexamined value could be the answer, so any selection algorithm has to look at all `n` inputs. That is why `O(n)` is the best possible order of growth for selection.

Asking for the minimum and the maximum together costs less than doing the two scans separately. Comparing values in pairs first, then testing only the smaller of each pair against the current minimum and the larger against the current maximum, uses at most `3⌊n / 2⌋` comparisons instead of about `2n`. The pairwise and tournament methods are worked through in [[cs/dsa/searching#Minimum, maximum, and the second smallest|Searching]].

## Ways to select

| Method | Time | When it fits |
| --- | --- | --- |
| Sort, then read position `k - 1` | `O(n log n)` | The data will be sorted anyway |
| Heap, extract `k` times | `O(n + k log n)` | Small `k` |
| Heap capped at `k` entries | `O(n log k)` | Small `k` on a stream |
| [[cs/dsa/quickselect\|Quickselect]] | `O(n)` expected, `O(n²)` worst | Default for one-off selection |
| [[cs/dsa/median-of-medians\|Median of medians]] | `O(n)` worst case | A hard time guarantee |

Sorting is the baseline. It does `O(n log n)` work to order everything when only one position matters, and all of that cost comes from the sort. The heap approach builds a [[cs/dsa/heaps|heap]] and extracts `k` times, which is fast for small `k` and degrades to `O(n log n)` as `k` grows. A heap limited to `k` entries trades the build step for `O(n log k)` work, which suits streams where the full data never sits in memory.

The linear-time methods avoid ordering anything. They throw away values that cannot be the answer, using the idea behind [[cs/dsa/quick-sort|partitioning]]. Pick a pivot, count how many values fall below it, and that count reveals which side holds rank `k`. The other side, and the pivot if it is not the answer, can be discarded. [[cs/dsa/quickselect|Quickselect]] does this with a cheap pivot and is fast on average. [[cs/dsa/median-of-medians|Median of medians]] chooses the pivot carefully enough to guarantee a bound on the discarded fraction every time, which makes the worst case linear.

## Where it gets subtle

> [!warning] Ties and repeated values
> The ranks above assume distinct values. With repeats, "the k-th smallest" still means the value at position `k - 1` of the sorted array, but a partition that sends all equal values to one side can lose its balance. The three-way partition in [[cs/dsa/quick-sort|Quick Sort]] fixes this by grouping the equal values in the middle.

> [!warning] The median is not the mean
> The median is the middle of the sorted order, so one extreme value changes it only by shifting the middle to a neighboring value, while it can change the mean by a lot. Statistics uses the same idea when it studies how the sample median behaves across repeated samples, as in [[cs/statistics/sampling-and-sampling-distributions|Sampling and Sampling Distributions]].

> [!warning] Weighted and two-array versions change the problem
> A weighted median asks for the value where the weights, not the counts, balance, which is the topic of [[cs/dsa/weighted-median|Weighted Median]]. Finding the median of two already sorted arrays can use their order to run in logarithmic time, covered in [[cs/dsa/median-of-two-sorted-arrays|Median of Two Sorted Arrays]].

> [!tip] Summary
> Rank `k` names a position in sorted order. Minimum, median and maximum are `k = 1`, `⌊(n + 1) / 2⌋` and `n`. Finding the minimum takes `n - 1` comparisons and no algorithm can skip a value. Sorting solves selection in `O(n log n)`, and partition-based methods solve it in linear time.

## Related Notes

- [[cs/dsa/quickselect|Quickselect]]
- [[cs/dsa/median-of-medians|Median of Medians]]
- [[cs/dsa/heaps|Heaps]]
- [[cs/dsa/searching|Searching]]
- [[cs/dsa/quick-sort|Quick Sort]]
- [[cs/dsa/weighted-median|Weighted Median]]
- [[cs/dsa/median-of-two-sorted-arrays|Median of Two Sorted Arrays]]
- [[cs/statistics/sampling-and-sampling-distributions|Sampling and Sampling Distributions]]

## Sources

- Selection algorithm, Wikipedia. https://en.wikipedia.org/wiki/Selection_algorithm . Backs the definition of the k-th order statistic, the minimum, median and maximum as special cases with the maximum at `k = n`, the lower median at `k = n / 2` and the upper median at `k = n / 2 + 1`, the `n - 1` comparison lower bound for the minimum and its argument that each non-minimal value must be the larger in some comparison with no two sharing a comparison, selection by sorting in `Θ(n log n)`, heap-based selection in `O(n + k log n)`, a heap capped at `k` entries in `O(n log k)`, that every selection algorithm must examine all of its inputs, and the linear expected time of random-pivot quickselect and the linear worst case of median of medians.
- Order statistics lecture notes (finding both maximum and minimum), University of Central Florida. http://www.cs.ucf.edu/~sharma/COP3503lectures/lecture8.pdf . Backs the `n - 1` comparisons for a single extreme and the argument that every non-extreme value must lose some comparison, and the pairwise method for finding the minimum and maximum together, with `3(n - 1) / 2` comparisons for odd `n` and `3n / 2 - 2` for even `n`, both at most `3⌊n / 2⌋`.
