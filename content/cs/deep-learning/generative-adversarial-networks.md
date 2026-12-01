---
title: Generative Adversarial Networks
description: Two networks locked in a game, a generator forging samples and a discriminator trying to catch them, trained together until the forgeries are good enough to pass as real.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - generator-discriminator
  - minimax-game
---

Most generative models are trained to imitate the data directly, by maximizing how probable the training set looks under the model. A generative adversarial network throws that out and sets up a contest instead. One network, the generator, produces fake samples. A second network, the discriminator, is handed a mix of real training data and the generator's fakes and has to call each one real or fake. The two train against each other. The generator gets better at forging, the discriminator gets better at detecting, and the whole thing improves by escalation. When it works, the generator's output is good enough that the discriminator can do no better than a coin flip.

> [!note] The idea
> A GAN, introduced by Goodfellow and colleagues in 2014, is a game between two networks. The generator $G(z)$ turns a random noise vector $z$ into a sample, aiming to match the training distribution. The discriminator $D(x)$ is a binary classifier estimating the probability that its input is real rather than generated. They train simultaneously with opposed objectives, and the target is a Nash equilibrium where neither network can improve by changing only itself.

## The Two Players

The generator takes a latent noise vector $z$, typically drawn from a standard [[cs/statistics/normal-distribution|Gaussian]] $\mathcal{N}(0, I)$, and maps it through a network to a sample in data space, an image, say. It never sees the real data directly. Its only signal about what real data looks like arrives secondhand, through the discriminator.

The discriminator is an ordinary binary classifier built on the same [[cs/deep-learning/artificial-neural-networks|neural network]] machinery as any other. It receives a sample, sometimes a real one pulled from the dataset and sometimes a fake from the generator, and outputs how real it thinks the sample is. It trains with the [[cs/machine-learning/loss-functions|cross-entropy loss]] you would use for any classification: label 1 for real, label 0 for fake. This is the part that makes GANs clever. The discriminator learns, from data, a rich measure of what real samples look like, and that measure becomes the training signal for the generator. There is no hand-designed loss telling the generator "make it look more like a face." The discriminator supplies that judgment and keeps sharpening it.

![The generator turns noise into fake samples, the discriminator sorts real from fake, and its verdict flows back as the gradient that trains the generator](cs/deep-learning/assets/gan-adversarial-loop.svg)

## The Minimax Game

Write the discriminator as $D$ with parameters $\theta^{(D)}$ and the generator as $G$ with parameters $\theta^{(G)}$. The discriminator wants to minimize its own classification cost $J^{(D)}$, correctly labeling real as real and fake as fake. The generator wants the opposite, for the discriminator to fail on the fakes. The simplest way to write that opposition is to have the generator minimize $J^{(G)} = -J^{(D)}$, a strictly zero-sum game: every bit the discriminator gains, the generator loses, and vice versa.

The discriminator's cost is cross-entropy on real samples plus cross-entropy on fakes. $E$ means the average:

$$J^{(D)} = -E_x\big[\ln D(x)\big] - E_z\big[\ln\big(1 - D(G(z))\big)\big]$$

The real-sample part doesn't depend on $G$, so in the zero-sum game the generator is really minimizing $E_z[\ln(1 - D(G(z)))]$. That runs into trouble when the discriminator confidently rejects the fakes. The GAN paper suggests having the generator maximize $\ln D(G(z))$ instead. Written as a cost, this is the **non-saturating** loss:

$$J^{(G)} = -E_z\big[\ln D(G(z))\big]$$

Both push the generator to make $D(G(z))$ larger, but their gradients are very different in size.

> [!example] Why the zero-sum generator gets stuck
> Early in training, the discriminator scores one real sample $D(x) = 0.9$ and one fake $D(G(z)) = 0.01$. Its cost is $-\ln 0.9 - \ln 0.99 \approx 0.105 + 0.010 = 0.115$, so it's winning easily.
>
> The discriminator gets its score from a [[cs/deep-learning/activation-functions|sigmoid]], $D = \sigma(a)$. The generator's gradient has to come back through $a$, so compare the two losses there. The sigmoid's slope is $D(1 - D)$, and the slope of $\ln u$ is $1/u$. By the [[cs/math/derivatives-and-gradients|chain rule]]:
>
> | generator loss | slope with respect to $a$ | at $D(G(z)) = 0.01$ |
> |---|---|---|
> | zero-sum, $\ln(1 - D)$ | $-\frac{1}{1 - D} \cdot D(1 - D) = -D$ | $-0.01$ |
> | non-saturating, $-\ln D$ | $-\frac{1}{D} \cdot D(1 - D) = -(1 - D)$ | $-0.99$ |
>
> Both slopes are negative, so both losses push $a$, and with it $D(G(z))$, upward. But the non-saturating signal is 99 times stronger, right when the generator needs it most.

Training runs both objectives at once through [[cs/machine-learning/gradient-descent]]. Each step draws a minibatch of real $x$ from the dataset and a minibatch of noise $z$ from the prior, then updates $\theta^{(G)}$ to lower $J^{(G)}$ and $\theta^{(D)}$ to lower $J^{(D)}$, often with the Adam optimizer. The solution being sought is not a minimum of a single loss but a Nash equilibrium of the game: a pair $(\theta^{(D)}, \theta^{(G)})$ where each player's parameters are a local best response to the other's. Each player is optimal given that its opponent does not move.

> [!warning]
> A GAN is minimizing two losses that pull against each other, not one, and that makes training famously unstable. The strict $J^{(G)} = -J^{(D)}$ formulation can starve the generator of gradient early on, when the discriminator is winning easily and confidently rejecting every fake. The non-saturating loss above keeps that gradient useful, but it doesn't make training stable on its own. With that loss, the game is no longer strictly zero-sum. There is also mode collapse, where the generator finds one output that reliably fools the discriminator and produces only that, abandoning the diversity of the real data.

## What the Latent Space Learns

Because the generator maps a smooth noise space into data space, that latent space picks up structure, and you can do arithmetic in it. In the DCGAN work, a deep convolutional GAN that upsamples with transposed convolutions, researchers found that vector operations on the input noise produced semantic edits on the output. The often-cited result, roughly "man with glasses" minus "man" plus "woman" yields "woman with glasses," shows the latent space has organized itself around meaningful, composable factors, not raw pixels.

> [!example]
> The website thispersondoesnotexist.com serves a different face on every reload, each one generated by a GAN instead of photographed. It is a clear demo of the payoff: after adversarial training, sampling a random $z$ and pushing it through the generator yields a photorealistic face. The same recipe trained on bedrooms (the LSUN dataset) produces plausible rooms; trained on faces it produces plausible faces. Later variants like Progressive GAN (grow the image resolution during training) and StyleGAN (control style factors such as hair color and texture) push the fidelity much further.

> [!warning] Random input doesn't make the output new
> The noise $z$ is random, but the generator's weights were shaped by the training data, even though it only saw that data through the discriminator. A GAN can memorize and reproduce training images: Carlini and colleagues (2023) extracted CIFAR-10 training images from several GANs. A face that doesn't look familiar isn't proof that it's new. You have to compare it with the training set.

## Related Notes

- [[cs/deep-learning/artificial-neural-networks]] supply both the generator and the discriminator
- [[cs/machine-learning/loss-functions]] and [[cs/machine-learning/gradient-descent]] drive the two opposed training objectives
- [[cs/statistics/normal-distribution]] is the usual source of the generator's latent noise
- [[cs/deep-learning/autoencoders]] and [[cs/deep-learning/diffusion-models]] are the sibling generative models; a VAE organizes a latent prior and a diffusion model learns to denoise, while a GAN reaches realism through an adversarial game with no explicit likelihood
- [[cs/machine-learning/features-and-representations]] on why arithmetic in the latent space produces semantic edits
- [[cs/machine-learning/ai-vs-ml-vs-dl]] for where generative deep learning sits in the bigger picture

## Sources

- https://arxiv.org/abs/1406.2661 (Goodfellow et al., 2014, "Generative Adversarial Nets": the two-player minimax game and its value function, generator/discriminator setup, the generator's loss saturating early on, maximizing log D(G(z)) instead, and training procedure)
- https://en.wikipedia.org/wiki/Generative_adversarial_network (generator vs discriminator, the minimax objective, Nash equilibrium, mode collapse, DCGAN latent arithmetic)
- https://arxiv.org/abs/2301.13188 (Carlini et al., 2023, "Extracting Training Data from Diffusion Models": training images also extracted from GANs trained on CIFAR-10)
- https://www.deeplearningbook.org/contents/generative_models.html (Goodfellow, Bengio, Courville, *Deep Learning*, ch. 20: GANs among deep generative models, the game-theoretic framing)
- University of Nebraska, "Autoencoders, GANs, and Diffusion Models" lecture slides
