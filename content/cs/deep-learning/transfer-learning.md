---
title: Transfer Learning
description: Don't train from scratch. Why the early layers of a network trained on a big dataset transfer to new tasks, the freeze-then-fine-tune workflow, and the batch-norm trap that can silently ruin it.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-23
updated:
aliases: []
---

Training a deep network from scratch needs a large labeled dataset and [[cs/geopolitics/compute-as-a-governable-resource|a lot of compute]], and most problems have neither. Transfer learning is the way around that, and it is arguably the single most important practical technique in Géron's Chapter 11: instead of starting from random weights, start from a network already trained on a big related dataset, keep the [[cs/machine-learning/features-and-representations|features]] it learned, and retrain only the parts that are specific to your task. A model that would need a million images trained from zero can be adapted with a few thousand.

> [!note] The idea
> A deep network trained on a large dataset learns features in a useful order: the early layers learn general things (edges, textures, colors) that are useful for almost any vision task, while the later layers learn features specific to the original problem. Transfer learning reuses the general early layers as a fixed feature extractor and retrains only the task-specific top on your data. You inherit millions of images' worth of feature learning for the cost of training a small head.

## Why it works: general early layers, specific late layers

The reason transfer learning works is empirical and was pinned down by Yosinski and colleagues in 2014, who measured how transferable a network's features are layer by layer. Their finding is the foundation for the whole technique: the first layer learns features resembling Gabor filters and color blobs that are general enough to appear in almost any trained vision network, and as you go deeper the features become progressively more specific to the original task. Two things make late layers transfer worse: they are specialized to the source task, and splitting a network between co-adapted layers disrupts learning. The practical headline is the encouraging part. Initializing with transferred features beats random initialization even when the source and target tasks are fairly different, and the boost to generalization lingers even after fine-tuning on the new task. Pretraining on a large dataset like ImageNet genuinely helps downstream tasks.

## The workflow: freeze, add, train, then fine-tune

The Keras transfer-learning guide lays out the standard recipe. These steps combine it with the guide's advice on batch normalization and recompiling, and the order matters:

1. Take a base model pretrained on a large dataset and load its weights.
2. Freeze the base by setting its layers to `trainable = False`, so training cannot change them.
3. Add a new, trainable head for your task. When you connect the base to it, call the base with `training=False`. That keeps its batch-normalization layers in inference mode, even if you unfreeze the base later.
4. Compile the model and train the new head on your dataset. Only the head learns; the pretrained features are held fixed.
5. Optionally fine-tune: unfreeze some or all of the base, **call `compile()` again** with a very low learning rate, and continue training. Changes to `trainable` only take effect after you recompile.

The freeze in step two is the crucial move. As the guide puts it, you freeze the pretrained layers so as to avoid destroying any of the information they contain during future training rounds. Early in training the new head outputs garbage and produces large gradients; if the base were unfrozen, those gradients would flow back and wreck the very features you wanted to reuse. Freeze first, let the head settle, and only then consider fine-tuning.

## Fine-tuning at a low learning rate

Fine-tuning unfreezes the base and lets the whole network adjust to the new task, but it must be done gently. The pretrained weights are already good, so you nudge them with a very low learning rate, small enough that the update does not undo what was learned. The [[cs/machine-learning/gradient-descent|learning rate]] sets the size of each update, and during fine-tuning a large update can overwrite the features you wanted to reuse.

> [!warning] The batch-norm trap that can silently ruin fine-tuning
> This one is easy to miss. A base model with [[cs/deep-learning/batch-and-layer-normalization|batch normalization]] layers carries non-trainable statistics (running mean and variance) learned on the source data. If you unfreeze the base for fine-tuning without care, those statistics start updating on your small new batch, and the Keras guide warns this can suddenly destroy what the model has learned. That is why step 3 calls the base with `training=False`: the running statistics stay fixed even as the weights adjust. For most layers, `trainable` (can the weights change?) and training versus inference mode are separate settings. Keras makes an exception for batch normalization: setting `trainable = False` on that layer also puts it in inference mode. That protects the statistics while the base is frozen, but the protection ends when you unfreeze it. `training=False` is what still protects them then. If the model suddenly gets much worse when fine-tuning starts, check this and the learning rate first.

## Why this connects to the architectures

Transfer learning is the reason the [[cs/deep-learning/pooling-and-cnn-architectures|classic CNN architectures]] matter beyond history. You rarely design a [[cs/deep-learning/convolutional-neural-networks|convolutional network]] from scratch; [[cs/languages/common/software-supply-chain-and-provenance|you download a ResNet]] or an EfficientNet pretrained on ImageNet and transfer it. The architecture you pick is the feature extractor you inherit. That is why the field converged on a handful of well-trained backbones: a good pretrained base is a reusable asset, and transfer learning is how you spend it.

## Related Notes

- [[cs/machine-learning/features-and-representations|Features and Representations]] - the general-to-specific feature hierarchy that makes early layers transferable
- [[cs/deep-learning/convolutional-neural-networks|Convolutional Neural Networks]] - the vision models most often reused via transfer learning
- [[cs/deep-learning/pooling-and-cnn-architectures|Pooling and CNN Architectures]] - the pretrained backbones (ResNet and friends) you transfer from
- [[cs/machine-learning/gradient-descent|Gradient Descent]] - how the learning rate sets the size of each update
- [[cs/deep-learning/batch-and-layer-normalization|Batch and Layer Normalization]] - where the running statistics come from, and how training and inference differ

## Sources

- Jason Yosinski, Jeff Clune, Yoshua Bengio, and Hod Lipson, "How transferable are features in deep neural networks?", NeurIPS 2014. https://arxiv.org/abs/1411.1792 . Supports early layers learning general features (Gabor filters and color blobs) that transfer across tasks, later layers becoming progressively task-specific, co-adaptation between layers hindering transfer, and transferred initialization beating random initialization with a generalization boost that lingers after fine-tuning.
- "Transfer learning & fine-tuning," Keras Developer Guides (François Chollet). https://keras.io/guides/transfer_learning/ . Supports the freeze-add-train-then-fine-tune workflow, freezing via `trainable = False` to avoid destroying pretrained information, fine-tuning at a very low learning rate, calling `compile()` again after changing `trainable`, and keeping BatchNormalization layers in inference mode (`training=False`) during fine-tuning so their running statistics do not update and destroy the learned representations.
