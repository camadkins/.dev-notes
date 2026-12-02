---
title: Attention and Transformers
description: The architecture that let every word look at every other word at once, dropped recurrence entirely, and became the engine of most large language models. Self-attention, multi-head attention, and the Transformer stack.
draft: false
comments: true
tags:
  - cs
  - deep-learning
date: 2026-07-23
updated:
aliases: []
---

[[cs/deep-learning/recurrent-neural-networks|Recurrent networks]] read a sequence one step at a time, threading everything through a single hidden state. That design has two problems: it [[cs/military-computing/illiac-iv-and-parallel-processing|cannot be parallelized]] (step $t$ needs step $t-1$), and distant words interact only weakly, through a long chain of state updates that tends to forget. The Transformer, introduced in 2017, threw out recurrence altogether and replaced it with attention, letting every position in a sequence look directly at every other position, all at once. It is the architecture behind most large language models.

> [!note] The idea
> Attention lets each position in a sequence pull information directly from every other position, weighted by how relevant they are, in a single parallel operation. The Transformer is built almost entirely from stacked self-attention and feed-forward layers, with no recurrence and no convolution. Removing the sequential dependency is what made training parallelize across a whole sequence at once, and letting any word attend to any other is what fixed the long-range-dependency problem recurrence struggled with.

## Scaled dot-product attention

The core operation uses three kinds of vectors, and each has its own job:

- A **query** says what one position is looking for.
- A **key** says what a position can be matched on.
- A **value** is the information a position passes along if it's matched.

Each kind comes from multiplying a token's vector by its own learned matrix, so one token can ask for one thing, be matched on another, and pass along something else. Each query is compared against every key by a [[cs/math/vectors-and-dot-products|dot product]] to score relevance, the scores are softmax-normalized into weights, and the output is the weighted sum of the values. The paper writes it in one line:

$$\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V$$

> [!example] One query, three keys
> Let $d_k = 2$. The query belongs to position 2, and each position has a key and a value:
>
> | position | key | value | dot product with query $(2, 0)$ | divided by $\sqrt{2}$ | softmax weight |
> |---|---|---|---|---|---|
> | 1 | $(1, 0)$ | $(4, 0)$ | 2 | 1.414 | 0.187 |
> | 2 | $(0, 1)$ | $(0, 4)$ | 0 | 0 | 0.045 |
> | 3 | $(2, 0)$ | $(8, 8)$ | 4 | 2.828 | 0.768 |
>
> The keys decide the weights, and then those weights mix the *values*:
>
> $$0.187\,(4, 0) + 0.045\,(0, 4) + 0.768\,(8, 8) \approx (6.89,\ 6.32)$$
>
> The output is mostly position 3's value because position 3's key matched best.
>
> **Now add a mask.** Suppose this is a decoder, so position 2 can't look ahead to position 3. What happens to the other two weights? Position 3's score becomes $-\infty$ before the softmax, so its weight is 0. The other two become 0.804 and 0.196, which still add up to 1. The output is now about $(3.22,\ 0.78)$.

The one subtlety is the $\sqrt{d_k}$ divisor. The paper explains that for large key dimension $d_k$, the dot products grow large in magnitude, pushing the softmax into regions where its gradients are extremely small; dividing by $\sqrt{d_k}$ counteracts that so training stays healthy, the same [[cs/deep-learning/vanishing-and-exploding-gradients|vanishing-gradient]] concern that runs through deep learning.

## Self-attention: every position attends to all positions

In self-attention, the queries, keys, and values are all computed from the same sequence. Every position produces a query and compares it against the keys of all positions, so each word's new representation is a blend of the whole sequence, weighted by relevance. This is what the LSTM could only approximate through its cell state: here, a word at the end of a sentence can attend directly to a word at the beginning in a single step, with no information bottleneck between them. In the decoder, a mask prevents a position from attending to future positions, which preserves the left-to-right generation that language models rely on.

## Multi-head attention

Rather than run attention once, the Transformer runs it several times in parallel. The paper uses $h = 8$ heads: the queries, keys, and values go through learned linear projections into lower-dimensional subspaces ($d_k = d_v = 512/8 = 64$), attention is computed independently in each, and the results are concatenated and projected back. As the authors put it, this lets the model jointly attend to information from different representation subspaces at different positions. One head might track syntactic agreement while another tracks coreference; the split gives attention several relationships to model at once.

## The Transformer stack

A full Transformer stacks $N = 6$ identical layers in an encoder and a decoder. Each encoder layer has two sublayers: multi-head self-attention, then a position-wise feed-forward network (two [[cs/math/matrices-and-linear-transformations|linear transformations]] with a ReLU between).

Each decoder layer has three. First comes masked self-attention over the output so far, and last comes the feed-forward network. Between them is **cross-attention**, which the paper calls encoder-decoder attention. It's how the decoder reads the input. The queries come from the decoder, and the keys and values come from the encoder's output. In translation, each position in the output can look at every word of the source sentence.

Every sublayer is wrapped the same way:

$$\text{output} = \text{LayerNorm}\big(x + \text{Sublayer}(x)\big)$$

The "$x\,+$" is a residual connection, the same idea as in [[cs/deep-learning/pooling-and-cnn-architectures|ResNet]]: the sublayer learns a change to add to its input. [[cs/deep-learning/batch-and-layer-normalization|Layer normalization]] then rescales each position's vector, which helps keep training stable.

Because there is no recurrence or convolution, the model has no inherent sense of order, so positional encodings, fixed sine and cosine patterns, are added to the input [[cs/deep-learning/embeddings|embeddings]] to inject each token's position. The result trains faster than recurrent models (everything parallelizes) and reached better translation quality with less training time.

> [!tip] Attention is why pretraining took over language
> The Transformer made large-scale pretraining practical, and BERT is the landmark case. Devlin and colleagues pretrained a deep bidirectional Transformer on unlabeled text with a masked-language-model objective (predict hidden words from both left and right context), then showed it could be fine-tuned with a single added output layer to reach state-of-the-art results on eleven NLP tasks. That is [[cs/deep-learning/transfer-learning|transfer learning]] for language: learn general representations once on a huge corpus, adapt cheaply to each task.

## Two ways to train it on text

BERT and GPT-style models both use Transformer layers, but they learn from different tasks:

| | Masked (BERT) | Next-token (GPT-style) |
|---|---|---|
| **Predicts** | hidden words | the next token, at every position |
| **Can look at** | context on both sides | itself and earlier positions, using the mask above |
| **Parts used** | encoder only | decoder-style layers, with no encoder and no cross-attention |
| **Mainly used for** | understanding text, such as classification | generating text |

Models that write text one token at a time usually train on next-token prediction, so they aren't simply a larger BERT. The shared idea is to [[cs/deep-learning/self-supervised-learning-and-pretraining|pretrain on unlabeled text]], and that note works through both tasks.

## Related Notes

- [[cs/deep-learning/recurrent-neural-networks|Recurrent Neural Networks]] - the sequential architecture the Transformer replaced, and the long-range-dependency problem attention solves
- [[cs/deep-learning/embeddings|Embeddings]] - the token vectors that attention operates on, plus the positional encodings added to them
- [[cs/deep-learning/self-supervised-learning-and-pretraining|Self-Supervised Learning and Pretraining]] - masked and next-token prediction, worked through
- [[cs/deep-learning/batch-and-layer-normalization|Batch and Layer Normalization]] - the normalization around every sublayer
- [[cs/deep-learning/pooling-and-cnn-architectures|Pooling and CNN Architectures]] - where residual connections come from
- [[cs/deep-learning/transfer-learning|Transfer Learning]] - the pretrain-then-fine-tune pattern BERT brought to language
- [[cs/ethics/could-an-llm-be-conscious|Could an LLM Be Conscious?]] - a separate question about the models built this way
- [[cs/deep-learning/vanishing-and-exploding-gradients|Vanishing and Exploding Gradients]] - the small-gradient softmax regime the $\sqrt{d_k}$ scaling exists to avoid
- [[cs/deep-learning/backpropagation|Backpropagation]] - how the whole attention stack is trained end to end

## Sources

- Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, and Illia Polosukhin, "Attention Is All You Need," 2017. https://arxiv.org/abs/1706.03762 . Supports the Transformer being based solely on attention with no recurrence or convolution (enabling parallelization and better translation with less training); scaled dot-product attention $\text{softmax}(QK^\top/\sqrt{d_k})V$ with the $\sqrt{d_k}$ scaling to avoid small-gradient softmax regions; multi-head attention ($h=8$ heads over projected subspaces, concatenated); self-attention where Q, K, V come from the same sequence; encoder-decoder attention with decoder queries and encoder keys and values; LayerNorm(x + Sublayer(x)) around each sublayer; masking by setting scores to negative infinity; and the $N=6$ encoder-decoder stack with position-wise feed-forward layers and sinusoidal positional encodings.
- Jacob Devlin, Ming-Wei Chang, Kenton Lee, and Kristina Toutanova, "BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding," 2018. https://arxiv.org/abs/1810.04805 . Supports BERT pretraining deep bidirectional representations from unlabeled text by conditioning on both left and right context (masked language model), being fine-tunable with one additional output layer, and reaching state-of-the-art results on eleven NLP tasks.
- "Causal language modeling," Hugging Face Transformers documentation. https://huggingface.co/docs/transformers/en/tasks/language_modeling . Supports causal and masked as the two types of language modeling, causal models predicting the next token while attending only to the left, GPT-2 as an example, and their use in text generation.
