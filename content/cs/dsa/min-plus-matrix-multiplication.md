---
title: Min-Plus Matrix Multiplication
description: Treating all-pairs shortest paths as matrix multiplication with min in place of addition and addition in place of multiplication, and squaring the matrix to reach O(n³ log n).
draft: false
comments: true
tags:
  - cs
  - dsa
  - algorithms
date: 2026-10-28
updated:
aliases:
  - Distance Product
  - Tropical Matrix Multiplication
  - Min-Plus Product
---

## Overview

Ordinary matrix multiplication computes `c[i][j] = Σ a[i][k] · b[k][j]`. Replace the sum with a minimum and the product with a sum, and the same triple loop computes `c[i][j] = min over k of (a[i][k] + b[k][j])`. That is the cost of the cheapest way to go from `i` to `j` in two hops, with `k` as the stopover. Multiply a graph's weight matrix by itself and you get the best two-edge paths. Keep going and you get [[cs/dsa/all-pairs-shortest-paths|all-pairs shortest paths]].

> [!note] The idea
> Let `W` be the weight matrix, with `0` on the diagonal, the edge weight where an edge exists, and `∞` elsewhere. Then `W^m` under min-plus multiplication holds, for every pair, the shortest path using at most `m` edges. With no negative cycle, a shortest path has at most `n - 1` edges, so `W^(n-1)` is the answer. Squaring `W` again and again reaches that power in about `log n` products.

## The recurrence

Define `L^(m)[i][j]` as the weight of a shortest path from `i` to `j` that uses at most `m` edges. The base case is `L^(0)[i][j] = 0` if `i = j` and `∞` otherwise. For `m ≥ 1`:

```
L(m)[i][j] = min over k of ( L(m-1)[i][k] + W[k][j] )
```

The reasoning is the last-edge argument. A path of at most `m` edges to `j` either has at most `m - 1` edges (the case `k = j`, since `W[j][j] = 0`) or ends with some edge `k → j` preceded by a path of at most `m - 1` edges to `k`. The inner step is exactly an [[cs/dsa/edge-relaxation|edge relaxation]]: try to improve `d[i][j]` through `d[i][k] + W[k][j]`.

The matrix `L^(0)` has `0` on the diagonal and `∞` everywhere else. That is the identity for this product, just as the usual identity matrix has `1` on the diagonal and `0` elsewhere.

## One edge at a time, then squaring

Computing `L^(1), L^(2), ..., L^(n-1)` one product at a time takes `n - 1` multiplications at `Θ(n³)` each, so `Θ(n⁴)`. That is no better than running [[cs/dsa/bellman-ford|Bellman-Ford]] from every vertex.

The product is associative, so `L^(2m) = L^(m) ⊗ L^(m)`: a path of at most `2m` edges splits at its midpoint into two paths of at most `m` edges. The idea is the same as exponentiation by squaring for numbers, where `x^8` takes three squarings instead of seven multiplications. Compute `W, W², W⁴, W⁸, ...` and stop at the first power `2^t ≥ n - 1`.

That is `⌈log₂(n - 1)⌉` products, each `Θ(n³)`, for `Θ(n³ log n)` in total.

Overshooting is safe. If `2^t` is larger than `n - 1`, the matrix holds the shortest path using at most `2^t` edges, and with no negative cycle the extra edge budget never helps, because a shortest path has at most `n - 1` edges. So `L^(n-1) = L^(n) = L^(n+1) = ...`, and squaring past the target changes nothing.

> [!example] Three vertices
> Edges: `1→2` weight 4, `2→3` weight -1, `1→3` weight 5. With `n = 3` we need `L^(2)`, one squaring.
>
> `L^(1) = W`:
>
> | | 1 | 2 | 3 |
> |---|---|---|---|
> | 1 | 0 | 4 | 5 |
> | 2 | ∞ | 0 | -1 |
> | 3 | ∞ | ∞ | 0 |
>
> Entry `(1,3)` of `L^(1) ⊗ L^(1)` is the minimum over stopovers `k`: `0 + 5`, `4 + (-1)`, `5 + 0`, which is `min(5, 3, 5) = 3`. Every other entry stays as it was (`(1,2)` is `min(0+4, 4+0, 5+∞) = 4`, and `(2,3)` is `min(∞+5, 0+(-1), -1+0) = -1`). So
>
> | | 1 | 2 | 3 |
> |---|---|---|---|
> | 1 | 0 | 4 | 3 |
> | 2 | ∞ | 0 | -1 |
> | 3 | ∞ | ∞ | 0 |
>
> The route through vertex 2 beat the direct edge: `4 - 1 = 3 < 5`.

## Detecting a negative cycle

A negative cycle through vertex `i` means `i` can reach itself for less than zero. After squaring, check the diagonal. A negative `L[i][i]` is a negative cycle, and checking costs `O(n)` extra.

## Why it is a semiring

The structure underneath is a **semiring**: two operations, `⊕` (here `min`) and `⊗` (here `+`), where `⊕` is associative and commutative with an identity (`∞`), `⊗` is associative with an identity (`0`), and `⊗` distributes over `⊕`. The set of reals plus `∞` with `min` as addition and ordinary addition as multiplication is called the **min-plus** or **tropical** semiring. Matrix multiplication only needs these laws, which is why the triple loop and the squaring trick carry over unchanged.

It is a semiring and not a ring because `min` has no inverse. In an ordinary ring every `x` has a `-x` with `x + (-x) = 0`. Here `min(x, y) = x` whenever `y ≥ x`, so no `y` can undo a `min` once it has been taken.

> [!warning] Strassen does not carry over
> Strassen's algorithm multiplies matrices in `O(n^2.807)` and later improvements go lower, but the formulas use subtraction. Strassen's method works for rings, not for all semirings, and min-plus is one where it fails. The plain triple loop works over any semiring, including this one. So there is no easy way to use the fast methods to speed up min-plus products, and `Θ(n³ log n)` stays the baseline for general weights.

## Compared with Floyd-Warshall

Both are cubic-ish and both are dynamic programs over the same table. Floyd-Warshall restricts which vertices may be intermediate and fills the table in `Θ(n³)`. Min-plus squaring restricts how many edges may be used and pays an extra `log n` factor. Floyd-Warshall wins for plain APSP. The matrix view earns its keep because it is a general tool: other path problems become the same product with a different pair of operations, such as `max` and `+` for longest paths in an acyclic graph, or `or` and `and` for [[cs/dsa/transitive-closure|reachability]].

## Related Notes

- [[cs/dsa/all-pairs-shortest-paths|All-Pairs Shortest Paths]]
- [[cs/dsa/floyd-warshall|Floyd-Warshall]]
- [[cs/dsa/transitive-closure|Transitive Closure]]
- [[cs/dsa/adjacency-matrix|Adjacency Matrix]]
- [[cs/dsa/dynamic-programming|Dynamic Programming]]
- [[cs/dsa/recurrence-relations|Recurrence Relations]]
- [[cs/math/matrices-and-linear-transformations|Matrices and Linear Transformations]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 19: Shortest Paths III (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/73130e7e79d3ba645da93604e084d436_lec19.pdf . Backs the definition of `d(m)` as the shortest path using at most `m` edges, the recurrence `min over k` of the previous power plus an edge weight, the mapping of `+` to `min` and `·` to `+`, the identity matrix with 0 on the diagonal and `∞` elsewhere, associativity and the closed semiring, `Θ(n⁴)` for `n - 1` products, repeated squaring with `⌈lg(n-1)⌉` squarings and `Θ(n³ lg n)`, the note that `A^(n-1) = A^n = A^(n+1)`, and the diagonal check for negative-weight cycles in `O(n)` extra time.
- Jeff Erickson, Algorithms, Chapter 9: All-Pairs Shortest Paths. https://jeffe.cs.illinois.edu/teaching/algorithms/book/09-apsp.pdf . Backs the doubling recurrence, the fact that `dist(u, v, ℓ)` is the true distance for all `ℓ ≥ V - 1` so a power of two up to `2^⌈lg V⌉` suffices, the `O(V³ log V)` bound, the link to exponentiation by repeated squaring, and the statement that faster matrix multiplication algorithms use subtraction while min has no inverse.
- Strassen algorithm, Wikipedia. https://en.wikipedia.org/wiki/Strassen_algorithm . Backs the statement that Strassen's algorithm works for any ring such as plus/multiply but not all semirings, the note that the naive algorithm still works for semirings such as min-plus, and the `O(n^2.807)` exponent `log₂ 7`.
- Min-plus matrix multiplication, Wikipedia. https://en.wikipedia.org/wiki/Min-plus_matrix_multiplication . Backs the definition of the min-plus (distance) product as `c[i][j]` equal to the minimum over `k` of `a[i][k] + b[k][j]`, and its description as standard matrix multiplication over the tropical semiring in the min convention.
- Tropical semiring, Wikipedia. https://en.wikipedia.org/wiki/Tropical_semiring . Backs the definition of the min-plus semiring as the reals with `+∞`, with minimum as addition and ordinary addition as multiplication, the identities `+∞` for addition and `0` for multiplication, and the idempotence of tropical addition.
