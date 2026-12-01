---
title: Pooling and CNN Architectures
description: How pooling downsamples feature maps for efficiency and invariance, and how the LeNet to AlexNet to ResNet arc shows that depth, made trainable, is what scaled convolutional networks.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases: []
---

A [[cs/deep-learning/convolutional-neural-networks|convolutional network]] that only ever convolved would carry full-resolution feature maps through every layer, which is wasteful and brittle. Two ideas fix that. Pooling shrinks the maps between convolutions, and better architectures figured out how to stack many layers without training falling apart. The history of image models is mostly the history of making networks deeper without breaking them.

> [!note] The idea
> Pooling downsamples feature maps by summarizing each small region with one value, buying efficiency and a bit of translation invariance. The progression from LeNet to AlexNet to ResNet shows the same lesson repeated: the payoff is depth, and each architecture is a trick for making more depth trainable.

## Pooling: summarize and shrink

After a convolution, a pooling layer slides a small window over each feature map and replaces the window with a single summary. Max pooling takes the largest value, keeping the strongest response; average pooling takes the mean. The effect is to reduce the map's height and width, which cuts computation for later layers and gives small translation invariance, because a feature that shifts by one pixel can still land in the same pooled cell. Pooling has no learned weights of its own; it is a fixed downsampling step between learned convolutions.

Two settings decide the output size: the window size and the **stride**, which is how far the window moves each time. The most common choice is a 2x2 window with a stride of 2, so the windows don't overlap and the height and width are both cut in half. With no padding, an input of width $W$, a window of width $F$, and a stride of $S$ give an output of width $(W - F)/S + 1$. Height works the same way.

> [!example] Pool a 4x4 map
> Use a 2x2 window with a stride of 2. The output is $(4 - 2)/2 + 1 = 2$ wide and 2 tall. Find the max-pooled map before you read on.
>
> $$\begin{bmatrix} 1 & 3 & 2 & 0 \\ 4 & 2 & 1 & 5 \\ 0 & 1 & 6 & 2 \\ 2 & 3 & 1 & 1 \end{bmatrix}$$
>
> - **Max pooling:** $\begin{bmatrix} 4 & 5 \\ 3 & 6 \end{bmatrix}$. The top-left value is the largest of 1, 3, 4, and 2.
> - **Average pooling:** $\begin{bmatrix} 2.5 & 2 \\ 1.5 & 2.5 \end{bmatrix}$. The top-left value is $(1 + 3 + 4 + 2)/4$.
>
> Max pooling keeps each window's strongest response, while averaging blends all four. If you move the 4 one pixel to the right, swapping it with the 2, the max-pooled output doesn't change. If you move it another pixel, it crosses into the next window, and the output does change. With a stride of 1, the output would be 3x3, so the map would barely shrink.

> [!warning] Pooling is not mandatory
> Modern designs sometimes drop pooling in favor of strided convolutions that downsample and learn at the same time. Pooling is a useful default, not a law. The invariance it grants is also a tradeoff, since discarding position information can hurt tasks that need it.

## The architecture arc

Stacking convolution and pooling into a classifier is old; making it deep and trainable is what took time.

- **LeNet-5 (LeCun, 1998)** established the template: convolution, pooling, convolution, pooling, then fully connected layers, trained by [[cs/deep-learning/backpropagation|backpropagation]]. It read handwritten digits, most famously to read bank checks.
- **AlexNet (2012)** was the same template scaled up: eight learned layers, [[cs/deep-learning/activation-functions|ReLU]] activations, dropout, and GPU training. It won ImageNet by a wide margin and started the modern era, the story told in [[cs/history/deep-learning-revolution|the deep learning revolution]] note.
- **ResNet (He et al., 2015)** took on a surprising problem: making a plain network deeper could raise its error on the *training* set. Overfitting can't explain that, because an overfit model does well on its training data. In a residual block, the layers compute a change $F(x)$ and a skip connection adds the input back, so the output is $F(x) + x$. If a block's best move is to leave its input alone, it only has to push $F(x)$ toward zero. The authors argue that this is easier to optimize than learning to copy the input through a stack of nonlinear layers. Networks of up to 152 layers trained well, and an ensemble of residual networks won the ImageNet 2015 classification task.

> [!warning] Why did deeper plain networks get worse?
> ResNet is often explained as a fix for [[cs/deep-learning/vanishing-and-exploding-gradients|vanishing gradients]]. The paper says vanishing gradients were unlikely to be the cause here. Its plain networks used [[cs/deep-learning/batch-and-layer-normalization|batch normalization]], and the authors checked that neither the forward signals nor the backward gradients vanished. They suspected that deep plain networks learn extremely slowly, but left the cause open.

The through-line is depth. Each jump added layers, and each needed one enabling trick, ReLU and GPUs for AlexNet, residual connections for ResNet, to keep [[cs/machine-learning/gradient-descent|gradient descent]] working at that depth.

> [!tip] Depth is the point
> More layers means a longer chain of [[cs/machine-learning/features-and-representations|learned representations]], from edges to parts to objects. The architectures differ mostly in how they keep training stable as that chain gets longer, which is also why [[cs/deep-learning/regularization-in-deep-learning|regularization]] like dropout and batch normalization shows up alongside them.

## Related Notes

- [[cs/deep-learning/convolutional-neural-networks|Convolutional Neural Networks]], the convolution operation these architectures stack
- [[cs/history/deep-learning-revolution|The Deep Learning Revolution]], AlexNet in historical context
- [[cs/deep-learning/activation-functions|Activation Functions]], the ReLU that helped AlexNet train
- [[cs/deep-learning/regularization-in-deep-learning|Regularization in Deep Learning]], dropout and batch norm used in these models
- [[cs/machine-learning/gradient-descent|Gradient Descent]], what residual connections keep working at depth
- [[cs/machine-learning/ai-vs-ml-vs-dl|AI vs ML vs DL]], the deep learning layer these models define

## Sources

- "Convolutional neural network," Wikipedia. https://en.wikipedia.org/wiki/Convolutional_neural_network . Supports max/average pooling as downsampling with translation invariance, LeNet-5 (LeCun, 1998), and the AlexNet template.
- "AlexNet," Wikipedia. https://en.wikipedia.org/wiki/AlexNet . Supports AlexNet (2012) as a deep CNN with ReLU, dropout, and GPU training that won ImageNet by a large margin.
- Kaiming He, Xiangyu Zhang, Shaoqing Ren, and Jian Sun, "Deep Residual Learning for Image Recognition," 2015. https://arxiv.org/abs/1512.03385 . Supports deeper plain networks having higher training error, the F(x)+x residual form and the claim that it is easier to optimize, vanishing gradients being an unlikely cause in plain networks with batch normalization, networks of up to 152 layers gaining accuracy from depth, and an ensemble of residual networks winning the ILSVRC 2015 classification task.
- Stanford CS231n, "Convolutional Networks." https://cs231n.github.io/convolutional-networks/ . Supports pooling mechanics, the output-size formula, 2x2 max pooling with stride 2 as the most common setting, strided-convolution alternatives, and typical convolution/pool/fully-connected layer patterns.
