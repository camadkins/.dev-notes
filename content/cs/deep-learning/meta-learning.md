---
title: Meta-Learning
description: Learning to learn - training across many tasks so a model can pick up a new task from a handful of examples, with MAML as the flagship idea.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - MAML
---

Show a child one picture of an okapi and they will recognize okapis for the rest of their life. Show a conventionally trained neural network one picture and it has learned almost nothing, because ordinary [[cs/machine-learning/supervised-learning]] treats every new task as a fresh start requiring thousands of labeled examples. Meta-learning closes that gap by moving the learning up a level: instead of learning one task from many examples, the system learns *across many tasks* how to learn, so that the next task takes only a few examples.

> [!note] The idea
> Treat entire tasks the way ordinary training treats examples. Over many learning episodes, improve the learning algorithm itself (its comparisons, its memory, or its starting point) so that adaptation to a new task becomes fast and data-cheap. The literature calls this "learning to learn."

## Why one level up

Every learning algorithm carries an inductive bias, a set of built-in assumptions about the data, and no single bias works well everywhere. Ordinary training fixes the algorithm and fits the data. Meta-learning instead uses experience from many learning episodes to improve the algorithm, a framing the Hospedales et al. survey (2020) uses to distinguish it from solving each task from scratch with a hand-designed learner. The payoff shows up exactly where deep learning is weakest: settings with a data bottleneck, where a big net would simply memorize its handful of examples (the same failure mode that [[cs/deep-learning/regularization-in-deep-learning]] fights within a single task).

## Few-shot learning, the benchmark setting

The standard proving ground is few-shot classification: learn a task from only a small number of labeled examples per class. Benchmarks phrase it as N-way K-shot, distinguish among N classes given K labeled examples of each. One-shot learning is the special case K = 1, generalizing from exactly one example per class. Each task's data is split in two. The **support set** is the few labeled examples the model learns from, so an N-way K-shot task has $N \times K$ of them. The **query set** is different examples from the same classes, used to check how well the model learned. Zero-shot learning is the limiting case where the target class has no examples at all and the task must be generalized from other classes.

A meta-learner is trained on a stream of small tasks of this shape (different classes each time) and evaluated on its ability to handle a task built from classes it has never seen.

## Three families of approach

The field sorts roughly into three strategies, differing in *what* gets learned at the meta level:

**Metric-based** methods learn an embedding space and a comparison function, then classify new examples by similarity to the few labeled ones, in the spirit of nearest neighbors. Siamese networks, matching networks, and prototypical networks (which compare against a learned prototype per class) are the canonical examples.

**Model-based** methods build fast adaptation into the architecture itself, typically through some form of internal or external memory. Memory-augmented neural networks are the representative case: the network's stored state, not gradient updates, carries the new task.

**Optimization-based** methods keep ordinary gradient training but learn a better optimization process or starting point, so that a few gradient steps suffice. MAML and its relatives (Reptile, the LSTM meta-learner) live here.

## MAML: learn an initialization worth fine-tuning

Model-Agnostic Meta-Learning (Finn, Abbeel, and Levine, 2017) is the cleanest expression of the optimization-based idea. "Model-agnostic" means it assumes nothing about the architecture beyond one thing: the model is trained with [[cs/machine-learning/gradient-descent]]. That makes it applicable to essentially any modern network, including any [[cs/deep-learning/artificial-neural-networks|artificial neural network]] you would train normally.

![MAML's inner loop adapts to each task while the outer loop improves the shared initialization](cs/deep-learning/assets/maml-loops.svg)

The mechanism is two nested loops. The **inner loop** takes the current shared parameters $\theta$ and adapts a copy to one specific task using a small number of gradient steps on that task's support set. With one step, for task $i$:

$$\theta'_i = \theta - \alpha\, \nabla_\theta L_i^{\text{support}}(\theta)$$

The **outer loop** then asks the meta-question: after that cheap adaptation, how well does the adapted model do on **different examples from the same task**, the query set? It updates $\theta$ itself, using the total query loss across a batch of tasks:

$$\theta \leftarrow \theta - \beta\, \nabla_\theta \sum_i L_i^{\text{query}}(\theta'_i)$$

Here $\alpha$ and $\beta$ are the two learning rates. The inner step measures its loss at $\theta$, while the outer update measures its loss at the adapted $\theta'_i$. The outer update still changes the original $\theta$, so its gradient goes back through the inner step.

> [!example] One inner step and one outer update
> Use one parameter and one task, starting at $\theta = 0$ with $\alpha = 0.25$ and $\beta = 0.1$. The task's support loss is $(\theta - 4)^2$. Its query loss is $(\theta - 3)^2$, because different examples give a slightly different loss.
>
> 1. **Inner step, support loss:** the gradient at 0 is $2(0 - 4) = -8$, so $\theta' = 0 - 0.25(-8) = 2$.
> 2. **Query loss at $\theta'$:** $(2 - 3)^2 = 1$. Its slope with respect to $\theta'$ is $2(2 - 3) = -2$.
> 3. **Back through the inner step:** $\theta' = \theta - 0.25 \times 2(\theta - 4) = 0.5\theta + 2$, so nudging $\theta$ moves $\theta'$ half as much. By the [[cs/math/derivatives-and-gradients|chain rule]], the outer gradient is $-2 \times 0.5 = -1$.
> 4. **Outer update:** $\theta = 0 - 0.1(-1) = 0.1$.
>
> To check, adapt again from 0.1: $\theta' = 0.5(0.1) + 2 = 2.05$. The query loss is now $(2.05 - 3)^2 \approx 0.90$, down from 1. The starting point got better because adapting from it now works better. If you left out the 0.5, the outer gradient would be $-2$, twice as large as it should be. With many tasks, you add up their outer gradients before updating.

The separate query set matters. If the outer loop reused the support set, a model could score well by memorizing those few examples. New examples test what MAML is meant to improve: how well the model works on the rest of the task after adapting.

Nothing about the trained model is exotic; what is special is where it starts. MAML deliberately optimizes for maximal sensitivity to fine-tuning, an initialization from which a few steps in any task's direction go a long way.

Finn et al. demonstrated the recipe on few-shot image classification (where it was state-of-the-art on standard benchmarks at publication), few-shot regression, and reinforcement learning with neural network policies, which is a strong argument that the idea really is model-agnostic.

> [!example]
> A 5-way 1-shot episode: hand the meta-trained model one labeled photo each of five animal species it has never seen, let it take a few gradient steps on those five images (the support set), then ask it to classify new photos of those species (the query set). A network trained from scratch on five images would be hopeless. A MAML-trained network can do this because thousands of earlier episodes shaped its initialization for exactly this kind of quick pivot.

## Related Notes

- [[cs/machine-learning/supervised-learning]], the one-task-many-examples baseline meta-learning generalizes
- [[cs/machine-learning/gradient-descent]], the machinery MAML's inner and outer loops both run on
- [[cs/deep-learning/artificial-neural-networks]], the models being meta-trained
- [[cs/deep-learning/regularization-in-deep-learning]], the within-task answer to scarce data; meta-learning is the across-task answer
- [[cs/machine-learning/ai-vs-ml-vs-dl]], where all of this sits in the wider field

## Sources

- Finn, Abbeel, Levine, "Model-Agnostic Meta-Learning for Fast Adaptation of Deep Networks," ICML 2017: https://arxiv.org/abs/1703.03400 (the inner and outer updates, and the separate datapoints for the meta-update in Algorithm 2)
- Hospedales, Antoniou, Micaelli, Storkey, "Meta-Learning in Neural Networks: A Survey," 2020: https://arxiv.org/abs/2004.05439 (the learning-across-episodes framing, and support and query sets)
- Wikipedia, "Meta-learning (computer science)": https://en.wikipedia.org/wiki/Meta-learning_%28computer_science%29
- Wikipedia, "Few-shot learning": https://en.wikipedia.org/wiki/Few-shot_learning
