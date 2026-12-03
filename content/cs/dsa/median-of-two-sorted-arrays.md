---
title: "Median of Two Sorted Arrays"
description: "Compare the two middle values, then throw away half of each array in every round, so the median of 2n sorted values takes O(log n) steps instead of O(n)."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-03
updated:
aliases:
  - Median of Two Sorted Lists
  - Two-Array Median
---

## Overview

Two arrays `X` and `Y`, each sorted and each holding `n` values, together hold `2n` values. The obvious way to find their median is to merge them and read the middle, which touches about `n` values. Both arrays are already in order, so most of that work repeats what the order already says. Comparing one value from each array is enough to rule out half of each array, and the rounds repeat on what is left.

> [!note] The idea
> Let `a` be the middle value of `X` and `b` the middle value of `Y`. If `a ≤ b`, the smallest half of `X` and the largest half of `Y` cannot contain the median, so both halves can be dropped. Dropping the same number of values from the low end of one array and the high end of the other leaves the median in the same place relative to what remains, so the problem repeats on two arrays of half the size. After about `lg n` rounds one value remains in each array, and the smaller is the answer. That costs `O(log n)` comparisons, against `O(n)` for merging.

## Definition used here

Work with the **lower median**, as in [[cs/dsa/order-statistics|Order Statistics]]: the value of rank `n` among the `2n` values, where rank 1 is the smallest. Values are distinct. Repeated values are handled at the end.

Some references define the median of an even count as the average of the two middle values, here the rank `n` and rank `n + 1` values. The lower median is the first of those two, and the partition form of the algorithm (see the last section) yields both.

## One round: what to drop and why it is safe

Let the current arrays each have `s` values, and let `h = ⌊s / 2⌋` and `c = ⌈s / 2⌉`, so `h + c = s`. Let `a` be the `c`-th smallest value of the current `X`, and `b` the `c`-th smallest of the current `Y`. If `a ≤ b`:

- drop the `h` smallest values of `X`, and
- drop the `h` largest values of `Y`.

If `a > b`, do the same with the roles of `X` and `Y` swapped.

Two facts make this safe, and both come from counting. The target is the value of rank `s` among the `2s` current values.

**The dropped small values sit below the target.** The largest of the `h` dropped values of `X` is at most `a`, and every value of `Y` below it is below `b`, so fewer than `c` of them. Its rank among the `2s` values is therefore at most `h + c - 1 = s - 1`, which is less than the target rank `s`.

**The dropped large values sit above the target.** The smallest of the `h` dropped values of `Y` is at position `s - h + 1 = c + 1` in `Y`, so it is at least `b`, which is at least `a`. That puts it above the first `c` values of `X`, as well as above the first `c` values of `Y`. Its rank is at least `(c + 1) + c = 2c + 1`, which is at least `s + 1`.

So each dropped value is either below the target or above it, and exactly `h` of each kind are removed. The target had `s - 1` values below it. After the round it has `s - 1 - h`, which is one less than the new array size `s - h`, so it is the value of rank `s - h` among the remaining `2(s - h)` values. That is the same question with the size reduced from `s` to `c`.

The size goes `n`, `⌈n / 2⌉`, `⌈⌈n / 2⌉ / 2⌉`, and so on, reaching 1 after `⌈lg n⌉` rounds. With one value in each array, the lower median of the two is the smaller one. The rounds cost one comparison each, so the whole search uses `⌈lg n⌉ + 1` comparisons. Neither array has to be copied: each one is a window into the original array, and a round only moves the start or the end of a window.

> [!example] Fourteen values, four comparisons
> `X = [3, 8, 12, 19, 25, 31, 40]` and `Y = [1, 6, 14, 15, 22, 28, 36]`, so `n = 7` and the target is rank 7 of 14.
>
> | Round | Window of `X` | Window of `Y` | `s` | `c` | `a` | `b` | Drop |
> | --- | --- | --- | --- | --- | --- | --- | --- |
> | 1 | 3, 8, 12, 19, 25, 31, 40 | 1, 6, 14, 15, 22, 28, 36 | 7 | 4 | 19 | 15 | `a > b`: 3 smallest of `Y` (1, 6, 14), 3 largest of `X` (25, 31, 40) |
> | 2 | 3, 8, 12, 19 | 15, 22, 28, 36 | 4 | 2 | 8 | 22 | `a ≤ b`: 2 smallest of `X` (3, 8), 2 largest of `Y` (28, 36) |
> | 3 | 12, 19 | 15, 22 | 2 | 1 | 12 | 15 | `a ≤ b`: 1 smallest of `X` (12), 1 largest of `Y` (22) |
> | 4 | 19 | 15 | 1 | | | | smaller of the two: 15 |
>
> The answer is 15. Sorting all fourteen values gives `1, 3, 6, 8, 12, 14, 15, ...`, and 15 is seventh. Three round comparisons plus the last one make 4, while a merge that stops at the seventh value does 7 steps.

## How this compares with merging

Merging works through the values in order, as in [[cs/dsa/merge-sort|Merge Sort]], and stops at rank `n`, so it takes about `n` steps. The halving rule above is the same idea as [[cs/dsa/binary-search|Binary Search]]: one comparison removes a fixed fraction of the candidates. It is also [[cs/dsa/divide-and-conquer|divide and conquer]] with one subproblem and almost no combine step, so the recurrence is `T(n) = T(n / 2) + O(1)`, which solves to `O(log n)`.

## The partition form, for any sizes

Another form of the same search does not drop values. Instead it looks for how many values `i` to take from `X` so that the `i` smallest of `X` and the `n - i` smallest of `Y` together make up the lower half of all `2n` values. The split is correct exactly when the largest value taken from each array is at most the smallest value left in the other. A binary search over `i` finds it in `O(log n)` steps. When the arrays have different sizes, running that search on the shorter array gives `O(log(min(m, n)))` for arrays of sizes `m` and `n`. This form returns the largest value taken and the smallest value left, which are the rank `n` and rank `n + 1` values, so it gives the averaged median directly.

## Pitfalls

> [!warning] Drop equal counts from both ends
> The proof needs exactly `h` values removed from below and exactly `h` removed from above. Removing different counts changes which rank the target has in what remains, and the median is lost or the wrong value is returned.

> [!warning] The rule assumes equal sizes
> The counting argument uses two arrays of the same length `s`. For arrays of different sizes, use the partition form above.

> [!warning] Repeated values need one fixed tie rule
> Equal values do not break the rule if the same case, such as `a ≤ b`, always handles the tie. With ties broken that way the values behave as if they were distinct.

> [!warning] Copying arrays erases the gain
> If each round builds new arrays from the kept halves, a round costs `O(s)` and the total is back to `O(n)`. Track the window with indices instead.

## Related Notes

- [[cs/dsa/binary-search|Binary Search]]
- [[cs/dsa/merge-sort|Merge Sort]]
- [[cs/dsa/divide-and-conquer|Divide and Conquer]]
- [[cs/dsa/order-statistics|Order Statistics]]
- [[cs/dsa/quickselect|Quickselect]]
- [[cs/dsa/weighted-median|Weighted Median]]
- [[cs/statistics/sampling-and-sampling-distributions|Sampling and Sampling Distributions]] - the sample median as a statistic with its own sampling distribution

## Sources

- Problem Set 9 Solutions, Problem 9-1(a), Introduction to Algorithms, MIT OpenCourseWare 6.046J. https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/f1fea97937edc97ae96691b80651421a_ps9sol.pdf . Backs finding the median of two sorted arrays in `Θ(lg n)` time, both by a binary search over how many values come from one array, checked in constant time against its neighbors in the other, and by repeatedly comparing the two arrays' medians and discarding the part that cannot hold the median.
- Tirgul 7 notes, Tel Aviv University. https://courses.cs.tau.ac.il/0368-2158/07b/tirgul_notes/tirgul7/tirgul7.pdf . Backs the equal-size version with distinct values: compare the two middle values, drop the values below the smaller one and above the larger one, why the median is never dropped, why dropping equal numbers from below and above keeps it in place, and the `O(log n)` time from halving `n` each round.
- Find the median of two sorted arrays, Growing with the Web. https://www.growingwiththeweb.com/2015/08/find-the-median-of-two-sorted-arrays.html . Backs the method of comparing the two arrays' medians and discarding low values from the array with the smaller median and high values from the other, the reason trimming equal counts from both ends leaves the median unchanged, and the small-size base cases that need care.
- Median of two sorted arrays, GeeksforGeeks. https://www.geeksforgeeks.org/median-of-two-sorted-arrays/ . Backs the partition form with a binary search over how many values to take from one array, the validity test that each array's largest left value is at most the other's smallest right value, the averaged median `(max(l1, l2) + min(r1, r2)) / 2` for an even total, and `O(log n)` time for two arrays of size `n`.
- Median of Two Sorted Arrays: How the Partition Trick Works, dsaprep. https://www.dsaprep.dev/blog/median-of-two-sorted-arrays-solution/ . Backs running the binary search over the shorter array for `O(log(min(m, n)))` time and `O(1)` space.
- Algorithmic magic of the median of two sorted arrays, Baites. https://baites.github.io/algorithms/algorithm-analysis/2019/05/12/median-of-two-sorted-arrays.html . Backs the correctness of the split form: a split is valid exactly when each array's prefix is at most the other's suffix, so the suffix values cannot be among the first `n` merged values.
