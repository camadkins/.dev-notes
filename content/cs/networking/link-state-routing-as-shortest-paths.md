---
title: Link-State Routing as Shortest Paths
description: "Link-state routing is single-source shortest paths run once per router. Flooding gives every router the same graph, each computes its own tree, and agreement follows from identical inputs."
draft: false
comments: true
tags:
  - cs
  - networking
date: 2026-12-02
aliases: []
---

A network with fifty routers has no central brain, yet each router forwards packets as if it knew the best way to every destination, and the routers do not contradict each other. The explanation is a graph algorithm you may already know. Every router holds a copy of the same map and runs the same shortest-path computation on it, rooted at itself. Nothing negotiates the answers. They agree because the inputs and the procedure are identical.

> [!note] The idea
> Link-state routing is [[cs/dsa/dijkstras-algorithm|Dijkstra's algorithm]] run once per router on a [[cs/dsa/graphs|graph]] that flooding made identical everywhere. Each router builds a shortest-path tree with itself as the root and keeps only the first hop toward each destination. Because every router solved the same problem from the same data, the first hops line up into consistent end-to-end paths without any router asking another for its answer.

## Three steps, one guarantee

[[cs/networking/ospf-and-link-state-routing|OSPF and link-state routing]] covers the protocol. This note is about why it works, so it keeps only the skeleton. The OSPF specification, RFC 2328, describes it in three sentences that each map to one step.

**Share facts, not conclusions.** Each router describes only its own links, and those descriptions are flooded. The RFC calls this the part of the protocol that "distributes and synchronizes the link-state database," and it states the goal plainly: the flooding algorithm "is reliable, ensuring that all routers in an area have exactly the same link-state database." The graph is the union of everyone's local descriptions.

**Compute locally.** The RFC says that "each router constructs a tree of shortest paths with itself as root," and that "All routers run the exact same algorithm, in parallel." The algorithm is named in the section that specifies the calculation: "Using the Dijkstra algorithm, a tree is formed from this subset of the link state database."

**Forward by first hop.** The tree is turned into a routing table. A router does not store the whole path to a destination, only the neighbor it should hand the packet to.

The guarantee is the one a function gives: same input, same output. If two routers hold identical databases and run the same deterministic procedure, their results are views of one underlying structure, the set of true shortest paths in that graph. Contrast this with a protocol where routers pass along their own computed answers. There, a wrong or stale answer spreads, and agreement has to be built up hop by hop.

## What flooding has to get right

The graph only works as shared input if every router ends up with the latest version of every description. The RFC's mechanism has three visible parts. Each advertisement carries a sequence number, and "The larger the sequence number (when compared as signed 32-bit integers) the more recent the LSA." When a router receives an advertisement newer than its copy, it installs it, replacing "the current database copy," and then floods it onward. And "To make the flooding procedure reliable, each LSA must be acknowledged separately."

This is a [[cs/systems/logical-clocks-lamport-and-vector|versioning problem]] in miniature. A stale advertisement arriving late must lose to a newer one already stored, otherwise two routers could disagree about whether a link exists. Reliability plus a total order on versions is what turns "everyone saw some messages" into "everyone holds the same database."

## What each router computes

The calculation is textbook Dijkstra, and the RFC's wording lines up with it. The tree starts as "only the root (which is the router doing the calculation)." There is a list of candidate vertices, and each iteration chooses "the vertex belonging to the candidate list that is closest to the root, and add[s] it to the shortest-path tree." The cost of reaching a new vertex is the cost of the path already found to its neighbor plus "the advertised cost of the link" between them, and the cost of a path is "the sum of the costs of the path's constituent links." That is [[cs/dsa/edge-relaxation|relaxation]] with a [[cs/dsa/priority-queue|priority queue]] standing in for the candidate list, a [[cs/dsa/greedy-algorithms|greedy]] choice that is safe because costs are never negative.

The difference from the textbook is only who the source is. Dijkstra computes distances from one vertex. A router is that vertex, so each of the n routers runs it once, from itself.

> [!example] Five routers, five trees
> Routers A to E, with undirected link costs: A-B 4, A-C 2, B-C 1, B-D 5, C-D 8, C-E 10, D-E 3. After flooding, all five hold this same list.
>
> Run Dijkstra from A. Distances start at A=0. Settle C at 2 (via A-C). From C, B becomes 3 (2+1, better than the direct 4), D becomes 10 (2+8), E becomes 12 (2+10). Settle B at 3. From B, D improves to 8 (3+5). Settle D at 8. From D, E improves to 11 (8+3). Settle E at 11. A's tree is A-C, C-B, B-D, D-E, and its first hop to every destination is C.
>
> Now run it from C. C=0, B=1, A=2, D=6 (via B, 1+5), E=9 (via D, 6+3). C's first hop to D and E is B, and its first hop to B is B and to A is A.
>
> Check agreement for the pair A to E. A sends toward E through C, since 11 is its best. C looks up E and hands off to B. B's tree reaches E at cost 8 through D, so B hands off to D. D's first hop to E is E itself. The packet travels A, C, B, D, E for a total of 2+1+5+3 = 11, which is exactly the cost A computed. No router knew the whole path in advance, and the hops still compose into it.
>
> The reverse direction works the same way. E's tree gives E to A at 11 via D, B, C, which is the same path read backwards.

The reason the hops compose is a property of shortest paths: every suffix of a shortest path is itself a shortest path. If A's best route to E goes through C, the remainder from C to E must be C's best route to E, because otherwise A could have done better. Since C computes that remainder from the same graph, it picks the same continuation.

## Where the analogy breaks

**The graph is identical only after flooding finishes.** Dijkstra assumes a fixed graph. A real network changes, and an advertisement takes time to reach every router, so for a short window two routers can run the same algorithm on different databases. The identical-inputs argument holds at rest, not mid-update. Link-state protocols are fast to settle because everyone recomputes from the same new facts, but the window exists.

**Identical means per area.** Flooding every description to every router would not scale, so OSPF splits a network into areas. The RFC states the scope exactly: "Two routers belonging to the same area have, for that area, identical area link-state databases." Inside an area the argument above holds directly. Across areas, routers exchange summaries instead of full maps, so the shared graph is smaller than the whole network.

**Ties need handling.** With equal-cost routes, the RFC says "if multiple equal-cost routes to a destination exist, they are all discovered and used." Dijkstra's tree picks one parent per vertex, but a routing table can keep several. This is a place where the routing problem asks for more than a single tree.

**The costs are configured, not measured.** The cost on an interface is, in the RFC's words, "configurable by the system administrator." Shortest here means lowest total of chosen numbers, which is only as good as the numbers. And there is a ceiling on scope: this model covers paths inside one administrative domain. Routing between domains is a different problem, handled by [[cs/systems/bgp-and-internet-routing-as-control|BGP]], where there is no shared map to run an algorithm on.

> [!tip] The test for any distributed protocol
> Ask what is shared and what is computed. Sharing facts and computing locally gives you agreement for free, as long as the facts converge. Sharing conclusions makes every router's answer depend on every other router's answer. Link-state chose the first, and that choice is why Dijkstra, a single-machine algorithm, ends up running on every router in a network.

## Related Notes

- [[cs/networking/ospf-and-link-state-routing|OSPF and Link-State Routing]] - the protocol this note explains from the algorithm side
- [[cs/dsa/dijkstras-algorithm|Dijkstra's Algorithm]] - the computation each router runs, with a full trace
- [[cs/dsa/graphs|Graphs]] - the structure the link-state database represents
- [[cs/dsa/bellman-ford|Bellman-Ford]] - the shortest-path method behind the distance-vector alternative
- [[cs/networking/routing-and-longest-prefix-match|Routing and Longest Prefix Match]] - how a computed first hop is used to forward a packet

## Sources

- "OSPF Version 2," RFC 2328, IETF. https://www.rfc-editor.org/rfc/rfc2328 . Backs "Each participating router has an identical database," "All routers run the exact same algorithm, in parallel," and "each router constructs a tree of shortest paths with itself as root" (section 1.1); the reliable flooding goal, that all routers in an area have exactly the same link-state database (section 4); the flooding procedure, including separate acknowledgment of each LSA and installing a newer LSA in place of the database copy (section 13); the sequence-number ordering as signed 32-bit integers (section 12.1.6); the Dijkstra calculation with the root as the calculating router, the candidate list, choosing the closest candidate, and path cost as the sum of link costs (section 16.1); identical area databases for routers in the same area (section 3); equal-cost routes all being discovered and used (section 2.4); and interface cost being configurable by the administrator (section 2.1.2).
