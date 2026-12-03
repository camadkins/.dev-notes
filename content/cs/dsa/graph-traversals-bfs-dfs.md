---
title: Graph Traversals
description: Systematic exploration of graphs using queues (BFS) and stacks/recursion (DFS); includes discovery/finish times, edge classification, and classic applications.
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

**Graph traversals** visit vertices and edges in a disciplined order to reveal structure. Two foundational methods dominate:

- **Breadth-First Search (BFS):** explores level by level using a **queue**; finds shortest paths in **unweighted** graphs.

- **Depth-First Search (DFS):** explores as far as possible along a branch using a **stack/recursion**; yields **discovery/finish times**, **edge classification**, **[[cs/languages/common/build-systems-and-dependency-management|topological order]]**, and **cycle cues**.


This note presents clear invariants, concise pseudocode, and "what to look for" when debugging or using traversals to solve problems.

## Motivation

Many graph problems reduce to "visit everything, but do it in a way that reveals structure."
Use **BFS** when distances in **edge count** matter (unweighted shortest paths, bipartite test). Use **DFS** when you need **reachability structure**, **topological order**, **cycle detection**, or to compute **components**.

## Definition and Formalism

Let a graph be `G = (V, E)` with vertices labeled `0..n-1`. Use `Adj[u]` for neighbors of `u`. We maintain:

- `visited[u]` (boolean) - whether `u` has been discovered.

- `parent[u]` - predecessor of `u` in the traversal tree/forest (`NIL` for roots).

- For DFS, **timestamps**: `d[u]` (discovery) and `f[u]` (finish), where strictly `d[u] < f[u]`.


**Invariants**

- BFS: When a vertex `u` is dequeued, all vertices at **smaller** distance from the source have already been fully processed. `dist[u]` never decreases.

- DFS: At any moment, the recursion stack corresponds to a **simple path** from the current root. For an edge `(u,v)`, the relation between `d[.]`, `f[.]` determines its classification.


## Algorithm Steps / Pseudocode

### Breadth-First Search (single source)

```pseudo
function BFS(Adj, s):
    for u in V:
        visited[u] = false
        parent[u]  = NIL
        dist[u]    = +infinity
    visited[s] = true
    parent[s]  = NIL
    dist[s]    = 0
    Q = empty queue
    ENQUEUE(Q, s)

    while Q not empty:
        u = DEQUEUE(Q)
        for v in Adj[u]:
            if not visited[v]:
                visited[v] = true
                parent[v]  = u
                dist[v]    = dist[u] + 1
                ENQUEUE(Q, v)
```

### Depth-First Search (full forest, recursive)

```pseudo
time = 0
for u in V:
    color[u] = WHITE    // WHITE=unseen, GRAY=in stack, BLACK=finished
    parent[u] = NIL

function DFS(V, Adj):
    for u in V:
        if color[u] == WHITE:
            DFS_VISIT(u)

function DFS_VISIT(u):
    color[u] = GRAY
    time = time + 1
    d[u] = time
    for v in Adj[u]:
        if color[v] == WHITE:
            parent[v] = u
            // (u,v) is a TREE edge
            DFS_VISIT(v)
        else if color[v] == GRAY:
            // (u,v) is a BACK edge (cycle cue in directed graphs)
        else:
            // color[v] == BLACK:
            // (u,v) is FORWARD or CROSS (depending on timestamps)
    color[u] = BLACK
    time = time + 1
    f[u] = time
```

> [!tip]
> Prefer **iterative DFS** when recursion depth may exceed the call stack. Use an explicit stack of `(u, iterator over Adj[u])` and simulate the "mark-on-entry / mark-on-exit" phases to record `d[u]` and `f[u]`.

## Example or Trace

Consider an undirected graph with edges `{(0,1),(0,2),(1,3),(2,3),(3,4)}`.

- **BFS from 0** discovers layers: `L0={0}`, `L1={1,2}`, `L2={3}`, `L3={4}`. `dist[4]=3` gives the **shortest hop count** path.

- **DFS from 0** might visit `0->1->3->2->4` depending on neighbor order. Timestamps (neighbors in increasing order):
    `d[0]=1,f[0]=10`, `d[1]=2,f[1]=9`, `d[3]=3,f[3]=8`, `d[2]=4,f[2]=5`, `d[4]=6,f[4]=7`.
    Tree edges: `(0,1),(1,3),(3,2),(3,4)`. The remaining edge `(0,2)` is a back edge from `2` to its ancestor `0`.


## Properties and Relationships

### BFS: Layered structure and shortest paths

- If edges are **unweighted**, `dist[u]` computed by BFS equals the **shortest path length** (#edges) from the source to `u`.

- `parent` pointers reconstruct a shortest path by walking from target back to source.


### DFS: Time-stamps and edge classification (directed graphs)

With discovery `d[u]` and finish `f[u]` times:

- **Tree edge:** first time you see a WHITE `v` from `u`.

- **Back edge:** to a GRAY ancestor (`d[v] < d[u] < f[u] < f[v]`), signals a **cycle** in directed graphs.

- **Forward edge:** to a BLACK descendant (`d[u] < d[v] < f[v] < f[u]`).

- **Cross edge:** to a vertex already finished when `u` was discovered (`f[v] < d[u]`). The reverse ordering `f[u] < d[v]` cannot occur for any edge `(u,v)`.


For **undirected** graphs, DFS edges are either **tree** or **back** (each undirected non-tree edge appears as two directed back edges).

## The Parenthesis Theorem

Every vertex gets an interval `[d[u], f[u]]` in a depth-first search. These intervals never partly overlap. The **parenthesis theorem** says that for any two vertices `u` and `v` of a directed or undirected graph, exactly one of three things holds:

1. The intervals `[d[u], f[u]]` and `[d[v], f[v]]` are disjoint, and neither vertex is a descendant of the other in the DFS forest.
2. The interval of `u` sits inside the interval of `v`, and `u` is a descendant of `v`.
3. The interval of `v` sits inside the interval of `u`, and `v` is a descendant of `u`.

A corollary reads ancestry straight from the numbers: `v` is a proper descendant of `u` exactly when `d[u] < d[v] < f[v] < f[u]`.

**The "(u" and "u)" trick.** Write `(u` at the moment `u` is discovered and `u)` at the moment it finishes. Reading the events in time order gives a string of properly nested parentheses, like `(p (q q) p)`. A pair that closes before another opens is case 1. A pair that opens and closes between another vertex's two marks is case 2 or 3. Two pairs can never cross, as in `(p (q p) q)`, which is why the string is always balanced.

The reason is the recursion. `u` is finished only after every call made inside `DFS_VISIT(u)` has returned. If `v` is discovered while `u` is still open, `v` is a descendant of `u` and must finish first, which puts its interval inside. If `v` is discovered after `u` has finished, its interval starts after `u`'s ends.

> [!example] One run, three cases
> Take a directed graph with edges `p->q`, `q->r`, `r->q`, `p->s`, `s->r`, `t->s`, with neighbors and the outer loop in alphabetical order. The search gives `p` 1/8, `q` 2/5, `r` 3/4, `s` 6/7, and `t` 9/10, and the parenthesis string is `(p (q (r r) q) (s s) p) (t t)`.
>
> - `q` and `r`: `[3, 4]` sits inside `[2, 5]`, so `r` is a descendant of `q`.
> - `q` and `s`: `[2, 5]` and `[6, 7]` are disjoint, so neither is a descendant of the other, though both are children of `p`.
> - `p` and `t`: `[1, 8]` and `[9, 10]` are disjoint, and they are roots of separate trees.

The edge types above follow from the same nesting. A forward or tree edge `(u, v)` has `v` nested inside `u`, a back edge has `u` nested inside `v`, and a cross edge has `v` finishing before `u` is discovered. Finish times also drive [[cs/dsa/strongly-connected-components|strongly connected components]]. For the clock bookkeeping, see [[cs/dsa/depth-first-search-algorithms|Depth-First Search (DFS)]].

## Implementation or Practical Context

### Connectivity and components

- **Undirected connectivity:** Run DFS/BFS from any unvisited vertex; each run finds **one connected component**. Count runs to count components.

- **Directed reachability:** From a source `s`, run BFS/DFS to get the set reachable from `s`. For **strongly connected components (SCCs)** in directed graphs, use **Kosaraju**, **Tarjan**, or **Gabow** (all DFS-based).


### Topological sort (DAGs)

- A **topological order** exists iff the directed graph is acyclic.

- Run DFS; the **reverse of finish times** (decreasing `f[u]`) yields a valid order.

- A back edge during DFS indicates **no** topological order (cycle present).


### Cycle detection

- **Directed:** any **back edge** implies a cycle.

- **Undirected:** treat a non-parent neighbor encountered during DFS as a back edge -> cycle exists.


### Bipartite test (unweighted, undirected)

- Run **BFS**; 2-color as you go (alternate colors by parity of `dist`).

- If an edge ever connects vertices of the **same color**, the graph is **[[cs/math/graph-theory|not bipartite]]** (odd cycle exists).


### Parent/visited invariants to debug

- BFS: when `u` is dequeued, all vertices with `dist < dist[u]` are already processed; any neighbor `v` discovered later must satisfy `dist[v]` in `{dist[u], dist[u]+1}` (depending on parallel edges/self-loops handling).

- DFS: exactly one of `{WHITE, GRAY, BLACK}` holds for each vertex at any time; the set of GRAY vertices is always a **stack path** from the root to the current `u`.


> [!tip]
> For reproducible traces, **fix neighbor iteration order** (e.g., sort `Adj[u]` once). Many "my output differs" issues in assignments stem from unspecified iteration order.

## Common Pitfalls or Edge Cases

> [!warning]
> **Forgetting to reset state.** Reusing arrays without reinitialization (visited/parent/color/times) corrupts results. Initialize on each run or encapsulate the traversal in a function that owns its state.

> [!warning]
> **Undirected back edges vs parent.** In undirected graphs, ignore the edge back to `parent[u]` when classifying; otherwise you'll falsely report cycles everywhere.

> [!warning]
> **Multiple components.** Calling BFS/DFS from a single source visits **only** that component. For full coverage, run a loop over all vertices and start a new search when `visited[u]==false`.

> [!warning]
> **Distances with weights.** BFS distances are shortest **hop counts** only for equal-weight edges. With nonnegative weights, use [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]; with negative edges, consider [[cs/dsa/bellman-ford|Bellman–Ford]] or [[cs/dsa/floyd-warshall|Floyd–Warshall Algorithm]] for all-pairs.

## Example: Lightweight BFS/DFS harness (for teaching)

```pseudo
function BFS_ALL_COMPONENTS(Adj):
    for u in V: visited[u] = false; parent[u] = NIL
    for s in V:
        if not visited[s]:
            BFS(Adj, s)   // from earlier
            // component boundary here

function DFS_TOPO(Adj):  // returns topological order or error on cycle
    for u in V: color[u]=WHITE; parent[u]=NIL
    order = empty list
    cycle_found = false
    function VISIT(u):
        color[u]=GRAY
        for v in Adj[u]:
            if color[v]==WHITE: parent[v]=u; VISIT(v)
            else if color[v]==GRAY: cycle_found=true
        color[u]=BLACK
        order.append(u)
    for u in V:
        if color[u]==WHITE: VISIT(u)
    if cycle_found: error "cycle"
    reverse(order); return order
```

## Summary

- **BFS** uses a **queue** to explore in **layers** and computes **unweighted shortest paths**.

- **DFS** uses **recursion/stack** to reveal **structure**: time-stamps, edge types, topological order, cycles, and components.

- Master the **invariants** (visited/parent/levels for BFS; WHITE/GRAY/BLACK and `d[u]/f[u]` for DFS) and you can derive solutions to many graph problems with small, reliable code.


## Related Notes

- [[cs/dsa/adjacency-list|Adjacency List]]

- [[cs/dsa/adjacency-matrix|Adjacency Matrix]]

- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]]

- [[cs/dsa/floyd-warshall|Floyd–Warshall Algorithm]]

- [[cs/dsa/residual-networks-and-augmenting-paths|Residual Networks and Augmenting Paths]]

## Sources

- Jeff Erickson, Algorithms, Chapter 6: Depth-First Search. https://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf . Backs the timestamp machinery and the edge classification exactly as stated here. It defines the three vertex states as new, active, and finished in terms of the clock against `d[.]` and `f[.]`, shows that the active vertices are precisely the ones on the recursion stack and therefore always form a directed path (the GRAY-is-a-stack-path invariant), and gives the four edge classes by interval nesting: tree and forward edges satisfy `d[u] < d[v] < f[v] < f[u]`, back edges satisfy `d[v] < d[u] < f[u] < f[v]` and imply a directed path from `v` back to `u`, and cross edges satisfy `f[v] < d[u]`. It is also the source for the correction made to the cross-edge bullet, since it states that the fourth ordering, `f[u] < d[v]`, is impossible. Finally it backs the topological-sort claim, that every DAG has a topological ordering and the reversal of any postordering is one, and that a graph can be tested for acyclicity in `O(V + E)` from a postordering.
- Jeff Erickson, Algorithms, Chapter 5: Basic Graph Algorithms. https://jeffe.cs.illinois.edu/teaching/algorithms/book/05-graphs.pdf . Backs the framing that BFS and DFS are one traversal with two container choices, a queue giving breadth-first and a stack giving depth-first, and it supplies the precondition attached to every traversal cost in this cluster: the traversal is `O(V + E)` when the graph is in a standard adjacency list and rises to `O(V^2 + E)` when the same graph is stored as an adjacency matrix. It also backs the multiple-components pitfall, since the component-labeling wrapper that restarts the search at every unmarked vertex is what yields a spanning forest of the whole graph, still in `O(V + E)`.
- Depth-first search, Wikipedia. https://en.wikipedia.org/wiki/Depth-first_search . Backs the undirected-graph claim that DFS produces only tree edges and back edges, with no forward or cross edges, and backs reverse postordering producing a topological sorting of a directed acyclic graph. It also gives the `O(|V| + |E|)` time and `O(|V|)` space figures shared with BFS, and the iterative implementation that keeps a stack of neighbor iterators to reproduce the recursive traversal, which is the technique the iterative-DFS tip describes.
- Breadth-first search, Wikipedia. https://en.wikipedia.org/wiki/Breadth-first_search . Backs BFS exploring all nodes at the present depth before moving to the next, the queue holding the frontier, marking a vertex as explored before enqueueing it rather than at dequeue, the parent links tracing a shortest path back to the root, and the distance being measured in number of edges, which is the condition under which the layer numbers are shortest paths.
- Topological sorting, Wikipedia. https://en.wikipedia.org/wiki/Topological_sorting . Backs the two claims made in the topological-sort subsection: a topological ordering is possible if and only if the graph is a directed acyclic graph, and the DFS method is linear in the number of nodes plus edges. It also backs the point that the resulting order is not necessarily unique.
- Strongly connected component, Wikipedia. https://en.wikipedia.org/wiki/Strongly_connected_component . Backs the directed-reachability paragraph: the strongly connected components partition a directed graph, they can be found in linear time `Theta(V + E)`, and several algorithms based on depth-first search compute them, including Kosaraju's two-pass method and Tarjan's single-pass low-link method.
- Path-based strong component algorithm, Wikipedia. https://en.wikipedia.org/wiki/Path-based_strong_component_algorithm . Backs naming Gabow alongside Kosaraju and Tarjan as a DFS-based SCC method: it identifies Gabow's version (2000) as one of the path-based algorithms that run a depth-first search with two auxiliary stacks.
- Bipartite graph, Wikipedia. https://en.wikipedia.org/wiki/Bipartite_graph . Backs the bipartite test: a graph is bipartite exactly when it is 2-colorable and exactly when it contains no odd cycle, and the test can be run with breadth-first search giving each node the opposite color to its parent, where an edge to an already-colored vertex of the same color exhibits an odd cycle and proves the graph is not bipartite.
- Chapter 3: Depth First Search (DFS) And Edge Classification, lecture notes. https://www.csd.uoc.gr/~hy583/papers/ch3_4.pdf . Backs the parenthesis theorem with its three cases and the "(u" and "u)" parenthesis structure, where discovery and finish events form a properly nested expression.
- Jeff Erickson, Algorithms, Chapter 6: Depth-First Search. https://jeffe.cs.illinois.edu/teaching/algorithms/book/06-dfs.pdf . Also backs the intervals being either disjoint or nested, and containing exactly when one vertex is an ancestor of the other, because a vertex's start is stamped on entering the recursion and its finish on leaving it.
