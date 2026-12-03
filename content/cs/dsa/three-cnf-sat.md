---
title: "3-CNF-SAT"
description: "Any Boolean formula can be rewritten as an AND of clauses with exactly three literals each, using fresh variables so that the yes or no answer never changes."
draft: false
comments: true
tags:
  - cs
  - dsa
  - complexity
  - np-completeness
date: 2026-12-03
updated:
aliases:
  - 3-CNF-SAT
  - 3-SAT
  - 3SAT
  - 3-CNF
  - Three-CNF Satisfiability
  - SAT to 3-CNF-SAT
---

## Overview

A general SAT formula can nest connectives as deeply as it likes, which makes it awkward to build anything from. **3-CNF-SAT** keeps the same question (can the variables be set to make the formula true?) but restricts the shape. The formula must be an AND of clauses, and every clause must be an OR of exactly three literals. That rigid form is much easier to turn into other problems, and it costs nothing in hardness: 3-CNF-SAT is NP-complete.

> [!note] The idea
> Any formula can be rewritten into 3-CNF by introducing new variables, and the result is **equisatisfiable** with the original: satisfiable exactly when the original is, though not logically equivalent to it. The rewrite works clause by clause. A short clause is padded up to three literals with a dummy variable that appears in both polarities. A long clause is chopped into a chain of three-literal clauses linked by fresh variables. Each gadget is local, so the formula grows only by a constant factor.

## The vocabulary

A **literal** is a variable or its negation: `x` and `¬x` are the two literals of the variable `x`. A **clause** is an OR of literals. A formula is in **conjunctive normal form (CNF)** when it is an AND of clauses. It is in **3-CNF** when every clause has exactly three literals.

The unit is the literal, not the variable. The clause `(x1 ∨ ¬x1 ∨ ¬x2)` is a legal 3-CNF clause even though it mentions only two variables, because it has three literals. Some authors allow *at most* three literals per clause, and the two versions have the same complexity, because a shorter clause can always be padded up to three. The version with exactly three is the one that later reductions count on.

3-CNF-SAT is in NP for the same reason as SAT: an assignment is a short proof that can be checked clause by clause.

## Starting from a nested formula

A formula that never was a circuit gets the same treatment, because its parse tree is a circuit. Draw the tree of operators, give every operator's result its own variable, and write one equivalence per operator, as in the wire-per-variable construction from [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]. Take `ψ = ¬(a ∨ b) ∨ c`. It has three operators: `y1` for `a ∨ b`, `y2` for `¬y1`, and `y3` for `y2 ∨ c`, the root. Then

```
ψ' = y3 ∧ (y1 ↔ (a ∨ b)) ∧ (y2 ↔ ¬y1) ∧ (y3 ↔ (y2 ∨ c))
```

and `ψ'` has exactly the shape of the circuit formula, one equivalence per operator and the root variable on its own. The sections below turn it into 3-CNF. The result has 18 clauses over the variables `a, b, c, y1, y2, y3, p, q`. Of its 256 assignments, 20 satisfy it, and they project onto the same five settings of `a, b, c` that satisfy `ψ`: `000`, `001`, `011`, `101`, `111`.

## From gates to clauses

The formula `φ` from [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]] has pieces that are equivalences like `w1 ↔ (x1 ∧ x2)`. Each of those has a small CNF equivalent, because each involves one gate and three variables at most. With `a` for the output wire and `b`, `c` for the inputs:

```
a ↔ (b ∧ c)   becomes   (¬a ∨ b) ∧ (¬a ∨ c) ∧ (a ∨ ¬b ∨ ¬c)
a ↔ (b ∨ c)   becomes   (a ∨ ¬b) ∧ (a ∨ ¬c) ∧ (¬a ∨ b ∨ c)
a ↔ ¬b        becomes   (a ∨ b) ∧ (¬a ∨ ¬b)
```

Read the AND line as three facts. If `a` is true then `b` must be true, and so must `c`. If `b` and `c` are both true then `a` must be true. Those cover every row of the truth table for `a ↔ (b ∧ c)`. Unlike the later steps, these three formulas are **equivalent** to the equivalence they replace, because they add no variables. The result of this stage is a CNF formula with clauses of one, two or three literals.

For the running example from [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]], with the unit clause `(out)` kept as is:

```
(out)
(¬w1 ∨ x1) ∧ (¬w1 ∨ x2) ∧ (w1 ∨ ¬x1 ∨ ¬x2)
(w2 ∨ x3) ∧ (¬w2 ∨ ¬x3)
(out ∨ ¬w1) ∧ (out ∨ ¬w2) ∧ (¬out ∨ w1 ∨ w2)
```

That is nine clauses: one with one literal, six with two, two with three.

## Padding short clauses

Every clause must now have exactly three literals. Introduce two new variables, `p` and `q`, and use them as dummies.

A two-literal clause `(a ∨ b)` becomes two clauses:

```
(a ∨ b ∨ p) ∧ (a ∨ b ∨ ¬p)
```

If `a ∨ b` is true, both clauses hold whatever `p` is. If `a ∨ b` is false, then one of the two clauses has all three literals false, because `p` and `¬p` cannot both be true. So the pair is true exactly when `a ∨ b` is. A one-literal clause `(a)` needs both dummies, in all four sign combinations:

```
(a ∨ p ∨ q) ∧ (a ∨ p ∨ ¬q) ∧ (a ∨ ¬p ∨ q) ∧ (a ∨ ¬p ∨ ¬q)
```

Whichever way `p` and `q` are set, exactly one of the four clauses has `p` and `q` both false, and that clause forces `a`. One shared pair `p`, `q` can serve every clause in the formula. Fresh variables for each clause also work, and they are the usual choice in textbook presentations.

Another way to pad is to repeat a literal, as in `(a ∨ b ∨ b)`. That also keeps the answer the same and adds no variables.

## Splitting long clauses

A formula that starts as CNF can have clauses with more than three literals. Break a clause of `n` literals into a chain of `n - 2` clauses, linking them with fresh variables that appear nowhere else. For five literals:

```
(l1 ∨ l2 ∨ l3 ∨ l4 ∨ l5)
   becomes
(l1 ∨ l2 ∨ s1) ∧ (¬s1 ∨ l3 ∨ s2) ∧ (¬s2 ∨ l4 ∨ l5)
```

Think of `s1` as a promise: "the rest of the clause will supply a true literal." If any `l_i` is true, set the link variables so every clause in the chain is satisfied. If `l1` or `l2` is true, set `s1` and `s2` false, and the second and third clauses hold because `¬s1` and `¬s2` are true. If `l3` is true, set `s1` true and `s2` false. If `l4` or `l5` is true, set `s1` and `s2` both true. Going the other way, if all five `l` are false, the first clause forces `s1`, the second then forces `s2`, and the third has nothing left to satisfy it. So the chain is satisfiable exactly when the original clause is.

The three pieces (gate to clauses, padding, splitting), preceded by the parse-tree step for a formula that did not start as a circuit, turn any formula into 3-CNF.

## A worked example, counted

> [!example] The running circuit in 3-CNF
> Apply the padding to the nine clauses above. The unit clause becomes four clauses, each of the six two-literal clauses becomes two, and the two clauses that already have three literals stay. That makes 4 + 12 + 2 = 18 clauses, each with exactly three literals:
>
> ```
> (out ∨ p ∨ q) (out ∨ p ∨ ¬q) (out ∨ ¬p ∨ q) (out ∨ ¬p ∨ ¬q)
> (w1 ∨ ¬x1 ∨ ¬x2) (¬out ∨ w1 ∨ w2)
> (¬w1 ∨ x1 ∨ p) (¬w1 ∨ x1 ∨ ¬p)   (¬w1 ∨ x2 ∨ p) (¬w1 ∨ x2 ∨ ¬p)
> (w2 ∨ x3 ∨ p)  (w2 ∨ x3 ∨ ¬p)    (¬w2 ∨ ¬x3 ∨ p) (¬w2 ∨ ¬x3 ∨ ¬p)
> (out ∨ ¬w1 ∨ p) (out ∨ ¬w1 ∨ ¬p) (out ∨ ¬w2 ∨ p) (out ∨ ¬w2 ∨ ¬p)
> ```
>
> The formula now has eight variables, `x1, x2, x3, w1, w2, out, p, q`, so 256 assignments. Exactly 20 satisfy it. Looking only at `x1 x2 x3`, those 20 collapse to the same five input settings as before (`000`, `100`, `010`, `110`, `111`), each paired with all four settings of `p` and `q`. The dummies change how many satisfying assignments there are, and they have no effect on which inputs work.

## Why exactly three is the right size

Deciding whether a 2-CNF formula (at most two literals per clause) is satisfiable can be done in polynomial time. So the clause size cannot be pushed down to two and keep the hardness, unless P equals NP. Three is the smallest clause size where the problem stays NP-complete.

The cost of the conversion is also small. Padding multiplies the clause count by at most four. Splitting a clause of `n` literals gives `n - 2` clauses of three literals, and a formula split this way comes out at most three times as long. So the reduction runs in polynomial time, and a polynomial-time 3-CNF-SAT solver would give a polynomial-time SAT solver. SAT is NP-hard, so 3-CNF-SAT is as well.

Solving a 3-CNF formula directly is a search problem. [[cs/dsa/backtracking-algorithms|Backtracking]] sets one variable at a time and abandons a branch the moment some clause has all three literals false. That cuts off branches early, and the worst case still tries exponentially many assignments in the number of variables.

## Pitfalls

> [!warning] Three literals, not three variables
> A clause can repeat a variable, and padding with a repeated literal does exactly that. Treating "3" as "three different variables" makes valid formulas look malformed.

> [!warning] Equisatisfiable is weaker than equivalent
> After padding and splitting, the new formula uses variables the old one did not have, so the two have different truth tables. Only the answer to "is it satisfiable?" is preserved. A satisfying assignment for the 3-CNF formula, with the new variables dropped, satisfies the original, and each satisfying assignment of the original can be extended to one of the new.

> [!warning] Padding a clause needs both polarities
> Adding a single dummy `p` to `(a ∨ b)`, as in `(a ∨ b ∨ p)`, lets `p` rescue the clause when `a` and `b` are both false. The pair `p` and `¬p` closes that hole.

## Where it leads

The clause count `m` and the three-literals-each shape are what the graph reduction in [[cs/dsa/clique-problem|the clique problem]] reads off directly: one graph vertex for each literal in each clause, and a target clique size equal to `m`. After that, [[cs/dsa/vertex-cover|vertex cover]] follows from the complement graph. Reasoning about satisfying assignments also uses the AND, OR and NOT rules from [[cs/math/boolean-algebra|Boolean algebra]], and the equivalences above are a short application of them and of the truth tables from [[cs/math/propositional-logic|propositional logic]].

## Related Notes

- [[cs/math/propositional-logic|Propositional Logic]]
- [[cs/math/boolean-algebra|Boolean Algebra]]
- [[cs/dsa/backtracking-algorithms|Backtracking Algorithms]]
- [[cs/dsa/circuit-sat-and-sat|CIRCUIT-SAT and SAT]]
- [[cs/dsa/clique-problem|Clique Problem]]
- [[cs/dsa/vertex-cover|Vertex Cover]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/p-and-np|P and NP]]

## Sources

- Boolean satisfiability problem, Wikipedia. https://en.wikipedia.org/wiki/Boolean_satisfiability_problem . Backs the definitions of literal, clause and CNF, 3-SAT being NP-complete, 2-SAT being solvable in polynomial time, the clause-splitting chain of `n - 2` three-literal clauses with fresh variables, equisatisfiable rather than logically equivalent, the growth of at most three times the original length, and padding shorter clauses with repeated literals so that the exactly-three and at-most-three versions have the same complexity.
- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the three gate-to-clause templates for AND, OR and NOT, expanding a two-literal clause into two three-literal clauses and a one-literal clause into four with new variables, and the correctness argument that satisfying assignments transfer in both directions by assigning or ignoring the new variables.
- Tseytin transformation, Wikipedia. https://en.wikipedia.org/wiki/Tseytin_transformation . Backs the new variable per gate, the clauses for AND, OR and NOT gates, equisatisfiability, and size linear in the circuit.
- Karp's 21 NP-complete problems, Wikipedia. https://en.wikipedia.org/wiki/Karp%27s_21_NP-complete_problems . Backs the at-most-three-literals variant of satisfiability appearing in Karp's list as equivalent to 3-SAT.
