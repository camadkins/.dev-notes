---
title: Garbage Collection as Graph Reachability
description: "A tracing collector is a graph search from the roots. Live means reachable, marking is a DFS or BFS over the object graph, and tri-color marking is the traversal invariant made explicit so the search can run while the program changes the graph."
draft: false
comments: true
tags:
  - cs
  - pl
  - algorithms
date: 2026-12-02
updated:
aliases: []
---

A running program holds objects that point to other objects. Draw each object as a vertex and each pointer as a directed edge and you have a [[cs/dsa/graphs|graph]], and Go's own documentation says as much: "objects and pointers to other objects form the object graph." The collector's whole job is to decide which vertices the program can still get to. Everything else is free memory, and deciding that is a graph search with a particular starting set.

> [!note] The idea
> A tracing garbage collector is a [[cs/dsa/graph-traversals-bfs-dfs|graph traversal]] started from the **roots**. An object is **live** if some path of pointers leads to it from a root, so marking is a DFS or BFS that visits every reachable vertex once. **Tri-color marking** is that traversal with its bookkeeping written down as three sets, white, grey and black, and the single invariant "no black object points to a white one." That invariant is what makes it possible to keep searching while the program is still rewriting the graph.

## Roots, and what "live" means

A graph search needs a starting set. For a collector it is the roots: objects "assumed to be reachable," typically whatever the call stack and global variables point at. Go's guide gives the same two examples, local variables and global variables, and calls the act of walking the graph from them *scanning*. An object is then *reachable* if it is referenced by a root or by another reachable object, which is the transitive closure of the root set under "points to."

The collector never asks whether the program will actually use an object again. That question is undecidable in general, so reachability stands in for it. This is a deliberate overestimate: an object that is reachable but never touched again survives, which is why a forgotten reference in a long-lived map is a memory leak even in a garbage-collected language. The related note on [[cs/pl/garbage-collection-concepts|garbage collection concepts]] covers that gap, and the [[cs/pl/gc-algorithms-mark-sweep-copying-generational|algorithms note]] covers what the collector does with the answer. This note stays on the search itself.

## Marking is the search you already know

The simplest collector is mark and sweep. Marking traverses from the roots and flags everything it reaches. Sweeping then scans memory and frees every block that is not flagged. The mark phase is exactly the "visited" array from a depth-first or breadth-first search, stored as a bit in each object instead of a separate array. The cost matches too: one visit per reachable vertex and one look at each of its outgoing edges, so work proportional to the live objects and their pointers, not to the garbage.

Two consequences fall straight out of the graph view.

**Cycles are free.** A visited flag stops the search from looping, so a ring of objects that point at each other but have no path from a root is never marked and gets reclaimed. A scheme that frees an object when its incoming-pointer count hits zero would keep that ring forever. Reachability asks whether a path from a root exists, which is a different question from whether anything points here.

**Garbage can point at live objects.** An unreachable object may hold pointers into the live graph. The search never follows edges out of unvisited vertices, so those edges are ignored, and freeing the garbage does not disturb anything live.

## Tri-color marking is the invariant, written down

A plain visited flag has two states, which hides the fact that a traversal has three: not found yet, found but not yet expanded, and fully expanded. A DFS keeps the middle group on its stack and a BFS keeps it in its queue. Tri-color marking gives each group a name:

- **White:** not reached yet. When the search ends, whatever is still white is garbage.
- **Grey:** reached, but its outgoing pointers have not all been followed.
- **Black:** reached and fully scanned. Everything it points to is at least grey.

The loop is the generic graph search. Take a grey object, turn each white object it references grey, then turn it black. Repeat until nothing is grey. Objects move only white to grey to black, and the grey set is the frontier of the search. Choosing the grey object by last-in-first-out gives DFS and first-in-first-out gives BFS, and either order is correct.

The invariant to hold on to is that **no black object references a white one.** Black means finished, so a finished vertex pointing at an undiscovered one would mean the search had missed an edge. At the start, with every object white and the roots shaded grey, it holds trivially. Each step preserves it, because an object only turns black after all of its white targets have turned grey. When the grey set empties, the invariant says every object reachable from a root has been reached. That is a correctness proof of the traversal, and it has the shape of any [[cs/dsa/loop-invariant|loop invariant]] argument: a property true before the loop, kept true by every step, and strong enough at the end to give the result.

> [!example] Trace it by hand
> Seven objects, `A` to `G`. The trace takes grey objects in first-in-first-out order (oldest grey first), so it is a BFS, and each row's pick follows from the grey set in the row above. The roots point at `A` and `C`. The edges are `A -> B`, `B -> D`, `E -> F`, `F -> E`, `F -> A`, and `G -> G`. `C` and `D` have no outgoing pointers.
>
> | Step | Take | Shade grey | Grey set after | Black set after |
> |---|---|---|---|---|
> | 0 | (start) | `A`, `C` (roots) | `A`, `C` | none |
> | 1 | `A` | `B` | `C`, `B` | `A` |
> | 2 | `C` | none | `B` | `A`, `C` |
> | 3 | `B` | `D` | `D` | `A`, `C`, `B` |
> | 4 | `D` | none | none | `A`, `C`, `B`, `D` |
>
> The grey set is empty, so the scan is done. Four objects are black. Three are still white: `E`, `F` and `G`. `E` and `F` form a cycle, and `F` even points at the live object `A`, but nothing reachable points at either of them. `G` points only at itself. All three are garbage, so 3 of 7 objects, about 43 percent, are reclaimed. Check the invariant at every step: after step 1, `A` is black and its only target `B` is grey, never white.

## Where the analogy breaks: the graph moves

A textbook DFS assumes the graph holds still. A running program does not. A collector that stops the program for the whole mark phase can ignore this, but long pauses are the cost, and a concurrent collector wants to mark while the program (the *mutator*) keeps writing pointers. Go's collector does most of its work concurrently with the application to reduce latency, and Go's own guide lists "pointer writes requiring additional work while the GC is in the mark phase" among its latency costs.

Here is how the traversal goes wrong. Use the trace above, paused after step 1: `A` is black, `B` is grey, `D` is white and reachable only through `B`. The mutator now does two things. It copies the pointer to `D` into `A`, then it deletes the edge `B -> D`. The graph is still fine, since `D` is reachable from `A`. But `A` is black and will never be rescanned, and `B` no longer leads anywhere. `D` stays white, the search ends, and the sweep frees a live object. The mutator created exactly the edge the invariant forbids, a black object pointing at a white one.

The fix is to make the invariant something the program must maintain, which is the job of a **write barrier**: a small piece of code run on pointer writes during marking that shades the target grey (or otherwise restores the invariant). With the barrier, writing `D` into `A` turns `D` grey and the search will scan it. Go's collector uses one, and a talk by one of its designers says the write barrier "is responsible for ensuring that no reachable objects get lost during the tri-color operations" and "is on only during the GC."

The idea has a clear origin. Dijkstra, Lamport, Martin, Scholten and Steffens described on-the-fly collection in a 1975 note, with marking "described in terms of colours" and an invariant that during marking there is no edge from a black node to a white one. Their account is candid that the strict version was too strong to keep at a fine grain of interleaving, so they worked with weaker relations that allow one exception, the last edge placed by the program. The practical lesson is that the strict black-to-white rule is the clean statement, and real concurrent collectors choose which weaker or barrier-enforced form to maintain.

> [!warning] Reachability is not the whole story
> The traversal model covers marking. It leaves out what a collector does after marking (sweeping, copying, compacting), how it finds pointers inside objects (precise collectors know them, conservative ones treat any bit pattern as a possible pointer and can keep garbage alive), and special cases such as finalizers and weak references, which Go's guide treats as the one exception to "unreachable stays unreachable."

## Related Notes

- [[cs/pl/gc-algorithms-mark-sweep-copying-generational|GC Algorithms: Mark-Sweep, Copying, and Generational]] - what a collector does once marking has found the live set
- [[cs/pl/garbage-collection-concepts|Garbage Collection: Concepts]] - reachability against liveness and the tuning trade-offs
- [[cs/dsa/graph-traversals-bfs-dfs|Graph Traversals (BFS & DFS)]] - the search that marking is an instance of
- [[cs/dsa/graphs|Graphs]] - vertices, directed edges and paths, the vocabulary used here
- [[cs/dsa/loop-invariant|Loop Invariant]] - the technique behind the black-to-white proof

## Sources

- "Tracing garbage collection," Wikipedia. https://en.wikipedia.org/wiki/Tracing_garbage_collection . Backs reachability as being referenced by a variable or by a reachable object (the transitive closure), the roots as objects assumed reachable and typically referenced from the call stack and global variables, the naive mark and sweep description (mark traverses from the roots, sweep frees unmarked blocks), the tri-color sets and the loop of shading a grey object's white targets grey and then turning it black, the invariant that no black object references a white one, termination when the grey set is empty with the remaining white objects unreachable, the point that reachability only approximates what the program will use again, and precise versus conservative pointer identification.
- "A Guide to the Go Garbage Collector," go.dev. https://go.dev/doc/gc-guide . Backs the object graph wording, walking it from roots such as local and global variables and calling that scanning, Go using mark-sweep with a concurrent mark phase, reachable meaning discoverable by the scanning process, the exception for finalizers and weak pointers, and pointer writes requiring extra work during the mark phase as a latency cost.
- "Getting to Go: The Journey of Go's Garbage Collector," go.dev blog. https://go.dev/blog/ismmkeynote . Backs Go choosing a tri-color concurrent algorithm, the write barrier being on only during the GC, and the write barrier ensuring that no reachable objects get lost during the tri-color operations.
- Dijkstra, Lamport, Martin, Scholten and Steffens, "On-the-fly garbage collection: an exercise in cooperation" (EWD 520, 20 October 1975), transcription at the University of Texas. https://www.cs.utexas.edu/~EWD/transcriptions/EWD05xx/EWD520.html . Backs the on-the-fly collector running alongside the computation, marking described in terms of white, grey and black, the invariant that during marking there is no edge from a black node to a white one, and the admission that this was too strong at a finer interleaving, leading to weaker relations that allow the last edge placed by the program to lead from black to white.
