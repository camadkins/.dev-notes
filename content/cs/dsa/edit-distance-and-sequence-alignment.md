---
title: Edit Distance and Sequence Alignment
description: "Comparing two strings of text and comparing two strands of DNA are the same dynamic program. Edit distance and Needleman-Wunsch alignment fill one table with one recurrence, and only the scoring changes."
draft: false
comments: true
tags:
  - cs
  - dsa
date: 2026-12-02
aliases: []
---

A spell checker asks how far "sitting" is from "kitten". A biologist asks how far one protein's amino acid sequence is from another's. The first question was posed in coding theory and the second in molecular biology, and both are answered by filling in the same grid of numbers with the same three-way rule. The grid is worth learning once, because after that the two fields read as one idea with two sets of prices.

> [!note] The idea
> Edit distance and global alignment (Needleman-Wunsch) are one [[cs/dsa/dynamic-programming|dynamic program]]. Cell `(i, j)` of a table holds the best score for aligning the first `i` symbols of one [[cs/dsa/strings|string]] with the first `j` of the other, and it is computed from its upper, left and upper-left neighbors. Edit distance minimizes a cost and Needleman-Wunsch maximizes a score, but with the right numbers they return the same answer. Everything that makes "DNA comparison" look different is a choice of scoring, not a different algorithm.

## The question both ask

Take two strings and ask for the cheapest way to turn one into the other using three moves: insert a symbol, delete a symbol, or substitute one symbol for another. Levenshtein distance is the minimum number of those single-symbol edits, and it is named for Vladimir Levenshtein, who introduced it in 1965 in the context of error-correcting codes. The standard example is that "kitten" and "sitting" are 3 apart: substitute `s` for `k`, substitute `i` for `e`, insert `g` at the end.

Now write the two strings one above the other and slide gaps into either one so that matching symbols line up. That picture is an alignment, and an insertion in one string is the same thing as a gap in the other. Needleman and Wunsch published their algorithm in 1970 in the Journal of Molecular Biology, with the original purpose of finding similarities in the amino acid sequences of two proteins. Their version scores alignments for similarity and looks for the highest score, where Levenshtein's looks for the fewest edits. Peter Sellers showed in 1974 that the two formulations are equivalent.

## One table, one recurrence

Call the strings `A` (length `m`) and `B` (length `n`). Let `D(i, j)` be the answer for the prefixes `A[1..i]` and `B[1..j]`. The last column of any optimal alignment of those prefixes has to be one of three things, so the cell is the best of three candidates:

- the last symbols are paired (a match or a substitution), so look at `D(i-1, j-1)` and add the cost of pairing them
- the last symbol of `A` faces a gap, so look at `D(i-1, j)` and add the gap cost
- the last symbol of `B` faces a gap, so look at `D(i, j-1)` and add the gap cost

The borders handle the case where one prefix is empty. Aligning `i` symbols against nothing needs `i` gaps, so `D(i, 0) = i` and `D(0, j) = j` for edit distance. The answer is the bottom-right cell. The table has `(m+1) x (n+1)` cells and each takes constant work, so time and space are both `O(mn)`; if you only want the number and not the alignment, the memory can drop to `O(min(m, n))` because a row depends only on the row above it.

Needleman-Wunsch is the same loop with `max` in place of `min`. With a similarity score `S(a, b)` for pairing two symbols and a linear gap penalty `d`, the candidates are `F(i-1, j-1) + S(A_i, B_j)`, `F(i, j-1) + d` and `F(i-1, j) + d`, with `F(i, 0) = d*i` and `F(0, j) = d*j`. Changing the scores is the whole difference between the two algorithms. Score a match 0, a mismatch -1 and a gap -1, and the Needleman-Wunsch score is the negative of the edit distance, a simple case of the equivalence Sellers proved. Score a match +1 instead, and the same table now rewards matching symbols and ranks alignments differently.

> [!example] Redo this by hand
> Compare `GATTA` (rows) with `GCATA` (columns). First the edit distance, with unit costs. Each cell is `min(up + 1, left + 1, diagonal + 0 if the letters match else +1)`.
>
> | | (empty) | G | C | A | T | A |
> |---|---|---|---|---|---|---|
> | (empty) | 0 | 1 | 2 | 3 | 4 | 5 |
> | G | 1 | 0 | 1 | 2 | 3 | 4 |
> | A | 2 | 1 | 1 | 1 | 2 | 3 |
> | T | 3 | 2 | 2 | 2 | 1 | 2 |
> | T | 4 | 3 | 3 | 3 | 2 | 2 |
> | A | 5 | 4 | 4 | 3 | 3 | 2 |
>
> The bottom-right cell says the distance is 2. Check one cell by hand: row `A`, column `A` is `min(up 2 + 1, left 1 + 1, diagonal 1 + 0) = 1`, because the letters match so the diagonal costs nothing.
>
> Now the alignment version on the same strings, with match +1, mismatch -1, gap -1, taking the `max` of the three candidates. The borders count down by 1 per step (`0, -1, -2, ...`).
>
> | | (empty) | G | C | A | T | A |
> |---|---|---|---|---|---|---|
> | (empty) | 0 | -1 | -2 | -3 | -4 | -5 |
> | G | -1 | 1 | 0 | -1 | -2 | -3 |
> | A | -2 | 0 | 0 | 1 | 0 | -1 |
> | T | -3 | -1 | -1 | 0 | 2 | 1 |
> | T | -4 | -2 | -2 | -1 | 1 | 1 |
> | A | -5 | -3 | -3 | -1 | 0 | 2 |
>
> The best score is 2. Walk back from the bottom-right cell, at each step moving to whichever neighbor produced the value, and you recover an optimal alignment:
>
> ```
> G-ATTA
> GCAT-A
> ```
>
> That has four matches (G, A, T, A) and two gaps, so `4 - 2 = 2`. The same path in the first table is two edits, an insertion of `C` and a deletion of the second `T`. Two tables, one path. The final 2 in the scoring table matching the edit distance is a coincidence of these strings: with the 0/-1/-1 scoring from above, the same table ends at -2, the negated distance.

## Where text diffs fit

The same family of idea sits under `diff`. Unix `diff` is based on the longest common subsequence problem: lines missing from the common subsequence but present in the first file count as deletions, and lines present only in the second count as insertions. Douglas McIlroy and James Hunt wrote the original at Bell Labs in the early 1970s, and Hunt and McIlroy published the algorithm in 1976 as "An Algorithm for Differential File Comparison".

Two differences show up. A diff works on whole lines rather than characters, so the "alphabet" is every distinct line in the file. And it has no substitution move: a changed line is reported as one deletion and one insertion. It still resembles Levenshtein distance in seeking the fewest insertions and deletions, so it solves the same kind of problem with a narrower set of moves. [[cs/software-engineering/version-control-fundamentals|Version control]] leans on this: the red and green lines you read in a review are the output of a diff, the fewest insertions and deletions that turn one file into the other. That does not mean the tool fills the full `O(mn)` table above, as the cost discussion below explains.

## Where the analogy breaks

> [!warning] Same table, different meaning of "best"
> The equivalence holds for specific scores. Change them and the two stop agreeing.

**The prices carry the biology.** Edit distance charges every edit 1. Alignment lets you charge a mismatch by how plausible that substitution is, and Needleman-Wunsch's own page shows a 4x4 similarity matrix for the nucleotides A, G, C and T with a gap penalty of -5. Real data pushes further: the same page suggests affine gaps, such as -5 to open a gap and -1 to extend it, so that one long gap costs less than many scattered ones. A linear gap cost cannot express that, and the three-neighbor recurrence above no longer suffices on its own.

**Maximize versus minimize.** Edit distance is a distance, so smaller is closer and zero means identical. An alignment score is a similarity, so larger is closer and its zero point is arbitrary. Mixing the two directions is the usual first bug when adapting code from one to the other.

**Global is a choice.** Needleman-Wunsch is a global alignment technique: it forces the whole of both strings into the alignment. Smith-Waterman is the related algorithm named alongside it for the other common sequence-alignment cases, and the Levenshtein article describes the two as closely related dynamic programs with application-specific substitution scores and gap penalties.

**Cost is quadratic.** `O(mn)` is fine for two words and heavy for two long genomes or two huge files, which is why the literature has space-saving variants (Hirschberg's algorithm recovers an alignment in linear space, though it still needs `O(nm)` time). Practical `diff` tools solve the same fewest-insertions-and-deletions problem with algorithms tuned for files that are mostly identical, rather than filling the whole table.

## Related Notes

- [[cs/dsa/dynamic-programming|Dynamic Programming]] - the method: state `(i, j)`, three-way transition, fill order, and the edit distance recurrence in its shortest form
- [[cs/dsa/strings|Strings]] - the objects being compared, and why "symbol" depends on the encoding
- [[cs/software-engineering/version-control-fundamentals|Version Control Fundamentals]] - where diffs get computed and shown

## Sources

- "Needleman-Wunsch algorithm," Wikipedia. https://en.wikipedia.org/wiki/Needleman%E2%80%93Wunsch_algorithm . Backs the 1970 publication by Needleman and Wunsch in the Journal of Molecular Biology and its original purpose of comparing amino acid sequences of two proteins, the description as a global alignment technique, the recurrence with similarity score and linear gap penalty, the borders `d*i` and `d*j`, the +1/-1/-1 and 0/-1/-1 scoring examples (the latter giving the edit distance), the 4x4 nucleotide matrix with a -5 gap penalty, the affine gap suggestion of -5 to start and -1 to extend, the `O(mn)` time and space, Hirschberg's linear-space variant with `O(nm)` time, and Sellers's 1974 result that the similarity and distance formulations are equivalent.
- "Levenshtein distance," Wikipedia. https://en.wikipedia.org/wiki/Levenshtein_distance . Backs the definition as the minimum number of single-symbol insertions, deletions and substitutions, the attribution to Vladimir Levenshtein in 1965 in the context of error-correcting codes, the kitten to sitting distance of 3 and its edit script, the prefix recurrence with `D(i, 0) = i` and `D(0, j) = j`, the `(m+1) x (n+1)` table with `Theta(mn)` time and space, the reduction to `O(min(m, n))` memory when only the distance is needed, and the statement that Needleman-Wunsch and Smith-Waterman solve closely related dynamic-programming problems with application-specific substitution scores and gap penalties.
- "Diff," Wikipedia. https://en.wikipedia.org/wiki/Diff . Backs the statement that diff is based on the longest common subsequence problem with lines as deletions and insertions, the line-by-line (rather than character-based) operation and its resemblance to Levenshtein distance, and the authorship by McIlroy and Hunt at Bell Labs in the early 1970s with the 1976 paper "An Algorithm for Differential File Comparison".
- Backed by the two recurrences themselves: the worked example's arithmetic, in which the edit distance table and the +1/-1/-1 alignment table both end at 2, and the kitten to sitting distance of 3.
