---
title: Diffusion Models
description: Destroy an image by adding noise step by step until nothing is left, then train a network to run that process backward, and you can turn pure noise into an image.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-13
aliases:
  - diffusion-model
  - denoising-diffusion
  - stable-diffusion
---

Take a clean image and add a little noise. Add a little more. Keep going for a few hundred steps and you end up with static, an image indistinguishable from random noise. That destruction is easy and needs no learning at all; it is just repeated addition of noise. The insight behind diffusion models is that if a network could look at a noisy image and predict the noise mixed into it, you could run the whole thing backward. Start from pure noise, remove a little of the predicted noise at each step, and a coherent image emerges.

> [!note] The idea
> A diffusion model, made practical by Ho and colleagues in 2020 (the DDPM paper), defines a fixed forward process that gradually corrupts data into noise over $T$ steps, then learns the reverse. A network is trained to predict all the noise mixed into a partially corrupted image, not only the noise from the latest step. To generate, sample pure noise and apply the learned denoiser repeatedly, walking the chain backward from noise to a clean sample. The name comes from modeling a diffusion process in thermodynamics.

## The Forward Process: Scheduled Destruction

The forward process is a fixed recipe, not something the model learns. Starting from a clean image $x_0$, each step produces a slightly noisier version by mixing in a bit of [[cs/statistics/normal-distribution|Gaussian]] noise:

$$q(x_t \mid x_{t-1}) = \mathcal{N}\!\left(x_{t-1}\sqrt{1 - \beta_t},\; \beta_t I\right)$$

Here $\beta_t$ is a small variance that controls how much noise enters at step $t$, set by a schedule chosen ahead of time. Each step nudges the image toward randomness and scales down what remains of the signal. Repeat for $T$ steps and $x_T$ is essentially a sample of pure noise, all trace of the original image gone. Because every step just adds known Gaussian noise, there is no learning here. The forward process exists only to manufacture training pairs: a noisy image and the exact noise that was put into it.

You don't have to add the noise one step at a time. Let $\alpha_t = 1 - \beta_t$, and let $\bar{\alpha}_t$ be the product $\alpha_1 \alpha_2 \cdots \alpha_t$. Then you can jump from the clean image straight to step $t$:

$$x_t = \sqrt{\bar{\alpha}_t}\, x_0 + \sqrt{1 - \bar{\alpha}_t}\; \epsilon, \qquad \epsilon \sim \mathcal{N}(0, I)$$

As $t$ grows, $\bar{\alpha}_t$ shrinks toward 0, so less of the image and more of the noise is left. This single $\epsilon$ stands in for all the noise added up to step $t$, and it's what the network learns to predict.

> [!example] One pixel, one jump
> Say the clean pixel is $x_0 = 1$, the noise drawn is $\epsilon = -0.5$, and $\bar{\alpha}_t = 0.64$. Then $x_t = 0.8(1) + 0.6(-0.5) = 0.5$. The network sees 0.5 and the step $t$, and its target is $-0.5$. If its prediction were exactly right, you could undo the jump: $(0.5 - 0.6(-0.5)) / 0.8 = 1$. Near the end, where most of the signal is gone, that one-jump estimate is unreliable, so sampling takes many small steps.

![The forward process adds Gaussian noise step by step from a clean image to pure noise; the learned reverse process denoises one step at a time back to a clean image](cs/deep-learning/assets/diffusion-forward-reverse-chain.svg)

## The Reverse Process: Learned Denoising

Undoing the noise is where the network comes in. The model learns the reverse transition $p_\theta(x_{t-1} \mid x_t)$: given a noisy image at step $t$, recover a cleaner image at step $t-1$. In practice the network, written $\epsilon_\theta(x_t, t)$, is trained to predict $\epsilon$, the total noise in $x_t$ from the jump above. This is a plain [[cs/machine-learning/loss-functions|regression]] target trained with [[cs/machine-learning/gradient-descent]]. The architecture that carries this is typically a U-Net, an encoder-decoder with skip connections (the same shape used in image segmentation), which takes a noisy image and the step index and outputs a noise estimate the same size as the image.

The training loop is a direct consequence of the setup. Pick a training image, pick a random step $t$, draw $\epsilon$, and jump straight to $x_t$. Then ask the network to predict $\epsilon$ from $x_t$ and $t$. The [[cs/machine-learning/loss-functions|loss]] is the squared error between the two, $\lVert \epsilon - \epsilon_\theta(x_t, t) \rVert^2$. Because the forward process hands you a perfect target for free, the whole thing trains without labels, a form of [[cs/machine-learning/unsupervised-learning]] on the data itself.

## Generation: Walking the Chain Backward

Sampling is the reverse process run end to end.

1. Sample $x_T$ from a standard Gaussian $\mathcal{N}(0, I)$, pure noise.
2. Feed the current image and step to the network to predict $\epsilon_\theta(x_t, t)$, all the noise in it.
3. Take one small step to $x_{t-1}$ with the update below.
4. Repeat, stepping $t$ down until you reach $x_0$, a finished image.

$$x_{t-1} = \frac{1}{\sqrt{\alpha_t}}\left(x_t - \frac{1 - \alpha_t}{\sqrt{1 - \bar{\alpha}_t}}\; \epsilon_\theta(x_t, t)\right) + \sigma_t z$$

The part in parentheses removes a fraction of the predicted noise, not all of it. Dividing by $\sqrt{\alpha_t}$ undoes the shrinking from that forward step. Then a little fresh noise goes back in: $z \sim \mathcal{N}(0, I)$, except on the last step, where $z = 0$. Its size $\sigma_t$ is set ahead of time, and $\sigma_t^2 = \beta_t$ is one of the two choices the DDPM paper tested. The fresh noise is there because each reverse step samples from a distribution instead of computing one fixed answer.

> [!warning] Starting from random noise doesn't make the output new
> $x_T$ has nothing to do with the training set, but the network's weights were learned from it. Carlini and colleagues (2023) extracted over a thousand training examples from state-of-the-art diffusion models, including photos of individual people and company logos. Whether an output is new has to be checked against the training data. Where the noise came from can't tell you.

Starting from noise is what puts diffusion in the same family as the [[cs/deep-learning/autoencoders|variational autoencoder]] and the [[cs/deep-learning/generative-adversarial-networks|GAN]]: all three generate samples by pushing random noise through a learned map. The routes differ. A VAE decodes a single draw from an organized latent prior, a GAN generates in one forward pass judged by an adversary, and a diffusion model reaches the image through many small denoising steps. That iterative refinement is slower to sample but tends to train stably and produce high-fidelity, diverse output, sidestepping the mode collapse that plagues GANs.

> [!example]
> Stable Diffusion generates images from text prompts and runs on consumer hardware with slightly fewer than $10^9$ parameters. It adds two tricks to the basic recipe. It runs the diffusion process in a compressed latent space rather than on raw pixels, so an [[cs/deep-learning/autoencoders|autoencoder]] shrinks the image first and expands the result at the end, which is far cheaper. And it conditions the denoising U-Net on the text prompt through cross-attention, so the noise the network predicts depends on the words. Prompt it with "a photograph of an astronaut riding a horse" and the backward walk from noise is steered toward an image that matches.

## Related Notes

- [[cs/deep-learning/artificial-neural-networks]] provide the U-Net denoiser at the core of the reverse process
- [[cs/statistics/normal-distribution]] defines both the noise added forward and the starting point for generation
- [[cs/machine-learning/loss-functions]] and [[cs/machine-learning/gradient-descent]] train the network to predict noise
- [[cs/machine-learning/unsupervised-learning]] because the forward process supplies its own training targets, no labels needed
- [[cs/deep-learning/autoencoders]] and [[cs/deep-learning/generative-adversarial-networks]] are the sibling generative models; diffusion reaches an image through many denoising steps rather than a single decode or an adversarial pass
- [[cs/machine-learning/features-and-representations]] on why running diffusion in a compressed latent space is cheaper
- [[cs/machine-learning/ai-vs-ml-vs-dl]] for where generative deep learning sits in the bigger picture

## Sources

- https://arxiv.org/abs/2006.11239 (Ho, Jain & Abbeel, 2020, "Denoising Diffusion Probabilistic Models": the forward noising process and its closed form in equation 4, the noise-prediction training objective in Algorithm 1, the reverse sampling update in Algorithm 2, and the choices for σ_t²)
- https://arxiv.org/abs/2301.13188 (Carlini et al., 2023, "Extracting Training Data from Diffusion Models": diffusion models memorizing training images and producing them at generation time, with over a thousand examples extracted)
- https://en.wikipedia.org/wiki/Diffusion_model (forward and reverse Markov chains, the variance schedule, U-Net denoiser, connection to thermodynamic diffusion)
- https://arxiv.org/abs/1505.04597 (Ronneberger, Fischer & Brox, 2015, "U-Net": the encoder-decoder-with-skip-connections architecture used as the denoiser)
- https://www.deeplearningbook.org/contents/generative_models.html (Goodfellow, Bengio, Courville, *Deep Learning*, ch. 20: deep generative models, the family diffusion belongs to)
- University of Nebraska, "Autoencoders, GANs, and Diffusion Models" lecture slides
