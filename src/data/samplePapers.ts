import type { Paper } from '../types/paper';

export const SAMPLE_PAPERS: Paper[] = [
  {
    id: 'sample-attention-2017',
    title: 'Attention Is All You Need',
    authors: [
      'Ashish Vaswani',
      'Noam Shazeer',
      'Niki Parmar',
      'Jakob Uszkoreit',
      'Llion Jones',
      'Aidan N. Gomez',
      'Łukasz Kaiser',
      'Illia Polosukhin',
    ],
    year: 2017,
    venue: 'NeurIPS 2017',
    arxivId: '1706.03762',
    doi: '10.48550/arXiv.1706.03762',
    url: 'https://arxiv.org/abs/1706.03762',
    pdfUrl: 'https://arxiv.org/pdf/1706.03762',
    citationCount: 142800,
    source: 'sample',
    pageCount: 15,
    addedAt: '2026-12-01T00:00:00.000Z',
    concepts: [
      'Transformer',
      'Self-Attention',
      'Multi-Head Attention',
      'Positional Encoding',
      'Sequence-to-Sequence',
      'Neural Machine Translation',
    ],
    abstract:
      'The dominant sequence transduction models are based on complex recurrent or convolutional neural networks that include an encoder and a decoder. The best performing models also connect the encoder and decoder through an attention mechanism. We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely. Experiments on two machine translation tasks show these models to be superior in quality while being more parallelizable and requiring significantly less time to train.',
    sections: [
      {
        id: 'sec-1',
        title: '1. Introduction',
        pageStart: 1,
        content:
          'Recurrent neural networks, long short-term memory and gated recurrent neural networks in particular, have been firmly established as state of the art approaches in sequence modeling and transduction problems such as language modeling and machine translation. Recurrent models typically factor computation along the symbol positions of the input and output sequences, which inherently precludes parallelization within training examples. In this work we propose the Transformer, a model architecture eschewing recurrence and instead relying entirely on an attention mechanism to draw global dependencies between input and output.',
      },
      {
        id: 'sec-2',
        title: '3. Model Architecture (Encoder-Decoder & Attention)',
        pageStart: 2,
        content:
          'The Transformer follows an encoder-decoder structure using stacked self-attention and point-wise, fully connected layers. Both the encoder and decoder consist of N = 6 identical layers. We introduce Scaled Dot-Product Attention: Attention(Q, K, V) = softmax(QK^T / sqrt(d_k))V. Rather than performing a single attention function with d_model-dimensional keys, values and queries, Multi-Head Attention projects them h = 8 times with learned linear projections, allowing the model to jointly attend to information from different representation subspaces at different positions. Because the model contains no recurrence and no convolution, we inject sinusoidal positional encodings to represent token order.',
      },
      {
        id: 'sec-3',
        title: '5. Training & Regularization',
        pageStart: 7,
        content:
          'We trained on the standard WMT 2014 English-German dataset consisting of about 4.5 million sentence pairs and the larger WMT 2014 English-French dataset (36M sentences). We used the Adam optimizer with beta1=0.9, beta2=0.98, and a warmup learning rate schedule over 4000 steps. Regularization included residual dropout (P_drop = 0.1) and label smoothing (epsilon_ls = 0.1). Training the base model took 12 hours on 8 P100 GPUs; the big model took 3.5 days.',
      },
      {
        id: 'sec-4',
        title: '6. Results & Benchmarks',
        pageStart: 8,
        content:
          'On the WMT 2014 English-to-German translation task, the big Transformer model outperforms the best previously reported models including ensembles by more than 2.0 BLEU, establishing a new state-of-the-art BLEU score of 28.4. On WMT 2014 English-to-French, our big model achieves a BLEU score of 41.8 after training for 3.5 days on 8 GPUs, at a small fraction of the training cost of the best models from the literature. We also demonstrate generalization to English constituency parsing with 92.7 F1.',
      },
      {
        id: 'sec-5',
        title: '7. Conclusion & Limitations',
        pageStart: 10,
        content:
          'We presented the Transformer, the first sequence transduction model based entirely on attention, replacing recurrent layers with multi-headed self-attention. Self-attention has O(n^2 * d) computational complexity per layer with respect to sequence length n, which can become a bottleneck for very long sequences such as images, audio, or video without local/restricted attention.',
      },
    ],
    fullText: '',
    references: [
      { title: 'Neural Machine Translation by Jointly Learning to Align and Translate', authors: 'Bahdanau et al.', year: 2014, relation: 'Prior Attention Mechanism' },
      { title: 'Long Short-Term Memory', authors: 'Hochreiter & Schmidhuber', year: 1997, relation: 'Recurrent Baseline' },
      { title: 'Convolutional Sequence to Sequence Learning', authors: 'Gehring et al.', year: 2017, relation: 'Parallelizable Baseline' },
      { title: 'Layer Normalization', authors: 'Ba et al.', year: 2016, relation: 'Architectural Component' },
    ],
    intelligence: {
      tldr: 'Introduces the Transformer architecture, replacing recurrence and convolutions entirely with Multi-Head Self-Attention to achieve superior translation quality with massive training parallelization.',
      problemStatement: 'Recurrent models (RNN/LSTM) process tokens sequentially, preventing parallelization within training examples and struggling with long-range dependencies.',
      keyContributions: [
        'Proposes the Transformer: an encoder-decoder architecture driven purely by attention mechanisms.',
        'Introduces Scaled Dot-Product Attention and 8-head Multi-Head Attention for multi-subspace representation.',
        'Uses sinusoidal Positional Encodings to inject sequence order without recurrence.',
        'Sets SOTA 28.4 BLEU on WMT14 En-De and 41.8 BLEU on WMT14 En-Fr at a fraction of prior compute cost.',
      ],
      methodologySummary: '6-layer encoder and 6-layer decoder stacks combining Multi-Head Self-Attention, residual connections, LayerNorm, and position-wise feed-forward networks, trained with Adam + warmup and label smoothing.',
      architectureHighlights: [
        'Scaled Dot-Product Attention: softmax(QK^T / sqrt(d_k))V',
        'Multi-Head Attention with h = 8 parallel attention heads (d_model = 512)',
        'Sinusoidal positional encodings enabling extrapolation',
        'O(1) sequential operations vs O(n) in RNNs',
      ],
      datasets: ['WMT 2014 English-German (4.5M pairs)', 'WMT 2014 English-French (36M pairs)', 'WSJ English Constituency Parsing'],
      metrics: [
        { benchmark: 'WMT 2014 En-De', metric: 'BLEU', value: '28.4', context: 'Transformer (big) — +2.0 BLEU over prior SOTA' },
        { benchmark: 'WMT 2014 En-Fr', metric: 'BLEU', value: '41.8', context: 'Transformer (big) — 3.5 days on 8x P100 GPUs' },
        { benchmark: 'WSJ Parsing (Semi-supervised)', metric: 'F1', value: '92.7', context: '4-layer Transformer generalizes beyond NMT' },
      ],
      limitations: [
        'Quadratic O(n^2) memory and compute complexity with sequence length n.',
        'Requires large training corpora and careful learning-rate warmup for stability.',
      ],
      futureWork: [
        'Extending attention to non-text modalities (images, audio, video).',
        'Investigating restricted/local attention to handle very long sequences efficiently.',
      ],
      concepts: ['Self-Attention', 'Transformer', 'Multi-Head Attention', 'Positional Encoding', 'Seq2Seq'],
      technicalDepthScore: 95,
      reproducibilityScore: 92,
      generatedBy: 'local-nlp',
    },
  },
  {
    id: 'sample-rag-2020',
    title: 'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
    authors: [
      'Patrick Lewis',
      'Ethan Perez',
      'Aleksandra Piktus',
      'Fabio Petroni',
      'Vladimir Karpukhin',
      'Naman Goyal',
      'Heinrich Küttler',
      'Mike Lewis',
      'Wen-tau Yih',
      'Tim Rocktäschel',
      'Sebastian Riedel',
      'Douwe Kiela',
    ],
    year: 2020,
    venue: 'NeurIPS 2020',
    arxivId: '2005.11401',
    doi: '10.48550/arXiv.2005.11401',
    url: 'https://arxiv.org/abs/2005.11401',
    pdfUrl: 'https://arxiv.org/pdf/2005.11401',
    citationCount: 16450,
    source: 'sample',
    pageCount: 19,
    addedAt: '2026-12-02T00:00:00.000Z',
    concepts: [
      'Retrieval-Augmented Generation',
      'Dense Passage Retrieval',
      'Non-Parametric Memory',
      'Open-Domain QA',
      'Hallucination Reduction',
      'BART',
    ],
    abstract:
      'Large pre-trained language models have been shown to store factual knowledge in their parameters, and achieve state-of-the-art results when fine-tuned on downstream NLP tasks. However, their ability to access and precisely manipulate knowledge is still limited, and hence on knowledge-intensive tasks, their performance lags behind task-specific architectures. Additionally, providing provenance for their decisions and updating their world knowledge remain open research problems. We explore a general-purpose fine-tuning recipe for retrieval-augmented generation (RAG) — models which combine pre-trained parametric and non-parametric memory for language generation.',
    sections: [
      {
        id: 'sec-1',
        title: '1. Introduction',
        pageStart: 1,
        content:
          'Pre-trained neural language models lack an explicit mechanism to access external knowledge, cannot easily revise stored facts without retraining, and are prone to generating hallucinations. We introduce RAG, pairing a parametric seq2seq generator (BART-large) with a non-parametric dense vector index of Wikipedia (21M passages) accessed via a pre-trained Dense Passage Retriever (DPR).',
      },
      {
        id: 'sec-2',
        title: '2. Methods: RAG-Sequence & RAG-Token',
        pageStart: 2,
        content:
          'We propose two formulations. RAG-Sequence uses the same retrieved document to generate the complete output sequence, marginalizing over the top-K documents at the sequence level. RAG-Token can draw a different latent document for each generated token, allowing the generator to synthesize evidence across multiple passages. Both the query encoder and generator are fine-tuned jointly end-to-end using maximum likelihood, while keeping the document index fixed and searched via MIPS (FAISS).',
      },
      {
        id: 'sec-3',
        title: '4. Experiments & Results',
        pageStart: 5,
        content:
          'We evaluate RAG on open-domain QA (Natural Questions, TriviaQA, WebQuestions, CuratedTrec), abstractive QA (MS-MARCO), Jeopardy question generation, and FEVER fact verification. On Natural Questions, RAG achieves 44.5 Exact Match (EM), outperforming T5-11B closed-book (34.5 EM) and REALM (40.4 EM). On Jeopardy generation, human evaluators found RAG to be more factual than BART in 42.7% of cases vs 7.1% for BART, and more specific in 37.4% vs 16.8%. On FEVER 3-way classification, RAG reaches 72.5% accuracy without dedicated retrieval supervision.',
      },
      {
        id: 'sec-4',
        title: '5. Knowledge Updating & Limitations',
        pageStart: 8,
        content:
          'Non-parametric memory can be hot-swapped by updating the Wikipedia index without retraining the model, enabling immediate temporal adaptation (e.g., 2016 vs 2018 world leaders). However, RAG relies on the quality of the retriever; if relevant passages are absent from the corpus or missed by top-K MIPS, the generator may fall back to parametric hallucinations.',
      },
    ],
    fullText: '',
    references: [
      { title: 'Dense Passage Retrieval for Open-Domain Question Answering', authors: 'Karpukhin et al.', year: 2020, relation: 'Retriever Backbone' },
      { title: 'BART: Denoising Sequence-to-Sequence Pre-training', authors: 'Lewis et al.', year: 2019, relation: 'Generator Backbone' },
      { title: 'REALM: Retrieval-Augmented Language Model Pre-Training', authors: 'Guu et al.', year: 2020, relation: 'Concurrent Retrieval LM' },
    ],
    intelligence: {
      tldr: 'Combines a parametric seq2seq generator (BART) with a non-parametric FAISS Wikipedia index (DPR) trained end-to-end, setting SOTA on open-domain QA while grounding generation and enabling hot-swappable knowledge.',
      problemStatement: 'Parametric LLMs cannot easily update world knowledge, lack provenance for generated facts, and hallucinate on knowledge-intensive tasks.',
      keyContributions: [
        'Formulates RAG-Sequence and RAG-Token for end-to-end differentiable retrieval + generation.',
        'Pairs DPR (dense BERT bi-encoder + FAISS MIPS) with BART-large over 21M Wikipedia chunks.',
        'Demonstrates hot-swappable non-parametric memory for updating facts without retraining.',
        'Outperforms T5-11B and REALM on Natural Questions (44.5 EM) with dramatically fewer parameters.',
      ],
      methodologySummary: 'Jointly fine-tunes query encoder and BART generator via marginal likelihood over top-K retrieved passages from a fixed FAISS index.',
      architectureHighlights: [
        'Parametric memory: BART-large (400M params)',
        'Non-parametric memory: 21M Wikipedia 100-word passages via DPR + FAISS',
        'RAG-Sequence (per-sequence marginalization) vs RAG-Token (per-token marginalization)',
      ],
      datasets: ['Natural Questions', 'TriviaQA', 'WebQuestions', 'MS-MARCO', 'FEVER', 'Jeopardy'],
      metrics: [
        { benchmark: 'Natural Questions', metric: 'Exact Match', value: '44.5', context: 'Beats T5-11B (34.5) & REALM (40.4)' },
        { benchmark: 'TriviaQA (Open)', metric: 'Exact Match', value: '56.8', context: 'RAG-Sequence test score' },
        { benchmark: 'FEVER (3-way)', metric: 'Accuracy', value: '72.5%', context: 'Without retrieval supervision' },
      ],
      limitations: [
        'Index document encoder is frozen during fine-tuning to avoid expensive re-indexing.',
        'Vulnerable to retrieval misses if top-K passages lack the answer.',
      ],
      futureWork: [
        'Jointly updating the document encoder and index efficiently.',
        'Applying RAG to multi-hop reasoning and long-form citation generation.',
      ],
      concepts: ['RAG', 'DPR', 'FAISS', 'BART', 'Open-Domain QA', 'Provenance'],
      technicalDepthScore: 89,
      reproducibilityScore: 94,
      generatedBy: 'local-nlp',
    },
  },
  {
    id: 'sample-deepseek-r1-2025',
    title: 'DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning',
    authors: ['DeepSeek-AI'],
    year: 2025,
    venue: 'arXiv Preprint 2025',
    arxivId: '2501.12948',
    doi: '10.48550/arXiv.2501.12948',
    url: 'https://arxiv.org/abs/2501.12948',
    pdfUrl: 'https://arxiv.org/pdf/2501.12948',
    citationCount: 4920,
    source: 'sample',
    pageCount: 22,
    addedAt: '2026-12-03T00:00:00.000Z',
    concepts: [
      'Reinforcement Learning',
      'GRPO',
      'Chain-of-Thought',
      'Test-Time Compute',
      'Reasoning Distillation',
      'Self-Verification',
    ],
    abstract:
      'We introduce our first-generation reasoning models, DeepSeek-R1-Zero and DeepSeek-R1. DeepSeek-R1-Zero, a model trained via large-scale reinforcement learning (RL) without supervised fine-tuning (SFT) as a preliminary step, demonstrates remarkable reasoning capabilities. Through RL, DeepSeek-R1-Zero naturally emerges with numerous powerful and intriguing reasoning behaviors such as self-verification, reflection, and generating long chains of thought. To further address readability and language mixing issues, we introduce DeepSeek-R1, which incorporates multi-stage training and cold-start data before RL, achieving performance comparable to OpenAI-o1-1217 on reasoning tasks.',
    sections: [
      {
        id: 'sec-1',
        title: '1. Introduction',
        pageStart: 1,
        content:
          'Recent advances show that scaling test-time compute significantly enhances LLM reasoning. Prior approaches relied heavily on process reward models (PRMs), Monte Carlo Tree Search (MCTS), or massive supervised CoT datasets. We explore whether pure RL without SFT (DeepSeek-R1-Zero) can incentivize emergent reasoning via Group Relative Policy Optimization (GRPO) using simple rule-based accuracy and format rewards.',
      },
      {
        id: 'sec-2',
        title: '2. GRPO & Multi-Stage Training Pipeline',
        pageStart: 4,
        content:
          'GRPO eliminates the critic model of PPO by estimating the baseline from group scores of sampled outputs, slashing memory and compute overhead. DeepSeek-R1-Zero exhibited an "aha moment" during RL where it spontaneously learned to re-evaluate its initial approach and allocate more thinking tokens. To fix readability and language mixing, DeepSeek-R1 adds: (1) thousands of cold-start CoT examples, (2) reasoning-oriented RL, (3) rejection sampling + SFT on 800k curated samples, and (4) a final all-scenario RL alignment stage.',
      },
      {
        id: 'sec-3',
        title: '3. Benchmarks & Distillation',
        pageStart: 10,
        content:
          'DeepSeek-R1 achieves 79.8% Pass@1 on AIME 2024, 97.3% Pass@1 on MATH-500, and a 2,029 Elo rating on Codeforces, matching OpenAI-o1-1217. On GPQA Diamond it scores 71.5%, and on MMLU 90.8%. Crucially, distilling DeepSeek-R1 reasoning traces into smaller dense models (Qwen-7B, 14B, 32B and Llama-8B, 70B) dramatically outperforms running RL directly on small models—DeepSeek-R1-Distill-Qwen-32B hits 72.6% on AIME 2024 and 94.3% on MATH-500.',
      },
      {
        id: 'sec-4',
        title: '4. Limitations',
        pageStart: 16,
        content:
          'DeepSeek-R1 still trails DeepSeek-V3 on general-purpose software engineering benchmarks without specialized agentic scaffolds, can mix languages (Chinese/English) during long reasoning traces, and is sensitive to few-shot prompting (zero-shot prompting is recommended).',
      },
    ],
    fullText: '',
    references: [
      { title: 'DeepSeekMath: Pushing the Limits of Mathematical Reasoning', authors: 'Shao et al.', year: 2024, relation: 'Introduced GRPO' },
      { title: 'DeepSeek-V3 Technical Report', authors: 'DeepSeek-AI', year: 2024, relation: 'Base MoE Model (671B)' },
      { title: 'Learning to Reason with LLMs (o1)', authors: 'OpenAI', year: 2024, relation: 'Primary Reasoning Baseline' },
    ],
    intelligence: {
      tldr: 'Demonstrates that pure RL (GRPO) with rule-based rewards induces emergent long-CoT reasoning and self-verification without SFT (R1-Zero), and adds a 4-stage cold-start + RL pipeline (DeepSeek-R1) matching OpenAI-o1.',
      problemStatement: 'Building frontier reasoning models previously required expensive process reward models (PRMs) or massive human-curated CoT datasets.',
      keyContributions: [
        'Proves pure RL (DeepSeek-R1-Zero) triggers emergent self-reflection ("aha moments") without SFT.',
        'Uses Group Relative Policy Optimization (GRPO) with rule-based outcome rewards, avoiding critic networks.',
        'Introduces a 4-stage cold-start + RL + rejection-sampling SFT pipeline for DeepSeek-R1.',
        'Shows distillation from a large reasoning model beats direct RL on 7B–32B dense models.',
      ],
      methodologySummary: 'Starts from DeepSeek-V3-Base (671B MoE) and runs cold-start SFT, reasoning RL via GRPO, 800k-sample rejection sampling SFT, and general-capability RL.',
      architectureHighlights: [
        'GRPO: critic-free policy optimization using group reward baselines',
        'Rule-based accuracy + format rewards (avoids neural reward hacking)',
        'Distillation to Qwen-1.5B/7B/14B/32B & Llama-8B/70B',
      ],
      datasets: ['AIME 2024', 'MATH-500', 'GPQA Diamond', 'Codeforces', 'MMLU', 'SWE-bench Verified'],
      metrics: [
        { benchmark: 'AIME 2024', metric: 'Pass@1', value: '79.8%', context: 'Comparable to OpenAI-o1-1217 (79.2%)' },
        { benchmark: 'MATH-500', metric: 'Pass@1', value: '97.3%', context: 'Frontier mathematical reasoning' },
        { benchmark: 'Codeforces', metric: 'Elo', value: '2,029', context: '96.3 percentile human competitor level' },
        { benchmark: 'GPQA Diamond', metric: 'Pass@1', value: '71.5%', context: 'PhD-level science QA' },
      ],
      limitations: [
        'Sensitive to few-shot prompts; performs best strictly zero-shot.',
        'Occasional language mixing in long CoT traces.',
        'Higher inference latency due to verbose thinking tokens.',
      ],
      futureWork: [
        'Integrating multi-turn tool use and software engineering agent loops into RL.',
        'Improving efficiency of long-CoT token generation.',
      ],
      concepts: ['GRPO', 'Reinforcement Learning', 'Chain-of-Thought', 'Distillation', 'Test-Time Compute'],
      technicalDepthScore: 93,
      reproducibilityScore: 90,
      generatedBy: 'local-nlp',
    },
  },
];
