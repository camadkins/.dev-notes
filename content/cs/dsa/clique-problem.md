---
title: "Clique Problem"
description: "Reading a 3-CNF formula as a graph, where each vertex is one choice of literal in one clause and a clique is a set of choices that never contradict."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
  - np-completeness
  - graphs
date: 2026-12-03
updated:
aliases:
  - Clique
  - CLIQUE
  - k-Clique
  - 3-CNF-SAT to CLIQUE
  - Maximum Clique
---

## Overview

A **clique** in a graph is a set of vertices in which every two are joined by an edge: a complete subgraph. **CLIQUE** asks, for a graph and a number `k`, whether the graph contains a clique with `k` vertices. A triangle is a 3-clique, and a single edge is a 2-clique.

This looks like a problem about graphs and nothing else, which is what makes the proof that it is NP-complete interesting. There is a way to read a [[cs/dsa/three-cnf-sat|3-CNF formula]] as a graph so that satisfying the formula and finding a clique are the same task.

> [!note] The idea
> Make one vertex for every literal in every clause. Join two vertices with an edge when their literals are in **different** clauses and are not each other's negation. A vertex means "satisfy this clause with this literal," an edge means "these two choices can both be true," and a clique means "a set of choices that all agree." A formula with `m` clauses is satisfiable exactly when its graph has a clique of size `m`, one choice per clause.

## The problem and why it is in NP

Given a graph and `k`, a proposed clique is a list of `k` vertices. Checking it means testing the `k(k-1)/2` pairs for edges, which is polynomial time. So CLIQUE is in [[cs/dsa/p-and-np|NP]]. The hard part is the other direction: no polynomial-time method is known for finding one, and trying all subsets of size `k` grows too fast ([[cs/dsa/combinatorial-explosion|combinatorial explosion]]).

CLIQUE was among the 21 problems Richard Karp showed NP-complete in 1972, and the reduction below, from satisfiability, is the one he used. The optimization form, finding the largest clique, is therefore NP-hard as well. For the definitions of vertices, edges and complete subgraphs, see [[cs/math/graph-theory|graph theory]] and [[cs/dsa/graphs|graphs]].

## The construction

Start with a 3-CNF formula `φ` with `m` clauses `C1, ..., Cm`. Build a graph `G`:

1. **Vertices.** For each position in each clause, add one vertex labeled with that literal and remembering its clause. A clause with three literals gives three vertices, so `G` has `3m` vertices.
2. **Edges.** Join two vertices when they come from different clauses and their literals are not complements (`x` and `¬x`).
3. **Target.** Ask whether `G` has a clique of size `k = m`.

Two things about the rules are easy to get wrong, so state them directly. There is **no edge inside a clause**, so a clique can use at most one vertex per clause. And there **is** an edge between the same literal in two different clauses, because two uses of `x` do not contradict each other.

> [!example] A formula with three clauses
> Let `φ = (x1 ∨ x2 ∨ ¬x3) ∧ (¬x1 ∨ x2 ∨ x3) ∧ (¬x2 ∨ ¬x3 ∨ x1)`. Number the vertices clause by clause:
>
> | Vertex | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
> | ------ | - | - | - | - | - | - | - | - | - |
> | Literal | x1 | x2 | ¬x3 | ¬x1 | x2 | x3 | ¬x2 | ¬x3 | x1 |
> | Clause | C1 | C1 | C1 | C2 | C2 | C2 | C3 | C3 | C3 |
>
> There are 9 vertices and 36 possible pairs. Nine pairs sit inside a clause (such as 1-2 and 4-6) and get no edge. Six pairs join complementary literals and also get none: 1-4 (`x1`, `¬x1`), 4-9 (`¬x1`, `x1`), 2-7 (`x2`, `¬x2`), 5-7 (`x2`, `¬x2`), 3-6 (`¬x3`, `x3`) and 6-8 (`x3`, `¬x3`). That leaves 21 edges:
>
> `1-5 1-6 1-7 1-8 1-9 2-4 2-5 2-6 2-8 2-9 3-4 3-5 3-7 3-8 3-9 4-7 4-8 5-8 5-9 6-7 6-9`
>
> The target is `k = 3`. One 3-clique is `{1, 5, 8}`, the literals `x1` (clause 1), `x2` (clause 2) and `¬x3` (clause 3). Setting `x1 = 1`, `x2 = 1`, `x3 = 0` makes each of those literals true, so each clause has a true literal and `φ` is satisfied. Another is `{3, 4, 7}`, the literals `¬x3`, `¬x1` and `¬x2`, which gives `x1 = x2 = x3 = 0`.

## Why it works

**Satisfiable implies a clique of size `m`.** Take a satisfying assignment. Every clause has at least one true literal, so pick one true literal from each clause and take the corresponding `m` vertices. They are in different clauses, and no two are complements, because two literals that are both true cannot be `x` and `¬x`. So every pair is joined by an edge, and the `m` vertices form a clique.

**A clique of size `m` implies satisfiable.** Edges only join vertices from different clauses, so an `m`-clique has exactly one vertex in each of the `m` clauses. Set every chosen literal to true. That is consistent, since no two chosen literals are complements, so no variable is asked to be both true and false. Any variable no chosen literal mentions can be set arbitrarily. Every clause contains its chosen literal, so every clause is true.

Building the graph takes time polynomial in the size of the formula: `3m` vertices and at most `(3m choose 2)` edges to test. That is the full proof that satisfiability of 3-CNF formulas reduces to CLIQUE.

> [!example] Counting on the same graph
> A brute-force search of the nine-vertex graph finds 12 triangles and no 4-clique, which is expected, since a 4-clique would need two vertices in one clause. The formula has five satisfying assignments, written `x1x2x3`: `000`, `010`, `110`, `101` and `111`. More cliques than assignments is fine. The clique `{1, 5, 8}` fixes `x1 = 1`, `x2 = 1`, `x3 = 0`. The cliques `{2, 5, 8}` and `{3, 5, 8}` fix only `x2 = 1` and `x3 = 0` and leave `x1` free, so they fit both `010` and `110`. One assignment can come from several cliques. A clique is a *witness* that some assignment works, not a one-to-one copy of it.

## Where it gets subtle

> [!warning] The target is the number of clauses, not 3
> The "3" in 3-CNF is the clause size. The clique size is `m`, the number of clauses. The example above has three clauses, so its target is 3, and a formula with ten clauses needs a 10-clique. Mixing the two up is the most common slip when reading this reduction.

> [!warning] The edge rule is two-part
> An edge needs both "different clauses" and "not complementary." Dropping the first lets a clique pile up several literals from one clause, which proves nothing. Dropping the second lets a clique contain `x` and `¬x`, which is no assignment at all.

> [!warning] An unsatisfiable formula gives a graph with no `m`-clique
> Take `(x1 ∨ x1 ∨ x1) ∧ (¬x1 ∨ ¬x1 ∨ ¬x1)`. Every vertex in the first clause is `x1` and every vertex in the second is `¬x1`, so every cross-clause pair is complementary and the graph has six vertices and no edges. There is no 2-clique, which is the right answer, since no assignment makes both clauses true.

> [!warning] The reduction preserves a yes or no answer, nothing else
> It does not turn a clique into a unique assignment. The largest clique can never exceed `m`, because a clique takes at most one vertex per clause, so the only question the graph answers is whether the maximum reaches `m`.

## Clique, independent set and complements

The edge rule picks which choices agree, and the opposite rule picks which choices conflict. Taking the opposite of every edge gives the **complement graph** `Ḡ`: the same vertices, with an edge exactly where `G` has none. A clique in `G` is an independent set (no two vertices adjacent) in `Ḡ`, and the other way around. In the example, the 15 edges of `Ḡ` are the nine within-clause pairs and the six complementary pairs listed above.

That relationship is the whole next step. It turns "find `m` choices that agree" into "find the vertices left over when the choices are removed," and that is a covering problem: see [[cs/dsa/vertex-cover|vertex cover]].

## Related Notes

- [[cs/math/graph-theory|Graph Theory]]
- [[cs/dsa/graphs|Graphs]]
- [[cs/math/propositional-logic|Propositional Logic]]
- [[cs/dsa/three-cnf-sat|3-CNF-SAT]]
- [[cs/dsa/vertex-cover|Vertex Cover]]
- [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/p-and-np|P and NP]]
- [[cs/dsa/combinatorial-explosion|Combinatorial Explosion]]

## Sources

- Clique problem, Wikipedia. https://en.wikipedia.org/wiki/Clique_problem . Backs the definition of a clique as a complete subgraph, the k-clique decision problem, NP-completeness as one of Karp's 21 problems (1972), the optimization form being NP-hard, the reduction from satisfiability with a vertex per variable-or-negation in a clause, edges between compatible assignments in different clauses, `k` equal to the number of clauses, and a clique in a graph being an independent set in its complement.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the complement graph definition (same vertices, opposite edges) and a set being independent in a graph exactly when it is a clique in the complement.
- Karp's 21 NP-complete problems, Wikipedia. https://en.wikipedia.org/wiki/Karp%27s_21_NP-complete_problems . Backs Karp's 1972 paper and the nesting in which satisfiability leads to clique.
