---
title: Difference Constraints
description: Solving a system of inequalities of the form xj - xi ≤ b by turning it into a graph and running a shortest path algorithm, where a negative cycle means no solution exists.
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-10-12
updated:
aliases:
  - Systems of Difference Constraints
  - Constraint Graph
---

## Overview

Suppose you have a pile of rules that each compare two unknowns: task B starts at most 4 hours after task A, C starts at least 1 hour before B, and so on. Each rule bounds a difference, `xj - xi ≤ b`. The question is whether any assignment of values satisfies all of them at once, and if so, what one looks like.

This looks like algebra and turns out to be a graph problem. Each rule becomes one weighted edge, and shortest path distances in that graph are a solution. The reason it works is that the rule `xj - xi ≤ b` and the shortest path fact "`v` is no farther than `u` plus the edge between them" are the same inequality.

> [!note] The idea
> Build a **constraint graph**: one vertex per unknown, an edge `vi → vj` of weight `b` for every constraint `xj - xi ≤ b`, plus a source `v0` with a zero-weight edge to every vertex. If the graph has no negative cycle, setting each `xi` to the shortest distance from `v0` to `vi` satisfies every constraint. If it has a negative cycle, the system has no solution.

## From constraints to a graph

A system of difference constraints is a special case of [[cs/math/linear-programming-and-duality|linear programming]] with no objective, only feasibility. Written as `Ax ≤ b`, every row of `A` has exactly one `1`, one `-1`, and zeros everywhere else. With `m` constraints on `n` unknowns, `A` is `m × n`.

The translation is mechanical:

1. One vertex `vi` for each unknown `xi`.
2. For each constraint `xj - xi ≤ b`, one edge **from `vi` to `vj`** with weight `b`. The edge leaves the subtracted variable.
3. One extra vertex `v0` with an edge of weight 0 to every other vertex.

The result has `n + 1` vertices and `m + n` edges. The source `v0` exists so that every vertex is reachable. No edge enters it, so it cannot be part of any cycle and adding it changes nothing about which cycles exist.

## Why shortest paths solve it

Let `δ(v)` be the shortest distance from `v0` to `v`. For any edge `vi → vj` of weight `b`, shortest paths obey the triangle inequality:

```
δ(vj) ≤ δ(vi) + b
```

Move one term across and it reads `δ(vj) - δ(vi) ≤ b`, which is the original constraint with `xi = δ(vi)` and `xj = δ(vj)`. Every constraint is an edge, every edge satisfies the triangle inequality, so the distances satisfy every constraint.

## Why a negative cycle means no solution

Take a cycle `v1 → v2 → ... → vk → v1` in the constraint graph. Each edge is a constraint:

```
x2 - x1 ≤ w12
x3 - x2 ≤ w23
   ...
x1 - xk ≤ wk1
```

Add them all up. On the left, every variable appears once with a plus and once with a minus, so the sum is 0. On the right is the total weight of the cycle. The system therefore demands `0 ≤ weight of the cycle`. If that weight is negative, no values can satisfy it. A negative cycle is a chain of rules that contradicts itself.

That makes the two outcomes line up exactly with what [[cs/dsa/bellman-ford|Bellman-Ford]] returns. Distances come back: that is a solution. Negative cycle reported: there is none. [[cs/dsa/dijkstras-algorithm|Dijkstra]] is not an option here, because the bounds `b` are often negative and so are the edges.

> [!example] One feasible system, one broken one
> Constraints: `x2 - x1 ≤ 4`, `x3 - x2 ≤ -1`, `x3 - x1 ≤ 2`, `x1 - x3 ≤ 1`.
>
> Edges: `v1→v2` weight 4, `v2→v3` weight -1, `v1→v3` weight 2, `v3→v1` weight 1, plus `v0` to each of `v1, v2, v3` with weight 0.
>
> The two cycles are `v1→v3→v1` with weight 3 and `v1→v2→v3→v1` with weight 4. Both are positive, so a solution exists. Shortest distances from `v0`: `v1` is 0, `v2` is 0, and `v3` is -1 (through `v2`). So `x = (0, 0, -1)`.
>
> Check: `0 - 0 = 0 ≤ 4`. `-1 - 0 = -1 ≤ -1`. `-1 - 0 = -1 ≤ 2`. `0 - (-1) = 1 ≤ 1`. All four hold.
>
> Now tighten the last constraint to `x1 - x3 ≤ -4`. The cycle `v1→v2→v3→v1` weighs 4 - 1 - 4 = -1. Adding those three constraints gives `0 ≤ -1`, so the system has no solution, and Bellman-Ford reports the negative cycle.

## Solutions are never unique

If `x` is a solution, so is `x` with the same constant `d` added to every entry, because `(xj + d) - (xi + d)` is still `xj - xi`. Only the differences are constrained, so the whole solution can slide up or down freely. The shortest path method picks one particular solution out of that family: every value is at most 0, since `v0` reaches every vertex directly at cost 0, and among solutions with that property it is the one with the largest sum.

## Complexity

Running Bellman-Ford on `n + 1` vertices and `m + n` edges costs `O((n + 1)(m + n))`, which is `O(n² + nm)`. When there are at least as many constraints as unknowns this is `O(nm)`.

## Where it shows up

- **Scheduling.** "B starts at least 3 hours after A" is `xA - xB ≤ -3`. A set of timing rules with minimum and maximum gaps is a difference system, and a negative cycle is a schedule that cannot exist.
- **Circuit layout.** Compacting a chip layout means placing features as close as the minimum-separation rules allow, and each rule is a bound on the difference of two positions.
- **Model checking.** Checkers such as Uppaal represent sets of states as zones, which are regions bounded by constraints on single variables and on differences of two variables. They store each zone in a difference bound matrix.

## Pitfalls

> [!warning] Edge direction
> For `xj - xi ≤ b` the edge goes from `vi` to `vj`. Reversing it gives a different system and usually a wrong answer that still looks plausible.

> [!warning] Constraints in the wrong form
> Everything has to be rewritten as "difference ≤ constant" first. `xj - xi ≥ b` becomes `xi - xj ≤ -b`. An equality `xj - xi = b` becomes two constraints, one in each direction. A bound on a single variable, such as `xi ≤ 5`, is not a difference and needs a reference variable to compare against.

> [!warning] Forgetting the source
> Without `v0`, a vertex with no incoming edges is unreachable from wherever you start and ends up at infinity. The zero-weight edges are what guarantee every unknown gets a finite value.

## Related Notes

- [[cs/dsa/bellman-ford|Bellman-Ford]]
- [[cs/dsa/edge-relaxation|Edge Relaxation]]
- [[cs/dsa/shortest-paths-in-a-dag|Shortest Paths in a DAG]]
- [[cs/dsa/constraint-satisfaction-problems|Constraint Satisfaction Problems]]
- [[cs/math/linear-programming-and-duality|Linear Programming and Duality]]
- [[cs/dsa/graphs|Graphs]]

## Sources

- Erik Demaine and Charles Leiserson, MIT 6.046J Introduction to Algorithms, Lecture 18: Shortest Paths II (2005). https://ocw.mit.edu/courses/6-046j-introduction-to-algorithms-sma-5503-fall-2005/512c0e7956cecb119d5478dc30255901_lec18.pdf . Backs the definition of a system of difference constraints as linear programming in which each row of `A` has exactly one 1, one -1, and the rest zeros, the constraint graph mapping `xj - xi ≤ wij` to an edge from `vi` to `vj` of weight `wij`, the theorem that a negative-weight cycle makes the system unsatisfiable together with its proof by summing the constraints around the cycle, the converse theorem with its proof (add a source with a zero-weight edge to each vertex, assign `xi = δ(s, vi)`, and apply the triangle inequality), the `O(mn)` bound for solving `m` constraints on `n` variables with Bellman-Ford, the statement that Bellman-Ford maximizes the sum of the `xi` subject to the constraints and `xi ≤ 0`, and the application to VLSI layout compaction.
- Difference bound matrix, Wikipedia. https://en.wikipedia.org/wiki/Difference_bound_matrix . Backs the model checking application: a difference bound matrix is a data structure used in model checking to represent zones, a zone is defined by bounds on single variables and on the difference of two variables, and the structure is used in the Uppaal model checker.
