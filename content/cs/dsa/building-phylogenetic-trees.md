---
title: Building Phylogenetic Trees
description: "Distance methods like UPGMA and neighbor joining build a tree greedily in polynomial time, while finding the most parsimonious tree means searching a super-exponential space and is NP-hard, so real tools settle for heuristics."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-02
updated:
aliases: []
---

Given a table of how different some species are from each other, you want the family tree that explains the table. There are two very different ways to ask for it. You can run a fast procedure that reads the table and builds a tree in one pass, or you can define what a good tree is and search for the best one. The first is cheap and gives an answer you cannot fully trust. The second gives an answer you would trust and cannot be computed exactly once the input gets large.

> [!note] The idea
> Distance methods such as UPGMA and neighbor joining are greedy [[cs/dsa/trees|tree]] builders: merge the closest pair, shrink the table, repeat, finishing in polynomial time. Parsimony defines the best tree as the shortest one and has to search the space of all labeled trees, which grows as a double factorial and whose optimization is NP-hard. Speed comes from a greedy rule that is never checked against the optimum, and certainty comes from a search whose cost explodes: exact for small inputs, and beyond about twenty taxa only heuristics are left.

## From a table to a tree

The input to a distance method is a symmetric matrix with one row and column per taxon (a species, a gene, any labeled leaf), where each cell is a measured difference between two of them. The output is a tree whose leaves are the taxa and whose branch lengths are chosen so that the path length between two leaves approximates their table entry.

If that sounds like [[cs/machine-learning/unsupervised-learning|unsupervised learning]], it is. The matrix is a pairwise distance and the tree is a hierarchical clustering of the points. Agglomerative clustering is described as a bottom-up, greedy method, and UPGMA is exactly that algorithm with a biological name. [[cs/machine-learning/k-means-clustering|K-means]] hands you flat groups, while this hands you a nested structure with lengths on it.

## UPGMA: average linkage

UPGMA starts with every taxon as its own cluster. At each step it finds the two clusters with the smallest distance and joins them. The distance from the new cluster to any other cluster X is the size-weighted mean of the two old distances, which equals the average of all pairwise distances between members. The join point sits at half the distance, so both branches get length D/2 at the first merge, and later branch lengths are set so every leaf stays equidistant from each internal node.

That last clause is the assumption doing the work. UPGMA produces a rooted tree in which every leaf is the same distance from the root, which for sequences sampled at the same time amounts to a molecular clock: all lineages changed at the same rate. If one lineage evolved faster, UPGMA reads its larger distances as a longer time apart and can get the branching order wrong. Naive UPGMA is O(n^3), and heap-based versions bring it to O(n^2 log n).

## Neighbor joining: remove the clock

Saitou and Nei introduced neighbor joining in 1987. It also builds bottom-up from a star tree, but it joins the pair with the smallest value of an adjusted score rather than the smallest raw distance:

`Q(i,j) = (n - 2) * d(i,j) - sum_k d(i,k) - sum_k d(j,k)`

where n is the number of taxa currently in the table. The subtracted row sums offset the large raw distances of a taxon that is far from everything, which is why, unlike UPGMA, it does not assume all lineages evolve at the same rate. The new node's distance to every other taxon k is `d(u,k) = (d(f,k) + d(g,k) - d(f,g)) / 2`, where f and g are the joined pair. The output is an unrooted tree with no clock assumption. It runs n - 3 iterations, O(n^3) in a straightforward implementation.

Neighbor joining is described as a greedy heuristic for balanced minimum evolution: each step picks the join that most decreases estimated tree length. It often finds the optimum or comes close, but nothing guarantees it. When the input distances are exactly additive, meaning some tree reproduces every entry, it recovers that tree.

> [!example] UPGMA by hand on four taxa
> Take taxa a, b, c, d with these distances:
>
> | | b | c | d |
> |---|---|---|---|
> | a | 4 | 8 | 10 |
> | b | | 10 | 12 |
> | c | | | 6 |
>
> **Step 1.** The smallest entry is a to b at 4. Join them into cluster (ab). Each branch has length 4/2 = 2, so (ab) sits at height 2.
>
> **Step 2.** Update the table with sizes 1 and 1. d((ab), c) = (8 + 10) / 2 = 9 and d((ab), d) = (10 + 12) / 2 = 11. The remaining entry c to d is still 6.
>
> **Step 3.** The smallest entry is now c to d at 6. Join them into (cd), height 3, with branches of length 3.
>
> **Step 4.** Both clusters have two members, so d((ab), (cd)) = (2 * 9 + 2 * 11) / 4 = 10. This equals the mean of the four original cross distances: (8 + 10 + 10 + 12) / 4 = 10. Join at height 5.
>
> Final branch lengths: a and b get 2 each, c and d get 3 each, (ab) to the root gets 5 - 2 = 3, and (cd) to the root gets 5 - 3 = 2. Every leaf is 5 from the root. Check a to c through the tree: 2 + 3 + 2 + 3 = 10, but the table said 8. UPGMA forced the clock, so the tree misses the table, which is the assumption showing up in the numbers.

## The other way: score every tree

Parsimony defines the best tree as the shortest one, the tree needing the fewest changes to explain the data. Its input is not the distance table but a matrix of aligned character states, such as the nucleotide at each position of an alignment, and a tree is scored by how many state changes it needs. Nothing in that definition tells you how to build the best tree, so the method scores candidates. That is [[cs/dsa/brute-force-search|exhaustive search]] over a space whose size has a closed form. The number of distinct unrooted binary trees on n labeled leaves is

`(2n - 5)!! = 1 * 3 * 5 * ... * (2n - 5)`

for n at least 3, and the rooted count is `(2n - 3)!!`. Concretely, 4 leaves give 3 trees, 5 give 15, and 10 give 2,027,025. Each added leaf can attach to any edge of the current tree, and a tree with k leaves has 2k - 3 edges, so the count is multiplied by an odd number that keeps growing. Run the formula for 20 leaves and you get about 2.2 x 10^20 trees. That is [[cs/dsa/combinatorial-explosion|combinatorial explosion]] in its plainest form: the input grew by a factor of five from 4 to 20 and the space grew by a factor of about 7 x 10^19.

Finding the shortest tree is NP-hard, so there is no known way around the search in general. The practical ladder follows the count. Exhaustive scoring is reasonable below about nine taxa, [[cs/dsa/branch-and-bound|branch and bound]] still guarantees the best tree up to roughly twenty, and beyond that tools use hill-climbing heuristics such as nearest neighbor interchange and tree bisection reconnection. Those can stall in local optima that phylogenetics calls tree islands, so the output is the best tree found, not a proven best.

## Where the analogy breaks

Reading the two families as "fast and approximate versus slow and exact" is tidy and slightly wrong. The distance methods are fast because they optimize a different, easier objective, a fit to a summary table, and a summary can discard information the raw data had. The parsimony search is slow because it keeps that information. Neighbor joining's [[cs/dsa/greedy-algorithms|greedy]] rule is also not the kind with a proof of global optimality, unlike the greedy algorithms that earn their place by one. And the clustering picture itself bends: a tree of ancestry is a claim about history, while a dendrogram from a clustering library is only a summary of similarity.

## Related Notes

- [[cs/dsa/trees|Trees]] - the structure being built, including the rooted versus unrooted distinction
- [[cs/machine-learning/unsupervised-learning|Unsupervised Learning]] - hierarchical clustering as the general form of UPGMA
- [[cs/dsa/combinatorial-explosion|Combinatorial Explosion]] - why the count of candidate trees ends exhaustive scoring
- [[cs/dsa/greedy-algorithms|Greedy Algorithms]] - the paradigm both distance methods use, without the optimality proof
- [[cs/dsa/branch-and-bound|Branch and Bound]] - the pruning search that stretches exact parsimony to about twenty taxa
- [[cs/dsa/brute-force-search|Brute Force Search]] - scoring every candidate tree

## Sources

- "Neighbor joining," Wikipedia. https://en.wikipedia.org/wiki/Neighbor_joining . Backs the Saitou and Nei 1987 introduction (Molecular Biology and Evolution 4(4): 406-425), the bottom-up procedure from a star tree, the Q formula, the new-node distance formula, n - 3 iterations and O(n^3) naive running time, the description as a greedy heuristic for balanced minimum evolution with no optimality guarantee, exact recovery of the tree for additive distances, and that unlike UPGMA it does not assume all lineages evolve at the same rate.
- "UPGMA," Wikipedia. https://en.wikipedia.org/wiki/UPGMA . Backs the merge-closest-pair rule, the size-weighted average distance update, branch lengths of D/2 at the first join and the ultrametric constraint afterward, the rooted ultrametric output and its equivalence to a molecular clock, and the O(n^3) and O(n^2 log n) running times.
- "Hierarchical clustering," Wikipedia. https://en.wikipedia.org/wiki/Hierarchical_clustering . Backs the description of agglomerative clustering as a bottom-up approach with greedy merge decisions.
- "Phylogenetic tree," Wikipedia. https://en.wikipedia.org/wiki/Phylogenetic_tree . Backs the counts (2n-3)!! rooted for n at least 2 and (2n-5)!! unrooted for n at least 3, and the table values 3, 15 and 2,027,025 for 4, 5 and 10 labeled leaves.
- "Maximum parsimony (phylogenetics)," Wikipedia. https://en.wikipedia.org/wiki/Maximum_parsimony_%28phylogenetics%29 . Backs the statement that parsimony works on a matrix of discrete characters and states (aligned sequence positions) and scores trees by the number of changes, that finding the shortest tree is NP-hard (citing Day 1987), exhaustive search below about nine taxa, branch and bound for nine to twenty, heuristic search above twenty, nearest neighbor interchange and tree bisection reconnection, and the risk of trapping in local optima called tree islands.
- "Computational phylogenetics," Wikipedia. https://en.wikipedia.org/wiki/Computational_phylogenetics . Backs that most parsimonious tree identification is NP-hard, that neighbor joining produces unrooted trees, and that UPGMA produces rooted trees and requires a constant-rate assumption.
