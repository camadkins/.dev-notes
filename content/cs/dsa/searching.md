---
title: Searching
description: Patterns for linear scans and divide-and-conquer searches over ordered data; how to choose the right strategy and avoid common traps.
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2025-10-16
updated: 2026-12-03
aliases: []
---

## Overview

"Searching" asks: **where is the target?** Answers depend on what structure you have:

- **No structure** -> **linear scan** is the baseline (`Theta(n)`).

- **Total order** (sorted array) with comparisons -> **binary search** (`Theta(log n)`).

- **Hashable keys** with good hashing -> **expected `Theta(1)` lookup** (not order-aware).

- **Monotone predicates** over integers/reals -> **binary search on the answer**.

- **Special geometry** (unimodal/bitonic) -> tailored **ternary/bitonic searches**.


This overview maps problems to strategies, shows archetypal pseudocode, explains how to adapt binary search for first/last occurrence and rotated arrays, and catalogs pitfalls (off-by-one, [[cs/security/integer-overflow-vulnerabilities|overflow]], duplicate handling, comparator issues).

> [!note]
> Terminology: Let `A[0..n-1]` be 0-indexed. Use half-open ranges `[lo, hi)` for clarity unless noted. Comparators must define a **strict weak ordering**.

## Motivation

Choosing the right search saves orders of magnitude:

- Scanning a million elements at ~5 GB/s costs ~0.8 ms just to read; logarithmic search touches ~20 elements.

- For **monotone decision problems** (e.g., "Is there a feasible `x`?"), turning feasibility into a predicate and **binary-searching the smallest `x`** is often cleaner than designing a custom algorithm from scratch.

- For **text and graphs**, searching becomes pattern matching or traversal; thinking in invariants still applies.


## Definition and Formalism

At its core, searching either:

1. **Enumerates** candidates until a condition holds (`for`/`while` scan), or

2. **Partitions** the domain into regions where the predicate is known to be **false/true** and recursively discards half (or more) each step.


**Binary search invariant (ordered arrays).** Maintain indices `lo` and `hi` such that:

- All indices `< lo` are **strictly less than** the target.

- All indices `>= hi` are **greater than or equal** (or strictly greater, depending on variant).
    Stop when `lo == hi`; that position is either the insertion point or proof of absence.


## Example or Illustration

### Linear search (baseline; early exit)

```pseudo
function LINEAR_SEARCH(A, key):
    for i in 0..|A|-1:
        if A[i] == key:
            return i
    return NOT_FOUND
```

- Works on **any** container; good when `n` is tiny or **key found early**.

- Use for **streamed** data where ordering is unavailable or expensive to build.


### Binary search (membership / position)

Use **half-open** interval `[lo, hi)`; compute `mid = lo + (hi - lo) // 2`.

```pseudo
function BINARY_SEARCH_EQUALS(A, key): // returns index or NOT_FOUND
    lo = 0; hi = |A|
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if A[mid] < key:
            lo = mid + 1
        else if A[mid] > key:
            hi = mid
        else:
            return mid
    return NOT_FOUND
```

#### Lower/upper bound (first/last occurrence; insertion points)

```pseudo
function LOWER_BOUND(A, key): // first i with A[i] >= key
    lo = 0; hi = |A|
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if A[mid] < key: lo = mid + 1 else: hi = mid
    return lo

function UPPER_BOUND(A, key): // first i with A[i] > key
    lo = 0; hi = |A|
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if A[mid] <= key: lo = mid + 1 else: hi = mid
    return lo
```

- **Count of equals**: `UPPER_BOUND(A,key) - LOWER_BOUND(A,key)`.

- **Index of last occurrence**: `UPPER_BOUND(A,key) - 1` (check range).


### Exponential search (unknown `n`)

When array length is unknown or you search a conceptually **infinite** stream:

1. Grow a bound `hi` exponentially until `A[hi] >= key` or end; 2) binary-search in `[hi/2, hi]`.
    Cost: `O(log p)` where `p` is the position of `key`.


### Searching in a rotated sorted array

Array is sorted then rotated, e.g., `[4,5,6,7,0,1,2]`. In each step, **one half is sorted**:

```pseudo
function SEARCH_ROTATED(A, key):
    lo = 0; hi = |A| - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if A[mid] == key: return mid
        if A[lo] <= A[mid]:                 // left half sorted
            if A[lo] <= key && key < A[mid]: hi = mid - 1
            else: lo = mid + 1
        else:                               // right half sorted
            if A[mid] < key && key <= A[hi]: lo = mid + 1
            else: hi = mid - 1
    return NOT_FOUND
```

- With duplicates, use care: equality `A[lo] == A[mid] == A[hi]` may force a linear fallback.


### Ternary search (unimodal function on integers/reals)

If `f(x)` decreases then increases (unimodal), **ternary search** narrows the interval by comparing two midpoints. On discrete domains, stop when small and scan.
Applications: finding argmin/argmax for convex/unimodal cost when derivatives are inconvenient.

### Searching by predicate (binary search on the answer)

Given monotone predicate `P(x)` (false...false, then true...true), find the **smallest `x`** with `P(x)=true`:

```pseudo
function FIRST_TRUE(P, lo, hi): // domain [lo, hi], P monotone
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if P(mid): hi = mid else: lo = mid + 1
    return lo
```

Examples: earliest feasible start time, minimal capacity to satisfy constraints, minimal radius covering points.

## Properties and Relationships

- **Decision-tree lower bound.** For **comparison-based search** over `n` ordered distinct keys, the decision tree has at least `n` leaves => **height >= ceil(log2 n)**. Hence binary search is optimal up to constants.

- **Hash vs order.** Hash tables offer **expected `Theta(1)`** lookups but do not give order statistics (predecessor/successor). Balanced BSTs (e.g., [[cs/dsa/rb-tree|Red–Black Tree]], [[cs/dsa/avl-tree|AVL Tree]]) support **`Theta(log n)`** search plus ordered traversals.

- **Two-pointers / sliding window.** On arrays with nonnegative or monotone structures, many "find subarray meeting constraint" problems are solved in **linear time** by growing/shrinking a window rather than binary searching a length.

- **Interpolation search.** For uniformly distributed keys in arrays, estimating the probe position can yield **average `O(log log n)`** probes, but worst case is `O(n)` and performance is highly data-dependent.


> [!tip]
> Prefer **binary search variants** (lower/upper bound) as primitive building blocks. They generalize to "first true" style searches and reduce off-by-one bugs.

## Minimum, maximum, and the second smallest

Finding extremes is a search over unordered data, and the number of comparisons can be pushed below the obvious count. The notation follows [[cs/dsa/order-statistics|Order Statistics]]: `n` values, all distinct.

**Minimum and maximum together.** Scanning once for the minimum and again for the maximum costs `2(n - 1)` comparisons. Processing the values in pairs costs less:

1. If `n` is odd, start with the first value as both minimum and maximum. If `n` is even, compare the first two values and let the smaller be the minimum and the larger the maximum.
2. Take the remaining values two at a time. Compare the two against each other, then compare the smaller against the current minimum and the larger against the current maximum.

Each pair costs 3 comparisons instead of 4. For odd `n` the total is `3(n - 1) / 2`. For even `n` it is `1 + 3(n - 2) / 2 = 3n / 2 - 2`. Both are at most `3⌊n / 2⌋`. No method can do better in the worst case, since `⌈3n / 2⌉ - 2` comparisons are necessary.

> [!example] Seven values
> For `[8, 3, 9, 1, 6, 4, 7]`, `n = 7` is odd, so the minimum and maximum both start at 8. The pairs are `(3, 9)`, `(1, 6)` and `(4, 7)`. Pair `(3, 9)`: 3 against 9, then 3 against the minimum 8 (new minimum 3), then 9 against the maximum 8 (new maximum 9). Pair `(1, 6)`: 1 becomes the minimum, and 6 does not beat 9. Pair `(4, 7)`: neither value beats 1 or 9. That is 3 comparisons for each of 3 pairs, 9 in total, which equals `3⌊7 / 2⌋`. Scanning twice would take `2 × 6 = 12`.

**The second smallest by a tournament.** Finding the smallest and then scanning again for the second smallest costs `(n - 1) + (n - 2) = 2n - 3` comparisons. A knockout tournament does better. Pair the values and compare, pair up the winners (the smaller values), and keep going until one value is left. That winner is the minimum, and it took `n - 1` comparisons. The second smallest value must have lost directly to the minimum, because a value that lost to anyone else is larger than that other value, which is itself larger than the minimum. The minimum played at most `⌈lg n⌉` matches when the bracket is split as evenly as possible, so there are at most `⌈lg n⌉` values to choose from, and finding the smallest of them takes `⌈lg n⌉ - 1` more comparisons. The total is `(n - 1) + (⌈lg n⌉ - 1) = n + ⌈lg n⌉ - 2`.

> [!example] Eight values
> For `[14, 7, 9, 3, 12, 5, 11, 8]`, the first round compares `(14, 7)`, `(9, 3)`, `(12, 5)` and `(11, 8)`, with winners 7, 3, 5 and 8. The second round gives 3 and 5, and the final gives 3. That is 7 comparisons. The value 3 beat 9, 7 and 5, so the second smallest is the smallest of those three, 5, after 2 more comparisons. The total is 9, which equals `8 + 3 - 2`. The direct method would use `2 × 8 - 3 = 13`.

For `n = 8` the minimum always plays exactly three matches, so this method always uses exactly 9 comparisons.

## Implementation or Practical Context

### Choosing a strategy

- **Tiny `n` (<= 32–64)**: branch overhead dominates; **linear scan** may beat binary search.

- **Sorted, random access, comparator cheap**: use **binary search** variants.

- **Hashable, order not needed**: use **hash table**.

- **Unknown bounds / streams**: **exponential search** + binary search.

- **Rotated arrays / duplicates**: modified binary search with **invariants** and careful equality handling.

- **Answer search**: monotone **predicate + binary search** on parameter space.


### Robust binary search pattern (half-open)

Adopt a single, tested pattern in the codebase. Prefer **half-open `[lo, hi)`** loops with:

- Update `lo = mid + 1` only when the **mid cannot** be the answer.

- Update `hi = mid` when **mid could** still be the answer (lower-bound style).


### Comparators and stability

- Ensure comparator is **transitive and consistent**. Violations can cause infinite loops.

- For **custom orders** (e.g., case-insensitive), normalize inputs or guard comparator with preprocessing.


### Numeric safety and overflow

- Compute mid as `lo + (hi - lo) // 2` to avoid overflow on large indices.

- When binary-searching floating ranges, stop on **precision** (`hi - lo < epsilon`) or **iteration cap**; beware of **NaN**.


### Duplicates and boundaries

- **Membership** checks can be ambiguous with duplicates. Use `LOWER_BOUND`/`UPPER_BOUND` to find the correct edge.

- When returning the "closest" element, decide ties explicitly (left/ceil vs right/floor).


### Cache behavior and branch prediction

- Linear scans are streaming-friendly and can beat binary search on small arrays due to **branch misprediction** and [[cs/systems/memory-hierarchy-and-caching|cache line effects]].

- **Galloping (exponential) probes** are used in TimSort's merge to exploit runs.


### API design notes

Expose both:

- **Index-based** searches (for arrays/vectors).

- **[[cs/languages/Cpp/iterators-and-ranges|Iterator-based]]** generic versions (C++ style) requiring random-access for logarithmic time.


> [!tip]
> For production code, write a **single tested utility** (e.g., `lower_bound`) and reuse it everywhere to avoid bespoke off-by-one mistakes.

## Common Misunderstandings

> [!warning]
> **Midpoint overflow.** `mid = (lo + hi) // 2` can overflow 32-bit integers; always compute `lo + (hi - lo) // 2`.

> [!warning]
> **Wrong loop condition.** Mixing `[lo, hi]` and `[lo, hi)` semantics leads to infinite loops. Pick one convention and stick to it.

> [!warning]
> **Duplicates mishandled.** A "==" success return may miss the **first/last** occurrence. Use `LOWER_BOUND`/`UPPER_BOUND` when order matters.

> [!warning]
> **Comparator inconsistency.** State-dependent or non-transitive comparators (e.g., locale-dependent toggles) break binary search assumptions.

> [!warning]
> **Assuming rotation trivial with duplicates.** In rotated arrays with many equal elements, the usual "which side is sorted?" test degrades; worst-case can approach linear.

## Summary

Search strategy follows structure. Without structure, **scan**. With order and random access, **binary search** and its **lower/upper bound** variants provide predictable `Theta(log n)` performance and clean semantics for first/last occurrences and insertion points. When bounds are unknown, use **exponential search** before a binary refinement. For specialized shapes - **rotated arrays**, **unimodal functions**, **bitonic arrays** - adapt the invariant or use problem-specific searches. Avoid classic bugs by committing to a half-open range convention, guarding against overflow, and handling duplicates explicitly.

## Related Notes

- [[cs/dsa/linear-search|Linear Search]]

- [[cs/dsa/order-statistics|Order Statistics]]

- [[cs/dsa/binary-search|Binary Search]]

- [[cs/dsa/maps-and-hashtable|Maps & Hash Tables]]

- [[cs/dsa/graph-traversals-bfs-dfs|Graph Traversals - BFS & DFS]]

## Sources

- Order statistics lecture notes (finding both maximum and minimum), University of Central Florida. http://www.cs.ucf.edu/~sharma/COP3503lectures/lecture8.pdf . Backs the pairwise method for the minimum and maximum together, with `3(n - 1) / 2` comparisons for odd `n`, `3n / 2 - 2` for even `n`, at most `3⌊n / 2⌋` combined, and the lower bound of `⌈3n / 2⌉ - 2` comparisons.
- The complexity of comparison-based problems, University of Waterloo CS 466 notes. https://student.cs.uwaterloo.ca/~cs466/Old_courses/S14/Notes2013/Comparisons.pdf . Backs the `n - 1` comparisons needed for the minimum through disqualification, the `2n - 3` cost of finding both extremes separately, and the `3n / 2 - 2` pairing method being necessary and sufficient.
- Selection algorithm, Wikipedia. https://en.wikipedia.org/wiki/Selection_algorithm . Backs the worst-case bound `n + ⌈lg n⌉ - 2` for selecting the second smallest and its match to a knockout tournament followed by a run-off among the values that lost to the smallest.
