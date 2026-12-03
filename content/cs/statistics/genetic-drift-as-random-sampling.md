---
title: Genetic Drift as Random Sampling
description: "Genetic drift is a binomial draw repeated every generation. The Wright-Fisher model makes the next allele count Binomial(2N, p), which gives a variance of p(1-p)/2N and explains why small populations drift faster and every neutral allele ends up fixed or lost."
draft: false
comments: true
tags:
  - cs
  - statistics
date: 2026-12-02
updated:
aliases: []
---

Take a bag of 10 marbles, 3 of them red. Draw 10 times with replacement into a new bag. You will get 3 red about a quarter of the time, and sometimes 1 or 6 or, rarely, 0. Now refill and repeat from whatever you got. Nothing pushes the red count in any direction, yet the count wanders, and once it hits 0 or 10 it can never move again. That is genetic drift: the change in the frequency of an existing allele in a population due to chance.

> [!note] The idea
> In the Wright-Fisher model each generation is a random sample drawn from the previous one. If a population of $N$ diploid individuals has $2N$ gene copies and an allele has frequency $p$, the number of copies $k$ of that allele in the next generation is $\text{Binomial}(2N, p)$. The frequency after the draw is $k/2N$, which has mean $p$ and variance $p(1-p)/2N$. The mean does not move, the spread does, and the spread is larger when $N$ is small. Repeat the draw and the frequency random-walks until it hits 0 (the allele is lost) or 1 (the allele is fixed), where it stays.

## The model

The Wright-Fisher model, named after Sewall Wright and Ronald Fisher, tracks one gene with two alleles. It makes three simplifying assumptions. Generations do not overlap, as in an annual plant with one generation per year. The population has $N$ diploid individuals, so $2N$ copies of the gene. And each copy in the new generation is drawn independently at random from all the copies in the old generation.

That last assumption is the whole model. Drawing $2N$ independent copies, each of which is the allele with probability $p$, is a run of $2N$ Bernoulli trials with a fixed success probability, so it meets all four conditions in the [[cs/statistics/binomial-distribution|binomial distribution]]: fixed number of trials, two outcomes, independence, constant $p$. The probability of getting exactly $k$ copies is

$$P(k) = \binom{2N}{k} p^k q^{2N-k}, \qquad q = 1 - p.$$

The frequency in the next generation is $k/2N$, so it is a [[cs/statistics/sampling-and-sampling-distributions|sample proportion]], and the question "how much does it wobble" is a question about the spread of a sampling distribution. The only difference from a survey is that the sample you draw becomes the population you sample from next time.

## Mean and variance by hand

Two facts about the binomial carry the whole analysis. The mean of $k$ is $2Np$ and the variance is $2Npq$. Divide by $2N$ to convert counts to frequencies. The mean becomes $2Np/2N = p$. For the variance, scaling a [[cs/statistics/random-variable|random variable]] by $a$ scales its variance by $a^2$, so

$$\text{Var}\!\left(\frac{k}{2N}\right) = \frac{2Npq}{(2N)^2} = \frac{pq}{2N} = \frac{p(1-p)}{2N}.$$

The expected frequency stays at $p$ in every generation. Drift has no direction. What it has is variance, and the denominator $2N$ is the lever: ten times the population gives one tenth the variance and about $1/\sqrt{10}$ of the standard deviation, the same $1/\sqrt{n}$ curve as any standard error.

> [!example] A population of 5 individuals
> Let $N = 5$, so $2N = 10$ gene copies, and let $p = 0.3$ (3 copies of the allele). Then $k \sim \text{Binomial}(10, 0.3)$.
>
> - Mean: $10 \times 0.3 = 3$ copies, so the expected frequency is still $0.3$.
> - Variance of the count: $10 \times 0.3 \times 0.7 = 2.1$.
> - Variance of the frequency: $2.1 / 10^2 = 0.021$. The formula agrees: $0.3 \times 0.7 / 10 = 0.21/10 = 0.021$. The standard deviation is about $0.145$, so one generation can easily push a frequency of $0.30$ to $0.15$ or $0.45$.
> - Chance of exactly 3 copies again: $\binom{10}{3}(0.3)^3(0.7)^7 = 120 \times 0.027 \times 0.0823543 \approx 0.2668$. So the most likely single outcome happens barely more than a quarter of the time.
> - Chance the allele is lost in one step: $0.7^{10} \approx 0.0282$.
>
> Now make the population ten times bigger, $N = 50$ and $2N = 100$, with the same $p = 0.3$. The frequency variance is $0.21/100 = 0.0021$, ten times smaller, and the standard deviation is about $0.046$.

## Simulating it

The simulation is the model transcribed. Each generation, flip $2N$ coins that each land "allele" with probability $p$, count them, and repeat until the count hits 0 or $2N$.

```ts
function step(count: number, twoN: number): number {
  const p = count / twoN;
  let k = 0;
  for (let i = 0; i < twoN; i++) if (Math.random() < p) k++;
  return k;
}

function run(N: number, p0: number) {
  const twoN = 2 * N;
  let count = Math.round(p0 * twoN), gens = 0;
  while (count > 0 && count < twoN) { count = step(count, twoN); gens++; }
  return { fixed: count === twoN, gens };
}
```

Running `step(3, 10)` 200,000 times and computing the variance of the resulting frequency gave about $0.0209$, against the hand value of $0.021$. Running `run(5, 0.3)` 5,000 times, the allele fixed in about 30.6% of runs and took about 11 generations on average to hit a boundary. With $N = 50$ the same start fixed in about 29.7% of runs but took about 119 generations. These are one set of random runs, so the digits will differ on yours, but the pattern will not: the fraction that fixes sits near $0.3$ at both sizes, and the time scales with population size. This is the same idea as a [[cs/military-computing/monte-carlo-method-and-the-bomb|Monte Carlo simulation]] standing in for a calculation you would rather not do exactly.

## Why every allele ends at 0 or 1

Frequency 0 and frequency 1 are absorbing. If no copies of an allele exist, the draw cannot create one, and if every copy is the allele, every draw is it. A neutral allele therefore keeps wandering until it falls onto one of those two boundaries. An allele at frequency 1 is called fixed and at frequency 0 is lost, and smaller populations reach fixation faster, while in an infinite population fixation is never achieved.

Which boundary it hits is also settled by the mean. Because $E[k/2N] = p$ in every generation, the expected frequency never drifts away from where it started, and a walk that ends at 0 or 1 with expected value $p$ must end at 1 with probability $p$. The same result holds for an allele subject to drift alone: the probability that it eventually fixes equals its current frequency, so an allele at 75% has a 75% chance of fixing and a 25% chance of being lost. The simulation matches, with fixation fractions of 0.31 and 0.30 from a start of $0.3$.

Notice the combination. The coin is fair in the sense that no allele is favored, and yet the outcome is not "stay put". Variance accumulates, and the only place variance stops accumulating is the edge. Population size sets how tightly the mean holds the outcome. By [[cs/statistics/law-of-large-numbers|the law of large numbers]], a large sample of gene copies stays near $p$, while a small sample does not pin the frequency down.

## Where the analogy breaks

The marble bag is a clean model, and it leaves out several real effects.

- **Selection and mutation.** The fixation-probability result holds when drift is the only evolutionary force acting on the allele. If one allele helps survival, the draw is no longer fair and $E[k/2N]$ no longer equals $p$.
- **Overlapping generations.** Wright-Fisher assumes they do not overlap. The Moran model is the standard alternative that allows overlap.
- **Constant, idealized population.** Real populations are not $N$ identical random-mating individuals. Population genetics handles this with an effective population size $N_e$, smaller than the head count, which accounts for factors such as inbreeding and the life stage at which the population is smallest, and results are usually stated in terms of $N_e$ instead of the head count.
- **The binomial is one generation.** The variance $p(1-p)/2N$ is for a single step starting from a known $p$. After many generations the spread across replicate populations is not this number, because the starting point of each step has itself moved.

> [!warning] Drift is not a pull toward anything
> A common misreading is that small populations "lose" alleles because the rare one is disfavored. Under the model, no allele is favored. A rare allele is lost more often only because it has fewer copies to lose, which is why its fixation probability is just its frequency. The direction of the outcome is random, the speed is set by $N$.

## Related Notes

- [[cs/statistics/binomial-distribution|Binomial Distribution]] - the one-generation draw, with the mean $np$ and variance $npq$ used above
- [[cs/statistics/sampling-and-sampling-distributions|Sampling and Sampling Distributions]] - the next frequency is a sample proportion, and its spread is a standard error
- [[cs/math/discrete-probability|Discrete Probability]] - expected value and variance, the two tools the derivation uses
- [[cs/statistics/expected-value|Expected Value]] - why the mean frequency never moves
- [[cs/statistics/variance-and-covariance|Variance and Covariance]] - the scaling rule behind $pq/2N$

## Sources

- "Genetic drift," Wikipedia. https://en.wikipedia.org/wiki/Genetic_drift . Backs the definition of genetic drift as change in the frequency of an existing allele due to chance, the Wright-Fisher model description (non-overlapping generations, $2N$ gene copies in $N$ diploid individuals, each copy drawn independently at random from the old generation), the binomial probability $\binom{2N}{k}p^k q^{2N-k}$ of $k$ copies, the statement that smaller populations reach fixation faster while an infinite population never does, the definitions of fixed and lost alleles, the result that with drift alone the fixation probability equals the current frequency (75% example), the use of effective population size $N_e$, and the naming of the model after Wright and Fisher.
- "Fixation (population genetics)," Wikipedia. https://en.wikipedia.org/wiki/Fixation_%28population_genetics%29 . Backs the statement that, with drift as the only force, an allele's probability of eventual fixation is its current frequency (80% example).
- Wright, S. "Evolution in Mendelian Populations," Genetics 16(2):97-159, March 1931. https://pmc.ncbi.nlm.nih.gov/articles/PMC1201091/ . Backs only the bibliographic details (title, author, journal, year, volume and pages).
- The variance $p(1-p)/2N$, the numbers in the worked example, and the simulation results are derived or computed here, from the binomial mean and variance in [[cs/statistics/binomial-distribution|Binomial Distribution]] and by running the TypeScript above with bun.
