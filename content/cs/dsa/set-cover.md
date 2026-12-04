---
title: "Set Cover"
description: "Greedily take the set that covers the most uncovered elements, and the cover you get is at most H(d) times the smallest one, a factor of about ln d where d is the largest set."
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
  - np-hard
  - greedy
date: 2026-12-03
updated:
aliases:
  - Set Cover Problem
  - Greedy Set Cover
  - Minimum Set Cover
---

## Overview

Given a universe `X` of elements and a family `F` of subsets of `X` whose union is `X`, the **set cover** problem asks for the fewest sets from `F` whose union is all of `X`. It models choosing the fewest sensors to watch every location, the fewest tests to detect every fault, or the fewest committees to include every skill. The decision version is [[cs/dsa/np-completeness|NP-complete]] (vertex cover reduces to it), so an exact fast algorithm is not expected.

The obvious fast method is [[cs/dsa/greedy-algorithms|greedy]]: repeatedly take the set that covers the most elements still uncovered. It is not always optimal. What can be proved is how far off it can be.

> [!note] The idea
> Greedy set cover returns a cover at most `H_d` times larger than the smallest cover, where `d` is the size of the largest set in `F` and `H_d = 1 + 1/2 + ... + 1/d` is the `d`-th harmonic number. Since `H_d ≤ ln d + 1` and `d ≤ |X|`, the ratio is at most `ln|X| + 1`. The proof charges each element a cost of `1/k` when it is covered together with `k - 1` other new elements, so each chosen set costs exactly 1 in total. It then shows that the elements of any single set `S` are charged at most `H_{|S|}` together.

Notation in this note: `K` is the greedy cover, `O` is a smallest cover, so `|K|` plays the role of `ALG` and `|O|` the role of `OPT` from [[cs/dsa/approximation-algorithms|approximation algorithms]]. `U` is the set of still-uncovered elements.

## The algorithm

```
U ← X
K ← ∅
while U ≠ ∅:
    pick S in F maximizing |S ∩ U|      (ties: first in listing order)
    K ← K ∪ {S}
    U ← U \ S
return K
```

Each round covers at least one new element, so there are at most `|X|` rounds, and at most `|F|` rounds since a set is never picked twice, giving at most `min(|X|, |F|)` rounds. A round scans every set and counts its uncovered elements, which costs `O(|X|·|F|)`, so the running time is `O(|X|·|F|·min(|X|, |F|))`, polynomial in the input size. (A bucket-queue implementation brings it down to time linear in the total size of the sets.) Vertex cover is a special case: take the edges as the elements and, for each vertex, the set of edges touching it, and a cover of the same size results either way (see [[cs/dsa/vertex-cover|vertex cover]]). So vertex cover reduces to set cover, and since vertex cover is NP-hard, set cover is NP-hard too.

> [!example] A run where greedy is not optimal
> `X = {1, ..., 12}` and three sets:
>
> - `A = {1, 2, 3, 4, 7, 8, 9, 10}` (8 elements)
> - `B = {1, 2, 3, 4, 5, 6}` (6 elements)
> - `C = {7, 8, 9, 10, 11, 12}` (6 elements)
>
> **Round 1.** `A` covers 8 uncovered elements, `B` and `C` cover 6 each. Greedy takes `A`. Now `U = {5, 6, 11, 12}`.
>
> **Round 2.** `B` covers `{5, 6}` (2 new), `C` covers `{11, 12}` (2 new), and they tie. Take `B` (listed first). `U = {11, 12}`.
>
> **Round 3.** `C` covers the last two. `K = {A, B, C}`, `|K| = 3`.
>
> The smallest cover is `O = {B, C}`, `|O| = 2`, found by checking every combination of the three sets. Greedy used 3, a ratio of `3/2`. Greedy's early gain of 8 was a trap: set `A` straddles both halves and forces both `B` and `C` to be taken later anyway.

## Charging each element a cost

The proof assigns a number `c_x` to every element `x`. When a round picks set `S` and covers `k` previously uncovered elements, each of those `k` elements gets cost `1/k`.

> [!example] The charges in the 12-element run
> Round 1 covered 8 elements: each of `1, 2, 3, 4, 7, 8, 9, 10` is charged `1/8`. Round 2 covered `5` and `6`: each is charged `1/2`. Round 3 covered `11` and `12`: each is charged `1/2`.

Two facts follow directly.

**Total charge equals the size of the cover.** Each round hands out `k` charges of `1/k`, which is exactly 1, and each round adds exactly one set to `K`. So

```
|K| = Σ_{x ∈ X} c_x
```

In the 12-element run the charges are `8·(1/8) + 2·(1/2) + 2·(1/2) = 3 = |K|`.

**The optimal cover can pay for all the charges.** Every element lies in at least one set of `O`. So adding up the charges set by set over `O` counts every element at least once. Elements that lie in several sets of `O` are counted more than once, and charges are never negative, so the sum can only go up:

```
Σ_{x ∈ X} c_x  ≤  Σ_{S ∈ O} Σ_{x ∈ S} c_x
```

Combining the two facts, `|K| ≤ Σ_{S ∈ O} Σ_{x ∈ S} c_x`. Everything now rests on how large the inner sum, the total charge landing on one set, can be.

## The key inequality: one set absorbs at most H of its size

**Claim.** For every set `S ∈ F`, `Σ_{x ∈ S} c_x ≤ H_{|S|}`.

This is the step that is easy to wave past. The reason is that greedy's rule always had `S` as an alternative. Fix `S` and let `m = |S|`. Number the rounds `1, 2, ..., r`, and let `u_i` be how many elements of `S` are still uncovered after round `i`, so `u_0 = m` and `u_r = 0`.

1. **What greedy pays while `S` was available.** At the start of round `i`, the set `S` had `u_{i-1}` uncovered elements. Greedy picked a set covering the most uncovered elements, so the set it picked covered at least `u_{i-1}` new elements, if `u_{i-1} > 0`. Every element covered that round was charged `1/k` with `k ≥ u_{i-1}`, so each such charge is at most `1/u_{i-1}`.
2. **How many elements of `S` that round covered.** Exactly `u_{i-1} - u_i`. So the charge on `S` during round `i` is at most `(u_{i-1} - u_i)/u_{i-1}`.
3. **Add over the rounds.** `Σ_{x ∈ S} c_x ≤ Σ_i (u_{i-1} - u_i)/u_{i-1}`, summed over the rounds where `u_{i-1} > 0`.
4. **Turn each term into a harmonic stretch.** For whole numbers `a > b ≥ 0`, the fraction `(a - b)/a` is `a - b` copies of `1/a`. Each copy is at most the matching term in `1/a + 1/(a-1) + ... + 1/(b+1)`, because those denominators are all at most `a`. So
   ```
   (u_{i-1} - u_i)/u_{i-1}  ≤  1/u_{i-1} + 1/(u_{i-1} - 1) + ... + 1/(u_i + 1)  =  H_{u_{i-1}} - H_{u_i}
   ```
5. **Telescope.** Adding over the rounds, every `H` cancels except the first and last: `H_{u_0} - H_{u_r} = H_m - H_0 = H_m`.

So `Σ_{x ∈ S} c_x ≤ H_{|S|}`. (In the 12-element run, set `B = {1, ..., 6}` gets `4·(1/8) + 2·(1/2) = 1.5 ≤ H_6 = 2.45`, set `A` gets `8·(1/8) = 1 ≤ H_8 ≈ 2.72`.)

## Putting it together

Let `d = max{|S| : S ∈ F}`. Then

```
|K| ≤ Σ_{S ∈ O} Σ_{x ∈ S} c_x ≤ Σ_{S ∈ O} H_{|S|} ≤ |O|·H_d
```

The last step uses that `H_k` only grows with `k`, so every set's term is at most `H_d`. This is the proof that greedy is an `H_d`-approximation. In the 12-element run `|K| = 3`, the chain gives `3 ≤ 1.5 + 1.5 = 3 ≤ 2·H_6`, and the true ratio of `1.5` sits well under the guarantee `H_8 ≈ 2.72` for `d = 8`.

## From H_d to ln d + 1

A harmonic number is a sum, and a logarithm is an area, so the two can be compared by drawing the sum as rectangles under `1/x`. The area under `1/x` from `1` to `d` is `ln d`.

- **Upper bound.** For `i ≥ 2`, the term `1/i` is the area of a rectangle of width 1 and height `1/i`, and that rectangle fits under the curve over the interval from `i - 1` to `i`, where `1/x ≥ 1/i`. So `1/i ≤ ∫_{i-1}^{i} dx/x`. Adding for `i = 2, ..., d` gives `H_d - 1 ≤ ln d`, so `H_d ≤ ln d + 1`.
- **Lower bound.** For every `i`, `1/i ≥ ∫_{i}^{i+1} dx/x`, because `1/x ≤ 1/i` on that interval. Adding for `i = 1, ..., d` gives `H_d ≥ ln(d + 1)`.

The two together squeeze `H_d` into `ln(d + 1) ≤ H_d ≤ ln d + 1`. Spot values: `H_1 = 1`, `H_6 ≈ 2.45` against `ln 6 + 1 ≈ 2.79`, `H_100 ≈ 5.19` against `ln 100 + 1 ≈ 5.61`. The gap between `H_d` and `ln d` settles toward the Euler-Mascheroni constant, about `0.577`.

Because `d ≤ |X|` and `ln` is increasing, `H_d ≤ ln d + 1 ≤ ln|X| + 1`, which is the form most often quoted: greedy is a `(ln|X| + 1)`-approximation. Using `d` directly is sharper when all sets are small. A family where every set has at most 3 elements gives `H_3 ≈ 1.83`, no matter how large `X` is.

> [!warning] The log factor is real, and hard to beat
> The analysis is not a loose artifact. There are inputs on which greedy really is a factor of order `log|X|` from optimal. And no polynomial-time algorithm can do much better: under the standard assumption that P does not equal NP, approximating set cover within `(1 - o(1))·ln|X|` is impossible, so greedy is essentially the best possible. This is the opposite situation from vertex cover (also a set cover), where a constant ratio exists, because the elements there each lie in exactly two sets. The ratio depends on the structure of the family, not only on the name of the problem.

> [!warning] A ratio is a worst case
> On the 12-element run greedy was off by `3/2`, far below `H_8`. The `H_d` guarantee holds for every input and every tie-breaking rule. It does not say greedy is usually that bad.

## Related Notes

- [[cs/dsa/approximation-algorithms|Approximation Algorithms]]: the ratio and the idea of bounding against what any cover must pay
- [[cs/dsa/greedy-algorithms|Greedy Algorithms]]: when the local choice is optimal, and when it is only bounded
- [[cs/dsa/vertex-cover|Vertex Cover]]: the special case where every element lies in two sets
- [[cs/math/set-theory-basics|Set Theory Basics]]: union, subset and cardinality
- [[cs/math/logarithms-and-exponentials|Logarithms and Exponentials]]: the natural logarithm as an area under `1/x`
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]

## Sources

- David P. Williamson and David B. Shmoys, The Design of Approximation Algorithms (electronic edition, Cambridge University Press, 2011), Chapter 1. https://www.designofapproxalgs.com/book.pdf . Backs the greedy rule of choosing the set with the best ratio of weight to newly covered elements, the H_n performance guarantee for greedy set cover, the intuition that greedy pays about OPT/(n - k + 1) to cover the k-th element, the harmonic number definition, polynomial running time (at most one round per set, each computing a ratio for every set), and vertex cover as a special case of set cover (elements are edges, one set per vertex).
- Set cover problem, Wikipedia. https://en.wikipedia.org/wiki/Set_cover_problem . Backs the problem definition, NP-completeness of the decision version, the greedy rule of picking the set with the most uncovered elements, a bucket-queue implementation linear in the total size of the sets, the ratio H(s) with H(n) at most ln n + 1, a tight example with ratio on the order of log n, and the hardness results (Feige 1998 and Dinur and Steurer 2013) that ln n cannot be beaten by a polynomial-time algorithm under standard assumptions.
- Harmonic number, Wikipedia. https://en.wikipedia.org/wiki/Harmonic_number . Backs the definition H_n = 1 + 1/2 + ... + 1/n, the limit of H_n minus ln n as the Euler-Mascheroni constant (about 0.5772), and the integral comparison with the area under 1/x.
