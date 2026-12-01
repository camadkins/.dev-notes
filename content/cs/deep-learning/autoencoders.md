---
title: Autoencoders
description: A network trained to copy its input to its output, forced through a narrow latent bottleneck so it must learn a compressed representation, and its generative cousin the variational autoencoder.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - variational-autoencoder
  - latent-space
---

Copying the input to the output sounds pointless, and it is, right up until you make it hard. An autoencoder is a network trained to reproduce whatever you feed it, but the network is built with a narrow waist in the middle, a hidden layer smaller than the input. The data has to squeeze through that waist and come back out looking like it went in. With less room in the middle, the network usually can't pass every detail through, so training pushes it to encode the attributes that help most with the reconstruction. The task is trivial; the constraint is where the learning lives.

> [!note] The idea
> An autoencoder learns the identity function under a constraint. An encoder $f$ maps input $x$ to a latent code $z = f(x)$, and a decoder $g$ maps back to reconstruct $x' = g(z)$. Training minimizes reconstruction error between $x$ and $x'$. Because $z$ is forced to be small (or otherwise regularized), the code can become a compressed, learned [[cs/machine-learning/features-and-representations|representation]] of the data rather than a copy of it.

## Encoder, Bottleneck, Decoder

The network splits into two subnetworks that meet in the middle. The encoder $f(\cdot)$ maps each input to an embedded, or latent, representation. The decoder $g(\cdot)$ maps that representation back into input space. What connects them is a loss you already know: reconstruction is scored with square loss for real-valued inputs or cross-entropy for binary ones, so training an autoencoder is ordinary [[cs/machine-learning/gradient-descent]] on a [[cs/machine-learning/loss-functions|reconstruction loss]]. There are no labels involved, which makes this a form of [[cs/machine-learning/unsupervised-learning]]: the input is its own target.

![Encoder maps the input down to a small latent code, the bottleneck, and the decoder reconstructs the input from that code](cs/deep-learning/assets/encoder-bottleneck-decoder.svg)

The width of the bottleneck defines the two regimes. An **undercomplete** autoencoder has a hidden layer smaller than the input, so the latent space has fewer dimensions than the data. That rules out copying the input straight across and pushes the network to compress, but it doesn't rule out memorizing. With enough capacity, an encoder could give each training example its own number, even in a code with one dimension, and the decoder could look the example back up. The *Deep Learning* textbook notes that this extreme case doesn't happen in practice. It still shows why a small bottleneck alone doesn't guarantee a useful code, and why you check reconstruction on held-out data. An **overcomplete** autoencoder has a hidden layer larger than the input, which invites the trivial solution of copying the input straight through. To stop that, overcomplete autoencoders are regularized, for example by enforcing a sparsity constraint so that most latent units sit near zero for any given input.

Compression is the right way to picture what happens. The autoencoder is doing lossy compression: the code keeps what helps most with the reconstruction, and the lost detail can't be recovered. (Lossless compression, such as [[cs/dsa/huffman-coding|Huffman coding]], gives back the exact original.) There is a clean special case that anchors the intuition: a linear autoencoder with one hidden layer trained under square loss recovers [[cs/machine-learning/pca-and-dimensionality-reduction|principal component analysis]], finding the linear projection of the data that preserves the most variance. Nonlinear autoencoders generalize that idea to curved, low-dimensional structure.

## Why the Latent Code Is Useful

The reconstruction is rarely the point. The interesting object is $z$, the code sitting in the bottleneck, because a good code captures the data's underlying factors in a compact form. That makes autoencoders a workhorse for a few jobs. They give you unsupervised pre-training: train an autoencoder on a pile of unlabeled data, keep the encoder as a feature extractor, then train a small classifier on top with whatever labeled data you have. They produce embeddings for retrieval, where similar inputs land near each other in latent space. And they compress.

Variants shape the code in different ways. A **denoising** autoencoder is fed a corrupted input $\tilde{x}$ and asked to reconstruct the clean $x$, which forces it to learn the structure of the data manifold instead of the identity map. A **sparse** autoencoder penalizes the latent activations, often with a target sparsity enforced through KL divergence (explained in the VAE section below), so only a few units fire per input. A **contractive** autoencoder penalizes the sensitivity of the code to input changes, making the representation robust to small perturbations. Each is the same core idea with a different constraint on $z$.

## Variational Autoencoders: From Compression to Generation

A plain autoencoder gives you a code for each training instance, but the latent space between those codes is a wilderness. Sample a random point in it, decode, and you usually get garbage, because nothing ever forced the codes to fill the space in an organized way. A variational autoencoder (VAE), introduced by Kingma and Welling in 2013, fixes this by turning the autoencoder into a proper generative model, one that can draw brand-new instances that resemble the training data.

The change is that the encoder stops outputting a single code and instead outputs the parameters of a distribution. For each latent dimension $i$ it emits a mean $\mu_i$ and a standard deviation $\sigma_i$, and the actual code is sampled, $z_i \sim \mathcal{N}(\mu_i, \sigma_i^2)$ (here $\sigma_i$ is a standard deviation), then decoded. The loss adds a second term to the reconstruction error: a regularizer that pulls the encoder's distribution toward a standard [[cs/statistics/normal-distribution|Gaussian]] $\mathcal{N}(0, I)$, measured by KL divergence.

**KL divergence** is a number for how different one distribution $q$ is from another, $p$:

$$D_{\text{KL}}(q \,\|\, p) = E_{z \sim q}\big[\ln q(z) - \ln p(z)\big]$$

Draw samples from $q$ and see how much more likely each one is under $q$ than under $p$, on a log scale. KL divergence is the average. It's never negative, and it's zero only when the two distributions are the same. It also isn't a true distance, because swapping $q$ and $p$ usually changes the answer. With a Gaussian encoder and a standard normal prior, each latent dimension's KL divergence has a simple formula:

$$\tfrac{1}{2}\left(\mu_i^2 + \sigma_i^2 - 1 - \ln \sigma_i^2\right)$$

With $\mu_i = 0$ and $\sigma_i = 1$, it already matches the prior, so the penalty is 0. Moving the mean to $\mu_i = 1$ makes it 0.5. Keeping $\mu_i = 0$ but shrinking the spread to $\sigma_i = 0.5$ makes it about 0.32. So the term pushes back when a code moves away from the center or becomes too narrow, while the reconstruction loss pushes the codes to stay distinct.

That standard normal target is called the prior, and it's what organizes the latent space. Once the codes are trained to look like samples from $\mathcal{N}(0, I)$, you can generate by drawing $z \sim \mathcal{N}(0, I)$ and decoding it, with no input image required. It's closely related to [[cs/statistics/maximum-likelihood-estimation|maximum likelihood]], which looks for parameters that make the training set probable under the model. A VAE can't easily maximize that likelihood directly, so it maximizes a lower bound on its log, called the ELBO.

> [!warning]
> You cannot backpropagate through a random sampling step, which is a problem because the VAE samples $z$ in the middle of the network. The fix is the reparameterization trick: instead of sampling $z \sim \mathcal{N}(\mu, \sigma^2)$ directly, sample noise $\epsilon \sim \mathcal{N}(0, 1)$ and compute $z = \mu + \epsilon \sigma$. Now the randomness lives in $\epsilon$, which has no parameters, and the gradient flows cleanly through $\mu$ and $\sigma$.

> [!example]
> Train a VAE on MNIST digits with a two-dimensional latent space, then walk a grid across that space and decode each point. The images morph smoothly: a 7 slides into a 9, which rounds into an 8, which opens into a 0. The latent axes end up standing in for interpretable factors like digit thickness, slant, and loop closure. Contrast this with a plain autoencoder, whose latent space has no such smooth, samplable structure. That contrast, an organized samplable prior versus a raw compressed code, is what separates a generative model from a compressor.

## Related Notes

- [[cs/deep-learning/artificial-neural-networks]] for the encoder and decoder building blocks
- [[cs/machine-learning/unsupervised-learning]] because an autoencoder learns from unlabeled data, its own input as target
- [[cs/machine-learning/loss-functions]] and [[cs/machine-learning/gradient-descent]] supply the reconstruction objective and the optimizer
- [[cs/machine-learning/features-and-representations]] on why the latent code is the real product
- [[cs/deep-learning/generative-adversarial-networks]] and [[cs/deep-learning/diffusion-models]] are the other two generative models in this section; a VAE organizes a latent prior, a GAN plays an adversarial game, and diffusion learns to denoise
- [[cs/statistics/normal-distribution]] and [[cs/statistics/maximum-likelihood-estimation]] underpin the VAE's Gaussian prior and training objective
- [[cs/machine-learning/ai-vs-ml-vs-dl]] for where generative deep learning sits in the bigger picture

## Sources

- https://arxiv.org/abs/1312.6114 (Kingma & Welling, 2013, "Auto-Encoding Variational Bayes": the VAE, the ELBO objective as a lower bound on the log-likelihood, the Gaussian KL formula, and the reparameterization trick)
- https://en.wikipedia.org/wiki/Kullback%E2%80%93Leibler_divergence (KL divergence's definition, that it's never negative, and that it isn't symmetric)
- https://en.wikipedia.org/wiki/Autoencoder (encoder/decoder structure, undercomplete vs overcomplete, denoising/sparse/contractive variants, PCA connection)
- https://en.wikipedia.org/wiki/Variational_autoencoder (VAE as a generative model, Gaussian latent, KL regularizer to a standard normal prior)
- https://www.deeplearningbook.org/contents/autoencoders.html (Goodfellow, Bengio, Courville, *Deep Learning*, ch. 14: autoencoders, how too much capacity lets even a one-dimensional code memorize, regularized autoencoders, the manifold view)
- https://en.wikipedia.org/wiki/Principal_component_analysis (the variance-maximizing linear projection a linear square-loss autoencoder recovers)
- University of Nebraska, "Autoencoders, GANs, and Diffusion Models" lecture slides
