---
title: "CIRCUIT-SAT and SAT"
description: "A circuit becomes a Boolean formula by giving every wire a variable and writing each gate as an equivalence, which is how the first hard problem passes its hardness to SAT."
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
  - CIRCUIT-SAT
  - Circuit Satisfiability
  - CircuitSAT
  - SAT
  - Boolean Satisfiability
  - Circuit to Formula
---

## Overview

A Boolean circuit takes a row of 0/1 inputs, pushes them through AND, OR and NOT gates, and produces one output bit. Checking a circuit on one input setting is easy: evaluate the gates in order. Asking whether **any** input setting makes the output 1 is a different question, because a circuit with `n` inputs has `2^n` settings and no polynomial-time method for avoiding that search is known.

That question is **CIRCUIT-SAT**. Its formula cousin, **SAT**, asks whether a Boolean formula can be made true by some assignment to its variables. The step from one to the other is a short, mechanical translation, and it is the first link in a chain of [[cs/dsa/polynomial-time-reductions|reductions]] that ends at graph problems.

> [!note] The idea
> CIRCUIT-SAT is the starting problem of [[cs/dsa/np-completeness|NP-completeness]]: its hardness is established from the definition of NP, with no earlier hard problem to reduce from. To pass that hardness to SAT, give every wire its own variable and write each gate as an equivalence between its output wire and its inputs. Conjoin all those equivalences with the output variable. The formula is satisfiable exactly when the circuit is, and it is only a constant factor larger.

## The two problems

A **Boolean circuit** is a graph of gates joined by wires. Inputs enter on the left, each gate computes AND, OR or NOT of its incoming wires, and one wire leaves as the output. CIRCUIT-SAT asks: given a circuit, is there an input setting that makes the output 1?

A **Boolean formula** is built from variables with the connectives from [[cs/math/propositional-logic|propositional logic]]: AND (`∧`), OR (`∨`), NOT (`¬`), and the biconditional `↔`, which is true when both sides have the same value. SAT asks: given a formula, can its variables be assigned true or false so the whole formula is true?

Both are in [[cs/dsa/p-and-np|NP]]. A satisfying input is a short proof: evaluate the circuit or formula on it and see that the result is 1, which takes time linear in its size. The hard direction is the opposite one. Nobody has a short proof that a circuit is **not** satisfiable, short of checking every setting.

## Where CIRCUIT-SAT's hardness comes from

Every NP-completeness proof except one is a reduction from a problem already known to be hard. The exception is the first problem, whose hardness has to come from the definition of NP itself. That result is the Cook-Levin theorem: Stephen Cook proved it in 1971 and Leonid Levin independently in 1973. Cook's version is stated for SAT, and some textbooks state and prove it for circuits instead, which is why CIRCUIT-SAT is the first problem in this chain.

The idea of the proof is to take any problem in NP and any input, and build a Boolean expression that is satisfiable exactly when a polynomial-time verifier accepts some certificate for that input. The expression grows only polynomially with the number of steps the verifier takes. The proof is long and technical, so this note takes it as given: **CIRCUIT-SAT is NP-hard**, and together with membership in NP, NP-complete.

From here on, a new problem is shown NP-hard by reducing a known hard one **to** it. The arrow always points from the problem you know toward the problem you are proving.

## Turning a circuit into a formula

Take this circuit with inputs `x1, x2, x3`:

- gate 1 computes `w1 = x1 AND x2`
- gate 2 computes `w2 = NOT x3`
- gate 3 computes `out = w1 OR w2`, and `out` is the circuit's output.

Name every wire. Inputs already have names, and each gate's output wire gets a fresh variable, with the final one called `out`. Then write each gate as an equation saying the output wire equals the gate applied to its input wires:

```
φ = out
    ∧ (w1  ↔ (x1 ∧ x2))
    ∧ (w2  ↔ ¬x3)
    ∧ (out ↔ (w1 ∨ w2))
```

The lone `out` at the front says the circuit's output must be 1. The three equivalences force every wire to carry exactly the value the circuit would put there. A formula built this way has one variable and one equivalence per gate plus the lone `out` term, so it grows linearly with the circuit.

> [!example] The same answers, counted
> The circuit outputs 1 on five of its eight input settings. Writing `x1x2x3`, they are `000`, `100`, `010`, `110` and `111`. The formula `φ` has six variables, so 64 assignments, and exactly five satisfy it. Each one is an input setting from that list, extended by the only values `w1`, `w2` and `out` can take. For `111`, `w1 = 1`, `w2 = 0` and `out = 1`.
>
> The two problems have the same number of solutions here because each gate equation pins its output wire down once the inputs are chosen. Only the existence of a solution has to be preserved for the reduction to work, but this is a handy check.

## Why the formula is satisfiable exactly when the circuit is

The reduction needs two directions, and both are short.

**Circuit satisfiable implies formula satisfiable.** Take an input setting that makes the circuit output 1. Compute every gate. Assign each wire variable the value its wire carries. Every equivalence holds because it describes the gate that produced that value, and `out` is 1, so `φ` is true.

**Formula satisfiable implies circuit satisfiable.** Take a satisfying assignment of `φ` and look only at the input variables. The equivalences force each wire to have the value the circuit really computes from those inputs, step by step from the left. The leading `out` forces the last of those to be 1. So the circuit, run on those inputs, outputs 1.

Together these give the statement every reduction has to prove: a yes instance maps to a yes instance, and a no instance maps to a no instance. Because the translation is linear time, a fast SAT solver would give a fast CIRCUIT-SAT solver, so SAT is at least as hard. SAT is also in NP, so SAT is NP-complete.

## Why every wire gets a variable

The tempting shortcut is to write the circuit as one nested formula, substituting each gate's expression into the next. That works when every wire feeds exactly one gate. It fails when a wire feeds several, because a substituted wire has to be copied into every place it is used. If each gate in a chain uses the previous gate's output twice, the formula doubles at every step and becomes exponentially large. A reduction has to run in polynomial time, so the formula cannot be allowed to grow that way.

A variable per wire fixes it. The value of a wire is written once, in its own equivalence, and every gate that reads it just mentions the variable. The formula gets one short piece per gate however much the circuit fans out. This is also the idea behind the [[cs/dsa/three-cnf-sat|3-CNF conversion]].

## Pitfalls

> [!warning] The formula is not equivalent to the circuit, only equisatisfiable
> `φ` has more variables than the circuit has inputs, so it is a different function. What carries over is the yes or no answer to "can this ever be true?", not a truth table. Two formulas with that property are called **equisatisfiable**.

> [!warning] Drop the leading output variable and everything is satisfiable
> Without the lone `out`, the equivalences only say that each wire matches its gate. Any input setting satisfies them, because the wires can always take the values the gates give. For the circuit above, all eight input settings extend to a satisfying assignment. The leading `out` is what turns "this assignment describes the circuit" into "this assignment makes the circuit output 1."

> [!warning] The arrow goes from the known hard problem to the new one
> Reducing CIRCUIT-SAT to SAT shows SAT is hard. Reducing SAT to CIRCUIT-SAT would only show that CIRCUIT-SAT is no harder than SAT, and that would prove nothing about hardness.

> [!warning] Hardness is about the worst case
> Finding values that satisfy a set of constraints is the shape of a [[cs/dsa/constraint-satisfaction-problems|constraint satisfaction problem]], and SAT is that shape with only true and false values. NP-completeness says no polynomial-time method is known for all instances, which is a statement about the whole family and not about any one formula.

## What comes next

`φ` still has `↔` and nested connectives. [[cs/dsa/three-cnf-sat|3-CNF-SAT]] rewrites a formula like this one into a rigid shape: an AND of OR-clauses, each with exactly three literals. It does that without changing the yes or no answer, and it keeps the same running example. The rigid shape is what makes the later graph reductions to [[cs/dsa/clique-problem|clique]] and [[cs/dsa/vertex-cover|vertex cover]] possible. The gates themselves are the AND, OR and NOT operations of [[cs/math/boolean-algebra|Boolean algebra]].

## Related Notes

- [[cs/math/boolean-algebra|Boolean Algebra]]
- [[cs/math/propositional-logic|Propositional Logic]]
- [[cs/dsa/constraint-satisfaction-problems|Constraint Satisfaction Problems]]
- [[cs/dsa/three-cnf-sat|3-CNF-SAT]]
- [[cs/dsa/p-and-np|P and NP]]
- [[cs/dsa/np-completeness|NP-Completeness]]
- [[cs/dsa/polynomial-time-reductions|Polynomial-Time Reductions]]
- [[cs/dsa/clique-problem|Clique Problem]]
- [[cs/dsa/vertex-cover|Vertex Cover]]

## Sources

- Jeff Erickson, Algorithms, Chapter 12: NP-Hardness. https://jeffe.cs.illinois.edu/teaching/algorithms/book/12-nphard.pdf . Backs the circuit satisfiability definition and that checking one input takes linear time, CIRCUIT-SAT being in NP via the input as a certificate, the Cook-Levin theorem that circuit satisfiability is NP-hard (stated without proof) as the starting point for reductions, the circuit-to-formula construction with a new variable per wire and one equation per gate followed by the output variable, the two-direction correctness argument, and the linear time and size of the translation.
- Circuit satisfiability problem, Wikipedia. https://en.wikipedia.org/wiki/Circuit_satisfiability . Backs the definition, NP-completeness of CircuitSAT, and the verification argument for membership in NP.
- Cook-Levin theorem, Wikipedia. https://en.wikipedia.org/wiki/Cook%E2%80%93Levin_theorem . Backs the statement that SAT is NP-complete, the proof idea of an expression satisfiable exactly when a polynomial-time machine accepts, its polynomial size, and the attributions to Cook (1971) and Levin (1973).
- Boolean satisfiability problem, Wikipedia. https://en.wikipedia.org/wiki/Boolean_satisfiability_problem . Backs the definition of SAT and the Cook and Levin attributions.
