---
title: Feature Attribution and Saliency
description: Asking a black box why. How gradients with respect to the input, not the weights, show which pixels a score is sensitive to, and how Integrated Gradients handles what a single gradient misses.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-23
updated:
aliases: []
---

A trained network predicts, but it does not explain. For a model deciding whether an image contains a tumor, or whether a signal is a threat, "the network says yes" is not enough; [[cs/ethics/the-responsibility-gap|you need to know why]], both to trust it and to catch it deciding for the wrong reason. Feature attribution is the interpretability tool that asks "which parts of the input drove this prediction," and for images the result is a heatmap over the pixels. It matters most exactly where models are used to make consequential, [[cs/law/gdpr-as-it-reaches-us-engineers|auditable decisions]].

> [!note] The idea
> The gradient of the predicted class score with respect to the input, not the weights, tells you how sensitive the score is to a tiny change in each input feature. The size of that gradient at each pixel is a saliency map: bright where a tiny change would move the score a lot, dark where it would barely move it. Dark does not mean unimportant. This is the same [[cs/deep-learning/backpropagation|backpropagation]] machinery used in training, pointed at the input image instead of the parameters. A single gradient is a local snapshot and can mislead, so Integrated Gradients improves on it by averaging gradients along a path from a baseline to the real input, then multiplying by how far each feature moved.

## Vanilla saliency: the gradient with respect to the input

The original method is disarmingly simple. Simonyan, Vedaldi, and Zisserman showed in 2013 that you can build a class saliency map for an image by computing the gradient of the class score with respect to the input pixels. Where that gradient is large, a small change in the pixel would swing the score a lot. Where it is near zero, a small change would barely move the score. That is a statement about tiny changes around this one image, and the next section shows how a pixel can matter a great deal and still have a gradient of zero. The key move is what you differentiate against. Training computes the gradient of the loss with respect to the weights, to update them. Saliency computes the gradient of the output with respect to the input, to explain it. Same [[cs/math/derivatives-and-gradients|chain rule]], opposite target, and the output is a heatmap you can lay over the image to see where the score is sensitive.

## Integrated Gradients: why one gradient is not enough

A single gradient has a blind spot: it is a local measurement at one point, and deep networks saturate. A feature can be fully responsible for a confident prediction and yet have a near-zero gradient there, because the score has already flattened out, so the vanilla map underweights it. Sundararajan, Taly, and Yan addressed this in 2017 with Integrated Gradients, which attributes a prediction by [[cs/math/integrals-and-the-fundamental-theorem|integrating the gradients]] along a straight-line path from a baseline input (typically a black image, representing "absence") to the actual input. For feature $i$, with input $x$, baseline $x'$, and class score $F$:

$$\text{IG}_i(x) = (x_i - x'_i) \int_0^1 \frac{\partial F\big(x' + \alpha (x - x')\big)}{\partial x_i}\, d\alpha$$

The integral is the average gradient along the path, as $\alpha$ moves the input from the baseline to its real value. The factor in front is how far the feature moved. You need both. For $F(x) = 2x$ with a baseline of 0, the average gradient is 2 whether the input is 1 or 10, but the attributions are $1 \times 2 = 2$ and $10 \times 2 = 20$, which match how much the score changed. In general, the attributions add up to $F(x) - F(x')$, a property the paper calls completeness.

> [!example] A feature that did everything and has a gradient of zero
> Take $F(x) = 1 - \text{ReLU}(1 - x)$, the paper's own example, with baseline 0 and input 2. The score climbs from 0 to 1 as $x$ goes from 0 to 1, then stays at 1.
>
> - **Saliency:** at $x = 2$ the curve is flat, so the gradient is 0. The only feature there is gets no credit.
> - **Integrated Gradients:** on the way from 0 to 2, the gradient is 1 for the first half and 0 for the second, so the average is 0.5. The attribution is $(2 - 0) \times 0.5 = 1$, exactly the change in the score.

Their method is derived to satisfy two axioms, Sensitivity and Implementation Invariance, that they show most known attribution methods violate, which is what gives it a principled footing rather than being one heuristic among many:

- **Sensitivity:** if the input and the baseline differ in only one feature and get different predictions, that feature must get some credit. The example above shows plain gradients breaking this rule.
- **Implementation Invariance:** if two networks give the same output for every possible input, they must get the same attributions, even if they're built differently. An explanation should depend on what the model computes, not how it was built.

> [!warning] A heatmap is a clue, not proof
> A saliency map shows where the score is sensitive. It doesn't prove which pixels the network relied on, and it can't say whether relying on them would be a good reason. It is still a useful lead: a bright watermark, hospital tag, or background texture suggests that the model may be right for the wrong reason. Then test the suspicion, for example by covering that region and checking whether the prediction changes. The same habit helps with images that fool a classifier, such as the unmodified real-world photos in ImageNet-A, where DenseNet-121 gets only about 2% right. For any model deployed in a setting where its decisions must be trusted and audited, attribution is part of the accountability the [[cs/geopolitics/ai-governance|governance of AI]] increasingly demands.

## Related Notes

- [[cs/deep-learning/backpropagation|Backpropagation]] - the same gradient machinery, differentiated against the input instead of the weights
- [[cs/deep-learning/convolutional-neural-networks|Convolutional Neural Networks]] - the image classifiers saliency and integrated gradients are usually applied to
- [[cs/deep-learning/transfer-learning|Transfer Learning]] - the pretrained models whose decisions you most often need to interpret
- [[cs/geopolitics/ai-governance|AI Governance]] - why interpretability and auditability matter where models make consequential decisions

## Sources

- Karen Simonyan, Andrea Vedaldi, and Andrew Zisserman, "Deep Inside Convolutional Networks: Visualising Image Classification Models and Saliency Maps," 2013. https://arxiv.org/abs/1312.6034 . Supports the class saliency map being computed as the gradient of the class score with respect to the input pixels, highlighting the image regions most influential to the classification (the vanilla gradient saliency method).
- Mukund Sundararajan, Ankur Taly, and Qiqi Yan, "Axiomatic Attribution for Deep Networks," 2017. https://arxiv.org/abs/1703.01365 . Supports the Integrated Gradients formula with its (input minus baseline) factor, the straight-line path from a baseline (e.g. a black image), completeness, the 1 - ReLU(1 - x) example, and the Sensitivity and Implementation Invariance axioms that most known attribution methods fail.
- Dan Hendrycks, Kevin Zhao, Steven Basart, Jacob Steinhardt, and Dawn Song, "Natural Adversarial Examples," 2019. https://arxiv.org/abs/1907.07174 . Supports ImageNet-A being made of real-world, unmodified images and DenseNet-121 reaching around 2% accuracy on it.
