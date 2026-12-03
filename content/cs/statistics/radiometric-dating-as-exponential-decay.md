---
title: Radiometric Dating as Exponential Decay
description: "A radiometric age is the decay curve read backwards: measure what fraction of the parent isotope is left, take a logarithm, divide by the decay constant. The same step also tells you how a small measurement error turns into an age error."
draft: false
comments: true
tags:
  - cs
  - statistics
date: 2026-12-02
updated:
aliases: []
---

A rock cannot tell you how old it is, but it can tell you how much of an unstable isotope it still holds. If you know how fast that isotope disappears, the leftover amount is a clock reading. The whole method is one equation solved for time, and the part that decides whether the answer is useful is what happens to the error when you solve it.

> [!note] The idea
> Radioactive decay follows $N(t) = N_0 e^{-\lambda t}$, where $N_0$ is the starting amount, $N$ is what remains and $\lambda$ is the decay constant. Write $r = N/N_0$ for the remaining fraction and $\tau = 1/\lambda$ for the mean life. Solve for $t$ and you get $t = \tau\ln\frac{N_0}{N} = \tau\ln\frac{1}{r}$. An age is therefore a logarithm of a measured ratio, and because the logarithm has a known slope, the [[cs/math/derivatives-and-gradients|derivative]] converts any error in the ratio into an error in the age: $\sigma_t = \tau\cdot\frac{\sigma_r}{r}$, where $\sigma_r$ is the uncertainty in $r$. The age is easy. The honest error bar is the real result.

## The forward direction

Radiometric dating is built on a forward fact: "a collection of atoms of a radioactive nuclide decays exponentially at a rate described by a parameter known as the half-life." The decay constant and half-life are tied together by $\lambda = \ln 2 / T_{1/2}$, which you can check by asking when $N/N_0 = \tfrac{1}{2}$. Set $e^{-\lambda t} = \tfrac12$, take logs, and $t = \ln 2/\lambda$.

This is the same curve as the survival function in the [[cs/statistics/exponential-distribution|exponential distribution]]. There, $P(X > x) = e^{-x/\beta}$ with mean lifetime $\beta = 1/\lambda$. Here the fraction of atoms still unchanged after time $t$ is $e^{-\lambda t}$, so the mean life $1/\lambda$ plays the role of $\beta$. For carbon-14 the source states the mean-life as 8,267 years, and $5730/\ln 2 \approx 8266.6$ agrees with that. The half-life ($\beta \ln 2$) is shorter than the mean life for the same reason the median of an exponential is shorter than its mean.

## Running it backwards

Taking the natural log of both sides undoes the exponential, which is the whole reason [[cs/math/logarithms-and-exponentials|logarithms and exponentials]] come as a pair:

$$t = \frac{1}{\lambda}\ln\frac{N_0}{N}$$

For carbon-14 the source gives exactly this form, $t = \ln(N_0/N) \cdot 8267$ years. Two readings help. The ratio $N_0/N$ is how many times the parent has shrunk, and the log counts the number of "e-folds" of shrinking. Each e-fold costs one mean life. So a sample down to $1/e$ of its starting amount is about 8,267 years old for carbon-14, and a sample at one half is exactly one half-life old.

Two different isotopes cover different time scales because $\lambda$ differs by orders of magnitude.

**Carbon-14** has a half-life of 5,730 years in the figure the radiometric dating article uses. Radiocarbon dating is "generally limited to dating samples no more than 50,000 years old," which suits recent organic material. The suitable materials listed include wood, charcoal, unburnt bone, shells, peat, seeds and textiles. The clock starts when an organism stops taking in carbon, so what you date is a death, not a formation.

**Potassium-argon** uses potassium-40, which has a half-life of about $1.25 \times 10^9$ years. About 10.4% of its decays produce argon-40 (the article gives electron emission to calcium-40 as 89.59% of decays, and argon-40 comes from the other paths). Argon is a gas that cannot escape once a rock crystallizes, so a volcanic layer starts its clock at cooling: "when a rock crystallizes argon stops being able to pass through it," and quickly cooled lavas are described as nearly ideal samples. Here the measured quantity is the daughter that accumulated, not the parent that remains, and the K-Ar article gives $t \approx 1.737 \times 10^{10} \cdot (A/K)$ for young rocks, where $A$ is radiogenic argon-40 and $K$ is remaining potassium-40. That simplified form stays within about 1% for rocks younger than roughly 40 million years.

The general daughter-based relation in the dating article is $D^* = D_0 + N(t)(e^{\lambda t} - 1)$, where $D^*$ is the daughter count now and $D_0$ the amount that was there at the start. Solving it for $t$ gives $t = \frac{1}{\lambda}\ln\!\left(1 + \frac{D^* - D_0}{N(t)}\right)$. It is the same logarithm of a ratio, with daughters counted instead of parents lost.

## How error propagates

A measurement never gives $N/N_0$ exactly. Write $r = N/N_0$ for the remaining fraction and suppose the lab reports it with an uncertainty $\sigma_r$. The age is $t(r) = \frac{1}{\lambda}\ln(1/r) = -\frac{1}{\lambda}\ln r$. The slope of that function is

$$\frac{dt}{dr} = -\frac{1}{\lambda r}$$

and for a small error the first-order estimate is $\sigma_t \approx \left|\frac{dt}{dr}\right|\sigma_r = \tau\cdot\frac{\sigma_r}{r}$. Three consequences follow from that one line.

Using $\tau = 1/\lambda$, the formula reads $\sigma_t \approx \tau\,\sigma_r/r$. The age error is the mean life times the relative error in the ratio. A sample measured to 3% gives an age good to 3% of the mean life, whatever the sample's age.

The age error depends on $r$ through the $1/r$. A sample with little parent left has a steep log curve at that point, so the same absolute error in the measured amount costs far more years. The fix is not a better formula, it is a better measurement of a smaller number.

A longer half-life scales the error in years by the same factor as it scales the age, so the relative precision of the age at a given $r$ is set by the measured ratio, not by which isotope you picked.

> [!example] Carbon-14, three samples
> Take $T_{1/2} = 5730$ years, so $\lambda = \ln 2/5730 \approx 1.2097 \times 10^{-4}$ per year and the mean life is $1/\lambda \approx 8267$ years. Suppose each sample's remaining fraction is measured with an absolute uncertainty of $\sigma_r = 0.01$.
>
> **Sample A, $r = 0.80$.** $t = 8267 \cdot \ln(1/0.80) = 8267 \times 0.2231 \approx 1845$ years. Error: $8267 \times 0.01/0.80 \approx 103$ years. So about $1845 \pm 103$ years.
>
> **Sample B, $r = 0.30$.** $t = 8267 \cdot \ln(1/0.30) = 8267 \times 1.2040 \approx 9953$ years. Error: $8267 \times 0.01/0.30 \approx 276$ years. So about $9953 \pm 276$ years.
>
> **Sample C, $r = 0.05$.** $t = 8267 \cdot \ln(1/0.05) = 8267 \times 2.9957 \approx 24765$ years. Error: $8267 \times 0.01/0.05 \approx 1653$ years. So about $24765 \pm 1653$ years.
>
> The same 0.01 error in the ratio gives a 103-year error on a young sample and a 1,653-year error on an old one. To check B by brute force, plug in the extremes: $r = 0.31$ gives about 9,682 years and $r = 0.29$ gives about 10,233 years, a spread of roughly $-271$ and $+280$ around the center, which matches the derivative estimate of 276.
>
> By hand, to redo A, compute $\ln(1/0.80)$ as $\ln 1.25 = 0.22314$, multiply by 8267, then divide 0.01 by 0.80 and multiply by 8267 again for the error.

The same scaling shows up in the potassium-argon form. Because the young-rock expression is $t \approx 1.737 \times 10^{10}\cdot (A/K)$, age is proportional to the ratio, so a 3% error in $A/K$ is a 3% error in age. At $A/K = 0.001$ that is an age of about 17.4 million years with an error near 0.5 million years.

## Why the practical limit exists

The general working limit for radiocarbon is about 50,000 years. It is not a rule about carbon. It is where $r$ gets too small to measure well. After 50,000 years the remaining fraction is $2^{-50000/5730} \approx 2^{-8.73} \approx 0.0024$, roughly a quarter of one percent of the original. The slope $1/(\lambda r)$ is by then large and the signal is tiny, which is what the 0.0024 calculation explains. The outer reach of about 58,000 to 62,000 years is the extreme case, where $r$ is near 0.0007 and only the best lab technique still reads a signal. In both cases the limit comes from the measurement, not from a change in the physics.

## Where the analogy breaks

The equation is exact. The inputs are what fail. Three assumptions sit behind $t = \frac{1}{\lambda}\ln\frac{N_0}{N}$, and the dating article states each one.

**The system stayed closed.** Neither parent nor daughter isotopes may have been lost from or added to the sample. For potassium-argon this matters because argon is lost if a rock is melted by geological processes such as metamorphism. The article describes a closure temperature below which a mineral is a closed system, with potassium-argon values of about 350 °C for mica to 500 °C for hornblende, and the age it gives is "the time at which the rock or mineral cooled to closure temperature."

**You know the starting amount.** $N_0$ is not measured, it is inferred. For daughter-based methods the initial daughter amount $D_0$ "either must be negligible or can be accurately estimated." Argon works because a molten rock expels it, so $D_0$ is close to zero at the start. Nothing in the algebra checks that.

**You know $\lambda$ well.** A half-life is itself a measurement. The radiocarbon article lists Libby's 1949 value of $5720 \pm 47$ years, the 1962 convention of 5,568 years that conventional radiocarbon ages still use, and a currently accepted value of $5{,}700 \pm 30$ years. The 5,730 used above is the figure from the dating article, and the spread across these values is its own source of systematic error, separate from the lab's $\sigma_r$. That is why the first-order formula above is a floor on the uncertainty, not the whole of it.

> [!warning] Precision is not accuracy
> $\sigma_t = \tau \cdot \sigma_r / r$, with $\tau = 1/\lambda$ the mean life and $r = N/N_0$, propagates random measurement error only. A leaked parent or daughter, a wrong starting amount or a convention mismatch shifts every sample the same way, and no amount of repeated measurement shrinks it. The derivative tells you how fast noise grows. It cannot tell you the model is wrong.

## Related Notes

- [[cs/statistics/exponential-distribution|Exponential Distribution]] - the survival curve $e^{-x/\beta}$ is the same shape as the decay curve, with mean life $\beta = 1/\lambda$
- [[cs/math/logarithms-and-exponentials|Logarithms and Exponentials]] - the inverse pair that lets you solve for $t$
- [[cs/math/derivatives-and-gradients|Derivatives and Gradients]] - the slope that turns an error in the ratio into an error in the age
- [[cs/statistics/poisson-distribution|Poisson Distribution]] - the count-based view of events in an interval, which the exponential complements

## Sources

- "Radiometric dating (Wikipedia)." https://en.wikipedia.org/wiki/Radiometric_dating . Supports the statement that a collection of atoms of a radioactive nuclide decays exponentially at a rate set by the half-life, the relation $\lambda = \ln 2$ over the half-life, the daughter-isotope equation $D^* = D_0 + N(t)(e^{\lambda t} - 1)$, the closure temperature definition and the quoted age it gives, the potassium-argon closure temperatures of about 350 °C (mica) to 500 °C (hornblende), the carbon-14 half-life of 5,730 years and the dating limit of about 58,000 to 62,000 years, and the three assumptions (closed system, negligible or estimable initial daughter, known $\lambda$).
- "Radiocarbon dating (Wikipedia)." https://en.wikipedia.org/wiki/Radiocarbon_dating . Supports the decay equation $N = N_0 e^{-\lambda t}$, the age formula $t = \ln(N_0/N) \cdot 8267$ years with the mean-life of 8,267 years, the 50,000-year general limit, the list of suitable materials, Libby's 1949 half-life of $5720 \pm 47$ years, the 1962 convention of 5,568 years, and the currently accepted value of $5{,}700 \pm 30$ years.
- "Potassium-argon dating (Wikipedia)." https://en.wikipedia.org/wiki/Potassium%E2%80%93argon_dating . Supports the potassium-40 half-life of about $1.25 \times 10^9$ years (from its total decay constant of $5.5305 \times 10^{-10}$ per year; the article's quoted $1.266 \times 10^9$ disagrees with that constant and with IAEA nuclear data, $1.248 \times 10^9$), electron emission to calcium-40 as 89.59% of decays with argon-40 from the other paths, quickly cooled lavas as nearly ideal samples, argon being trapped when a rock crystallizes and lost when it is melted, and the young-rock age expression $t \approx 1.737 \times 10^{10}(A/K)$ with under about 1% error below roughly 40 million years.
- The derivations (solving for $t$, the error propagation $\sigma_t = \tau\,\sigma_r/r$, the daughter-based rearrangement, the remaining fractions at 50,000 and 60,000 years) and the three-sample example's numbers follow from the equations cited above.
