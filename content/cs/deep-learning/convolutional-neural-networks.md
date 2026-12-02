---
title: Convolutional Neural Networks
description: Networks that exploit the spatial structure of images by sliding small shared filters across the input, learning translation-equivariant feature maps instead of treating every pixel independently.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - CNN
---

A photograph is not a bag of independent pixels. A cat in the top-left corner is the same cat in the bottom-right, and the pixels that matter sit next to each other. A plain [[cs/deep-learning/artificial-neural-networks|fully connected network]] throws that away: it wires every pixel to every unit and has to relearn "an edge" separately for every position. Convolutional networks build the structure of images into the architecture, and that single design choice is what made deep vision work.

> [!note] The idea
> A convolutional neural network slides small learnable filters across the input, so the same feature detector is applied at every location. This weight sharing plus local connectivity gives translation equivariance and cuts parameters by orders of magnitude, letting the network learn spatial [[cs/machine-learning/features-and-representations|features]] from edges up to objects.

![A 3 by 3 kernel slides over a 5 by 5 input grid, and each local patch produces one value of the output feature map.](cs/deep-learning/assets/convolution-sliding-kernel.svg)

## Convolution: local, shared weights

The core operation is convolution. A small filter (say 3x3 weights for each input channel) is placed over a patch of the input, multiplied elementwise, and summed to one number. A bias is added, then a nonlinearity is applied. The filter then slides to the next patch and repeats. Two properties fall out:

- **Local connectivity.** Each output depends only on a small neighborhood, matching the fact that image structure is local.
- **Weight sharing.** The same filter weights are reused at every position, so the network learns a detector once and applies it everywhere. This is why a CNN has far fewer parameters than a fully connected net on the same image.

One filter produces one feature map, a grid showing where that feature appears. A layer learns many filters in parallel, so it outputs a stack of feature maps. Early layers tend to learn edges and color blobs; deeper layers combine those into textures, parts, and eventually objects, exactly the layered [[cs/machine-learning/features-and-representations|representation learning]] that defines deep learning in [[cs/machine-learning/ai-vs-ml-vs-dl|AI vs ML vs DL]].

A filter is small in width and height, but it always covers **every input channel**. For a color image, a 3x3 filter is really 3x3x3, with a separate 3x3 set of weights for red, green, and blue. All the products are added into one number. So the number of filters, not the number of input channels, decides how many feature maps come out.

> [!example] One filter, two input channels
> A 3x3 input has two channels, $A$ and $B$. The filter is 2x2, with one set of weights per channel and a bias of $-1$. The stride is one, with no padding.
>
> $$A = \begin{bmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 2 & 1 & 0 \end{bmatrix} \quad B = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 2 \\ 0 & 1 & 1 \end{bmatrix} \qquad F_A = \begin{bmatrix} 1 & 0 \\ 0 & 1 \end{bmatrix} \quad F_B = \begin{bmatrix} 0 & 1 \\ -1 & 0 \end{bmatrix}$$
>
> **Top-left position.** In channel $A$, the patch is $\begin{bmatrix} 1 & 2 \\ 0 & 1 \end{bmatrix}$, and $F_A$ keeps its diagonal: $1 + 1 = 2$. In channel $B$, the patch is $\begin{bmatrix} 0 & 1 \\ 1 & 0 \end{bmatrix}$, and $F_B$ gives $1 - 1 = 0$. Add the channels and the bias: $2 + 0 - 1 = 1$. ReLU leaves it at 1.
>
> Work out the top-right position before you look at the table.
>
> | position | from $A$ | from $B$ | sum with bias | after ReLU |
> |---|---|---|---|---|
> | top-left | 2 | 0 | 1 | 1 |
> | top-right | 5 | 1 | 5 | 5 |
> | bottom-left | 1 | 0 | 0 | 0 |
> | bottom-right | 1 | 1 | 1 | 1 |
>
> Two channels went in, and one 2x2 feature map came out: $\begin{bmatrix} 1 & 5 \\ 0 & 1 \end{bmatrix}$. The filter has $2 \times 2 \times 2 = 8$ weights plus 1 bias, so 9 parameters, however large the image is. Eight filters like this would make 8 feature maps and use 72 parameters.

## Translation equivariance

Equivariance means that when the input changes, the output changes in the same way. For convolution, that change is a shift. With stride one, if you move a pattern one pixel to the right, its response also moves one pixel to the right, as long as you stay away from the image borders. That happens because the same weights are used everywhere. Larger strides and pooling only keep this property approximately.

*Invariance* is different. It means the output doesn't change at all. Convolution tells you where a feature is, and [[cs/deep-learning/pooling-and-cnn-architectures|pooling]] adds a little invariance by keeping less of that position. Convolution isn't naturally equivariant to rotation or changes in scale.

## Stride, padding, receptive field

Sliding the filter one step at a time is stride one; larger strides skip positions and shrink the output. Padding the input border with zeros keeps the output from shrinking every layer. As you stack convolutions, each unit sees a larger patch of the original image, its receptive field, so depth is how a CNN goes from local edges to global structure.

## How it learns

A CNN is trained like any other supervised network: a [[cs/machine-learning/loss-functions|loss]] scores its predictions, and [[cs/deep-learning/backpropagation|backpropagation]] with [[cs/machine-learning/gradient-descent|gradient descent]] adjusts the filter weights. The filters are not designed, they are learned from data, which is the whole break from the hand-engineered feature detectors that came before.

> [!example] Why AlexNet mattered
> The [[cs/history/deep-learning-revolution|2012 AlexNet result]] was a deep CNN that won ImageNet by more than ten percentage points over hand-engineered approaches. It learned better image features than decades of human feature engineering, and it ran because the [[cs/math/linear-algebra-fundamentals|matrix arithmetic]] of convolution maps perfectly onto GPUs. Downsampling and the deeper-network arc are covered in [[cs/deep-learning/pooling-and-cnn-architectures|pooling and CNN architectures]].

## Related Notes

- [[cs/deep-learning/artificial-neural-networks|Artificial Neural Networks]], the fully connected baseline a CNN improves on
- [[cs/deep-learning/pooling-and-cnn-architectures|Pooling and CNN Architectures]], downsampling and the LeNet to ResNet arc
- [[cs/machine-learning/features-and-representations|Features and Representations]], the layered features a CNN learns
- [[cs/deep-learning/backpropagation|Backpropagation]] and [[cs/machine-learning/gradient-descent|Gradient Descent]], how the filters are trained
- [[cs/history/deep-learning-revolution|The Deep Learning Revolution]], AlexNet and the GPU turning point
- [[cs/machine-learning/ai-vs-ml-vs-dl|AI vs ML vs DL]], why learned features are the deep learning claim

## Sources

- "Convolutional neural network," Wikipedia. https://en.wikipedia.org/wiki/Convolutional_neural_network . Supports convolution with shared local filters, weight sharing, feature maps, stride/padding, receptive fields, and translation equivariance.
- Stanford CS231n, "Convolutional Networks." https://cs231n.github.io/convolutional-networks/ . Supports filters covering the full depth of the input, one feature map per filter, local connectivity, parameter sharing, the layered edge-to-object feature hierarchy, and stride/padding mechanics.
- Goodfellow, Bengio, Courville, *Deep Learning*, MIT Press. https://www.deeplearningbook.org/contents/convnets.html . Supports convolution as the operation, sparse interactions, parameter sharing, the definition of equivariance, and convolution not being naturally equivariant to scale or rotation (Chapter 9).
