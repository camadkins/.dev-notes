---
title: Backpropagation
description: How a multilayer network computes the gradient of its loss with respect to every weight, by applying the chain rule backward through the computation graph, one reused local derivative at a time.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - back-propagation
  - reverse-mode-autodiff
---

A single unit is easy to train because you can see how each weight touches the output. A deep network is not, because a weight in an early layer influences the loss only through a long chain of later units. To improve that weight with [[cs/machine-learning/gradient-descent]] you need its [[cs/math/derivatives-and-gradients|partial derivative]] of the loss, and computing all of those derivatives by hand, one per weight, would be hopeless for a network with millions of them. Backpropagation is the bookkeeping that makes it tractable: it computes every gradient in a single organized sweep backward through the network, reusing work at each step.

> [!note] The idea
> Backpropagation computes the gradient of the loss $J$ with respect to every weight by applying the chain rule from the output backward to the inputs. Represent the network as a computation graph of simple operations. In one forward pass each node records its value; in one backward pass each node multiplies the gradient arriving from downstream by its own local derivative and passes the product upstream. Because each intermediate result is computed once and reused, the whole gradient costs about as much as the forward pass.

## The Computation Graph

Write the network as a computation graph, the same structure a framework like TensorFlow builds internally. Each node is a primitive operation (a multiply, an add, an exponential, a division), edges carry values, and the final node is the loss $J$. A complicated function $f(\mathbf{w}, \mathbf{x})$ becomes a chain of tiny functions, and the key point is that every primitive has a local derivative you already know. Multiplication, addition, and the [[cs/deep-learning/activation-functions|activation]] functions all have simple, closed-form derivatives.

The forward pass just evaluates the graph left to right on a given input, and each node stores the value it produced. Those stored values are exactly what the backward pass will need.

## The Backward Pass

Now [[cs/dsa/topological-sorting|walk the graph in reverse]]. Seed the output with $\frac{\partial J}{\partial J} = 1$. At every node, take the gradient flowing in from its downstream neighbor and multiply by the node's own local derivative. That product is the gradient with respect to the node's inputs, which you then send further upstream. This is nothing more than the [[cs/math/derivatives-and-gradients|chain rule]] (that note builds it up from small examples), $\frac{\partial J}{\partial a} = \frac{\partial J}{\partial b}\frac{\partial b}{\partial a}$, applied one edge at a time.

When a value feeds more than one downstream node, the multivariate chain rule says to sum the contributions along every path from $J$ back to that value. Adding up the paths is the only wrinkle, and it falls out of the same mechanical rule.

![A two-layer network with the forward pass flowing left to right and the gradient of the loss propagating right to left back to every weight](cs/deep-learning/assets/mlp-backprop.svg)

## Why It Is Efficient

The reason backpropagation wins is reuse. The gradient at an early layer is built from gradients already computed at later layers, so [[cs/dsa/dynamic-programming|nothing downstream is recalculated]]. Once you have $\frac{\partial J}{\partial b}$ for some node, computing $\frac{\partial J}{\partial a}$ for the node feeding it is a single local multiplication, and it does not matter whether that node is near the output or deep inside the network. You can run the process indefinitely backward.

Formally, backpropagation is a special case of reverse-mode automatic differentiation. This modularity was the breakthrough that revived multilayer networks: David Rumelhart, Geoffrey Hinton, and Ronald Williams popularized the method in their 1986 paper "Learning representations by back-propagating errors" in *Nature*, and it has been the engine of neural network training ever since.

## The Training Loop

Backpropagation is one stage of a five-step loop that repeats over the data:

1. Submit an input $\mathbf{x}$ to the network.
2. Feed forward to produce the output.
3. Compute the network's [[cs/machine-learning/loss-functions|loss]] against the true label.
4. Propagate the error backward to get the loss gradient with respect to every weight.
5. Update the weights by stepping against that gradient.

Step 5 is [[cs/machine-learning/gradient-descent]]. In practice the updates are accumulated over a mini-batch of examples before stepping, which is stochastic gradient descent, and modern frameworks handle steps 2 and 4 automatically through automatic differentiation over the computation graph.

> [!example]
> Take one sigmoid unit, $f = \dfrac{1}{1 + e^{-(w_0 x_0 + w_1 x_1)}}$, with $w_0 = 3$, $w_1 = -1$, $x_0 = 1$, $x_1 = 4$.
>
> **Forward.** The weighted sum is $c = 3(1) + (-1)(4) = -1$, so $f = \sigma(-1) \approx 0.269$.
>
> **Backward.** The [[cs/deep-learning/activation-functions|sigmoid]] has the tidy derivative $\sigma'(c) = \sigma(c)\,(1 - \sigma(c)) \approx 0.2689 \times 0.7311 \approx 0.1966$. By the chain rule each weight's gradient is that local derivative times its input:
> $$\frac{\partial f}{\partial w_0} \approx 0.1966 \times x_0 = 0.1966, \qquad \frac{\partial f}{\partial w_1} \approx 0.1966 \times x_1 = 0.7864$$
>
> So $\nabla_{\mathbf{w}} f \approx [0.1966,\ 0.7864]$. Because this formula is modular, the same two-line calculation drops into any spot in a much larger graph.

That example has no loss and no hidden layer. The next one has both, so you can follow the error back to a weight that never touches the output directly.

> [!example] From the loss back to a hidden weight
> Here's a small network with one sigmoid hidden unit, a linear output, and no biases:
>
> $$z = w_1 x, \qquad h = \sigma(z), \qquad \hat{y} = w_2 h, \qquad J = \tfrac{1}{2}(\hat{y} - y)^2$$
>
> Use $x = 2$, $w_1 = 0.5$, $w_2 = 1.5$, and target $y = 0$.
>
> **Forward.** $z = 1$, so $h = \sigma(1) \approx 0.7311$, $\hat{y} \approx 1.0966$, and $J \approx 0.6013$.
>
> **Backward.** Start at the loss. Each line multiplies a gradient you already have by one local derivative.
>
> | gradient | calculation | value |
> |---|---|---|
> | $\partial J / \partial \hat{y}$ | $\hat{y} - y$ | 1.0966 |
> | $\partial J / \partial w_2$ | $1.0966 \times h$ | 0.8017 |
> | $\partial J / \partial h$ | $1.0966 \times w_2$ | 1.6449 |
> | $\partial J / \partial z$ | $1.6449 \times h(1 - h) = 1.6449 \times 0.1966$ | 0.3234 |
> | $\partial J / \partial w_1$ | $0.3234 \times x$ | 0.6468 |
>
> $w_1$ never touches the output, but its gradient comes from the same chain. The 1.0966 is worked out once and used for both $w_2$ and $h$. That's the reuse that makes backprop cheap. It also explains why $\partial J / \partial h$ must use the *old* $w_2$: find all the gradients before you update any weight.
>
> **Update.** With $\eta = 0.1$, $w_1$ becomes $0.5 - 0.0647 \approx 0.4353$ and $w_2$ becomes $1.5 - 0.0802 \approx 1.4198$. Run the forward pass again, and the loss falls from about 0.6013 to about 0.5008.
>
> **Try it.** If the target were exactly 1.0966, what would every gradient be? They'd all be about 0. Each one is a multiple of $\hat{y} - y$, so with no error there's nothing to send back.

## Related Notes

- [[cs/deep-learning/artificial-neural-networks]] is the multilayer structure backpropagation trains
- [[cs/math/derivatives-and-gradients]] teaches the chain rule with one path and with several
- [[cs/machine-learning/gradient-descent]] consumes the gradients backpropagation produces
- [[cs/deep-learning/activation-functions]] supply the local derivatives the backward pass multiplies
- [[cs/machine-learning/loss-functions]] define the quantity $J$ whose gradient is being computed
- [[cs/math/linear-algebra-fundamentals]] for gradients as vectors of partial derivatives
- [[cs/machine-learning/ai-vs-ml-vs-dl]] for where training fits in the deep learning picture

## Sources

- https://en.wikipedia.org/wiki/Backpropagation (efficient chain-rule computation of the loss gradient; a special case of reverse-mode automatic differentiation; layer-by-layer reuse avoids recomputation)
- https://en.wikipedia.org/wiki/David_Rumelhart ("Learning representations by back-propagating errors," Rumelhart, Hinton, Williams, *Nature*, 1986)
- https://cs231n.github.io/optimization-2/ (Stanford CS231n: backpropagation as local gradient flow through a computation graph)
- https://en.wikipedia.org/wiki/Automatic_differentiation (reverse accumulation / reverse mode, of which backpropagation is a special case)
- https://en.wikipedia.org/wiki/Chain_rule (the derivative rule the backward pass applies repeatedly)
- https://www.deeplearningbook.org/contents/mlp.html (Goodfellow, Bengio, Courville, *Deep Learning*, ch. 6: the back-propagation algorithm)
- University of Nebraska, "Basic Artificial Neural Networks" lecture slides
