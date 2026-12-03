---
title: The Scheduler as a Priority Queue
description: "Choosing what runs next is a data structure problem. Linux CFS kept runnable tasks in a red-black tree ordered by virtual runtime and ran the leftmost; EEVDF changed the ordering rule, and the machinery underneath is still a priority queue."
draft: false
comments: true
tags:
  - cs
  - systems
  - data-structures
date: 2026-12-02
updated:
aliases: []
---

Several tasks are ready and one core is free. The scheduler has to answer "who goes next" thousands of times a second, and the answer has to be cheap, because the time spent deciding is time not spent running anything. That requirement turns a policy question into a data structure question: how do you keep a changing set of candidates so that the best one is always quick to find?

> [!note] The idea
> A CPU scheduler is a [[cs/dsa/priority-queue|priority queue]] with preemption. The ready tasks are the items, a per-task number is the priority, and "pick the next task" is extract-min. Linux's CFS kept runnable tasks in a [[cs/dsa/rb-tree|red-black tree]] keyed by virtual runtime and ran the leftmost one. EEVDF, the scheduler that followed it, changed what the key means and which items may be chosen. It did not change the idea that the next task is the minimum under some ordering.

The [[cs/systems/process-scheduling-algorithms|scheduling algorithms]] note covers the named policies and the tension between them. This note picks one lens, the container that holds the ready tasks, and follows it through one real kernel.

## Every policy is a choice of key

Look at the classic policies as priority queues and the differences shrink to one line each. First come, first served keys on arrival time. Shortest job first keys on expected run length. Fixed priority keys on a rank someone assigned. Round robin is a plain FIFO [[cs/dsa/queue|queue]], which is a priority queue whose key is the time the task was put back. The interface never changes: insert a task, remove the best one. Only the comparison does.

That reframing also tells you what to look for in a real scheduler. Which number is the key, what updates it, and what structure makes extract-min fast?

## CFS: the key is virtual runtime

The kernel's CFS design document says the scheduler "basically models an 'ideal, precise multi-tasking CPU' on real hardware." An ideal CPU would run every task at once at equal speed. Real hardware "can run only a single task at once," so CFS tracks how far each task has fallen behind that ideal. It does this with a per-task value, `vruntime`, in nanoseconds. The document describes it as the task's actual runtime normalized to the number of running tasks.

Selection then needs one rule. The document says CFS "always tries to run the task with the smallest p->se.vruntime value (i.e., the task which executed least so far)." That is extract-min on `vruntime`.

The container is where the data structure shows up. "CFS maintains a time-ordered rbtree, where all runnable tasks are sorted by the p->se.vruntime key," and it "picks the 'leftmost' task from this tree and sticks to it." In a binary search tree the smallest key is the leftmost node, found by walking left from the root. A red-black tree keeps its height within `2 log2(n + 1)`, so that walk and every insert and removal stay logarithmic even if tasks arrive and leave in an adversarial order. A [[cs/dsa/binary-heap|binary heap]] would also give you the minimum, and the priority queue note lists balanced trees among the valid backings, trading a little constant factor for ordered traversal and a worst-case guarantee.

Either backing would work. What matters is the structural fact: runnable tasks sit in an ordered container, and the scheduler reads the minimum.

## Why the key moves, which is what preemption is

A textbook priority queue has keys that sit still until you change them on purpose. A scheduler's keys change because the task is running. While a task holds the CPU its `vruntime` grows, and at some point another task has the smaller value. At that moment the running task is no longer the minimum, and the scheduler has to put it back and take the new leftmost. That cycle is the whole of preemption in this model: run the minimum, let its key increase, re-insert, extract again.

> [!example] Three tasks, hand-run
> Take three tasks with equal weight and these starting values in milliseconds: A has `vruntime` 10, B has 12, C has 15. To keep the arithmetic readable, give each pick a 4 ms slice and assume `vruntime` grows by exactly the time run. (This is a simplification. The kernel normalizes runtime in a more involved way, and the slice length here is chosen for the example.)
>
> | Step | Tree, smallest first | Leftmost, so it runs | After 4 ms |
> | --- | --- | --- | --- |
> | 1 | A=10, B=12, C=15 | A | A=14 |
> | 2 | B=12, A=14, C=15 | B | B=16 |
> | 3 | A=14, C=15, B=16 | A | A=18 |
> | 4 | C=15, B=16, A=18 | C | C=19 |
> | 5 | B=16, A=18, C=19 | B | B=20 |
> | 6 | A=18, C=19, B=20 | A | A=22 |
>
> Afterward the values are C=19, B=20, A=22. Over 24 ms, A ran three times, B twice and C once, which looks uneven until you notice the starting gaps: A started 5 ms behind C in `vruntime` and spent the first runs catching up. The gaps between the three values have narrowed from 5 to 3. That is the fairness mechanism, a task that has received less than its share sorts to the left until it receives it. Redo step 4 yourself: why does C run there even though A ran most recently?

## EEVDF: a different key, a different rule

Linux began moving to EEVDF in version 6.6, and the kernel's CFS page notes that CFS "is making room for EEVDF." "Earliest Eligible Virtual Deadline First" comes from a scientific publication dating to 1995. Like CFS, it "tries to divide the available CPU time fairly among the processes that are contending for it," in the words of the LWN article that covered the proposal.

Two things change. First, the key. EEVDF works out each task's lag, the gap between the CPU time the task was entitled to and what it received. A task with positive lag is owed time and a task with negative lag has used more than its share. A task with negative lag is ineligible, but its lag shrinks as time passes, so there is a moment in the future when it reaches zero. That moment is the task's eligible time (for a task that is already eligible, it is now). Each task is given a virtual deadline equal to its time slice plus its eligible time, and the scheduler runs the task with the earliest one. With a 10 ms slice and an eligible time 20 ms away, the deadline is 30 ms away. Because a shorter slice gives a closer deadline, a task can ask for short slices to be served sooner, which the LWN article presents as the answer to CFS having no way for a process to express latency needs.

Second, the filter. Only eligible tasks, those with lag greater than or equal to zero, may be chosen. So the rule is no longer plain extract-min over everything. It is extract-min of the deadline over the subset that is eligible.

Compare this with the CFS version. The shape is the same: a set of runnable tasks, a number per task, and the scheduler picks the smallest under a rule. What moved is the number (virtual deadline, not `vruntime`) and a condition on which items can compete. The kernel source says where the container is. The tree stays sorted by deadline, and each node also records the smallest `vruntime` in its subtree, so the search can skip any subtree with no eligible task and still find the answer in O(log n) time. It is a red-black tree again, with extra bookkeeping to support the eligibility predicate.

## Where the analogy breaks

**Keys drift while an item is out.** Items in a heap stay put. Tasks that sleep come back with a history. The EEVDF page says lag handling for sleeping tasks is still being worked out, and that the current approach, deferred dequeue, leaves a sleeping task on the run queue while its lag decays so that a task cannot erase negative lag by sleeping briefly. A classic priority queue has no notion of an item's key changing because it left and returned.

**The queue is not the whole scheduler.** The container answers "who is best." It does not decide how long they run, how a new task's key is set, or what happens when a task blocks. Those are policy, and the examples above show they matter as much as the structure.

**Eligibility is a second condition.** Plain extract-min is a single comparison. Once a task can be best by deadline but ineligible, the structure has to support "smallest deadline among those passing a test," and a bare heap does not give you that cheaply. The kernel answers with a red-black tree augmented with each subtree's minimum `vruntime`, which lets the search prune ineligible subtrees.

> [!tip] Reading any scheduler
> Ask three questions. What is the key? What event changes it? What structure makes the minimum cheap? If you can answer those, you can read a new scheduler's design as a variation on a priority queue before you read its code.

## Related Notes

- [[cs/systems/process-scheduling-algorithms|Process Scheduling Algorithms]] - the named policies, each of which is a different key
- [[cs/dsa/priority-queue|Priority Queue]] - the interface, and the backings (heaps, balanced trees) that can sit behind it
- [[cs/dsa/rb-tree|Red-Black Tree]] - the structure CFS used, and the height bound that keeps it logarithmic
- [[cs/dsa/binary-heap|Binary Heap]] - the usual alternative backing for a priority queue
- [[cs/systems/context-switching|Context Switching]] - the cost paid each time the minimum changes
- [[cs/dsa/queue|Queue]] - round robin's container, a priority queue keyed on re-queue time

## Sources

- "CFS Scheduler," The Linux Kernel documentation. https://docs.kernel.org/scheduler/sched-design-CFS.html . Backs the "ideal, precise multi-tasking CPU" model, the per-task `p->se.vruntime` value in nanoseconds and its description as runtime normalized to the number of running tasks, the rule of running the task with the smallest `vruntime`, the time-ordered rbtree sorted by `vruntime`, picking the "leftmost" task, and the statement that CFS is making room for EEVDF.
- "EEVDF Scheduler," The Linux Kernel documentation. https://docs.kernel.org/scheduler/sched-eevdf.html . Backs the 1995 publication, the transition to EEVDF beginning in Linux 6.6, lag and its sign, picking tasks with lag greater than or equal to zero and the earliest virtual deadline, shorter slices requested through `sched_setattr()`, and the deferred dequeue approach for sleeping tasks and its status as still under discussion.
- Jonathan Corbet, "An EEVDF CPU scheduler for Linux," LWN.net, March 9, 2023. https://lwn.net/Articles/925371/ . Backs EEVDF dividing CPU time fairly like CFS, eligibility as non-negative lag, the eligible time, the virtual deadline as time slice plus eligible time, shorter slices giving closer deadlines, CFS lacking a way for processes to express latency requirements, and the eligible time as the future moment an ineligible process's lag reaches zero.
- The height bound of `2 log2(n + 1)` for red-black trees and the list of balanced trees as priority queue backings come from the garden's own [[cs/dsa/rb-tree|Red-Black Tree]] and [[cs/dsa/priority-queue|Priority Queue]] notes. The worked example's arithmetic is the selection rule applied six times to the starting values.
- `kernel/sched/fair.c`, Linux kernel source. https://github.com/torvalds/linux/blob/master/kernel/sched/fair.c . Backs the statement that EEVDF picks the eligible task with the earliest virtual deadline in O(log n) time using an augmented red-black tree that is sorted by deadline and stores each subtree's minimum `vruntime`, which allows pruning by eligibility.
