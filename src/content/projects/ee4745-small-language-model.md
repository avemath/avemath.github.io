---
# TODO(ave): check wording (Dec 3: short title plus a subtitle, like EE 7615 and EE 7798; was "A small language model that writes stories").
title: Small language model
# TODO(ave): check wording (Dec 3).
subtitle: A small model trained to write short stories.
short: Small language model
type: engineering
featured: false
order: 22
period: { start: "2026-08" }
status: ongoing
course: EE 4745
due: "2026-12-07"
# TODO(ave): check wording of the summary, cardLine, outcome and role.
summary: A course project for EE 4745. I train a small language model from scratch to write short children's stories, reproduce the course baseline, then change the model and training to beat it.
cardLine: A small language model, trained from scratch to write short stories.
outcome: A from-scratch model trained on a computing cluster, measured against the course baseline in bits per byte.
role: Model changes, training runs and measurement. A course project for EE 4745 (Neural Computing).
keywords: ["small language model", "transformer", "TinyStories", "bits per byte", "RoPE", "Muon", "HPC", "course project"]
stack: [Python, PyTorch, Slurm, LONI QB-4]
codeNote: Code private (course project)
threads: []
# Thread: none fits yet (see the report for a proposal). With no thread it shows on the bench and in the index, not on the thread map.
# TODO(ave): check wording of "The assignment".
# TODO(ave): check wording of "What I changed".
# TODO(ave): check these numbers: 6 layers and width 256 for the baseline, 8 layers and width 384 for mine, the 60-minute and 20 million parameter limits (from the repo README).
# TODO(ave): check wording of "Results" (Dec 4: the two placeholders are filled, plus "That's 23% lower than the baseline.").
# TODO(ave): check this number. results/runs/1189951/result.json: 0.551245 bits per byte, 6,884,608 parameters, 262.8 s (4.4 min).
#   results/runs/1190662/result.json: 0.423032, 17,308,032 parameters, 3,241.5 s (54.0 min), NVIDIA A100 80GB. 1 - 0.4230/0.5512 = 23.3%.
#   runs.csv agrees for both jobs. Checked Dec 4.
# TODO(ave): check wording (Dec 4: your SwiGLU and RMSNorm line). runs.csv: SwiGLU in the small model 0.6296 to 0.6123 (1190232, 1190235),
#   in the bigger model 0.5049 to 0.5085 (1190204, 1190240); RMSNorm 0.6313 against 0.6296 (1190228, 1190229). Checked Dec 4.
# Figures added Dec 4 (results confirmed by Ave):
#   architecture.png: figures/architecture.png from ee4745-neural-computing as is (a diagram, not a plot; the PNG, since the SVG asks for Inter).
#   path-to-final(-dark).png: results/runs.csv, the jobs figures/make_figures.py path_to_final() uses, redrawn with docs/figure-style.
#   learning-curves(-dark).png: results/runs/<job>/log.csv for 1189951, 1190204 and 1190662, redrawn with docs/figure-style.
#   /media/ee4745-story.*: figures/story_side_by_side.mp4 as MP4 and WebM; the poster is figures/story_side_by_side.png (its last frame).
#   Both stories match the first sample in each run's samples.txt.
# TODO(ave): check wording of the new captions, alt text and the animation's text description (Dec 4).
# Figure source (Dec 3): results/runs.csv, the change and control pairs in figures/make_figures.py ablations(), redrawn
# with docs/figure-style. Muon 1190256 against 1190255; RoPE and SwiGLU 1190236, RoPE 1190233 and SwiGLU 1190235 against
# 1190232; RMSNorm 1190228 against 1190229. TODO(ave): check wording of the caption and alt text.
---

## The assignment

Train a small decoder-only transformer from random weights on TinyStories, a dataset of short, simple children's stories, so it learns to write new ones. Part 1 reproduces the course baseline. Part 2 changes the model and training and measures the effect in bits per byte, where lower is better. Each run has to finish within 60 minutes and stay under 20 million parameters. The runs train on LONI's QB-4 cluster.

## What I changed

The baseline is a 6-layer model 256 wide. Mine is 8 layers and 384 wide, with two changes:

- **Rotary position embeddings (RoPE),** which tell the model where each word sits by rotating its vectors instead of adding a position code.
- **The Muon optimizer** for training the weight matrices.

<figure class="case__fig case__fig--shot">

![A diagram of the final model. A prompt, "Once upon a time", becomes token IDs from a vocabulary of 8,192, then a token embedding 384 wide with no position table. Eight transformer blocks follow, each with LayerNorm, causal self-attention with 6 heads of 64 where RoPE rotates queries and keys by position, LayerNorm and a feed-forward layer from 384 to 1,536 and back, with residual connections. A final LayerNorm and an output head tied to the embedding give next-token probabilities. Beside it, what I changed: rotary positions, the Muon optimizer, and a bigger model with tuned training, 47,000 steps in 54 minutes. Tried and dropped: SwiGLU and RMSNorm. At the bottom: validation bits per byte 0.5512 for the baseline and 0.4230 for the final model.](../../assets/projects/ee4745-small-language-model/architecture.png)

<figcaption>My final model: the course baseline's transformer, 8 layers and 384 wide instead of 6 and 256, with rotary positions in attention, trained with Muon. Blue marks what I changed.</figcaption>
</figure>

I also tried SwiGLU and RMSNorm and dropped both. SwiGLU helped the small model but made the bigger one worse, and RMSNorm was slightly worse than the same model without it.

<figure class="case__fig case__fig--plot">

![A bar chart of bits per byte saved by each change against its matching control run. Muon saves 0.0338, RoPE and SwiGLU together 0.0242, RoPE 0.0175 and SwiGLU 0.0173; RMSNorm costs 0.0017.](../../assets/projects/ee4745-small-language-model/ablations.png)
![A bar chart of bits per byte saved by each change against its matching control run. Muon saves 0.0338, RoPE and SwiGLU together 0.0242, RoPE 0.0175 and SwiGLU 0.0173; RMSNorm costs 0.0017.](../../assets/projects/ee4745-small-language-model/ablations-dark.png)

<figcaption>What each change did on its own, in the baseline-size model for 5,000 steps, each against its matching control run. Muon saved the most, 0.0338 bits per byte; RMSNorm cost 0.0017.</figcaption>
</figure>

## Results

- The course baseline: 0.5512 bits per byte, with 6.9 million parameters and 4.4 minutes of training.
- My final model: 0.4230 bits per byte, with 17.3 million parameters and 54 minutes of training on one A100.

That's 23% lower than the baseline.

<figure class="case__fig case__fig--plot">

![A dot chart of validation bits per byte, one training job per row: the course baseline 0.5512; width 384 and 8 layers 0.5049; batch 128 and learning rate 2e-3 for 15 minutes 0.4484; adding Muon 0.4455; adding RoPE 0.4440; Muon only for 54 minutes 0.4263; and the final model, Muon and RoPE for 54 minutes, 0.4230.](../../assets/projects/ee4745-small-language-model/path-to-final.png)
![A dot chart of validation bits per byte, one training job per row: the course baseline 0.5512; width 384 and 8 layers 0.5049; batch 128 and learning rate 2e-3 for 15 minutes 0.4484; adding Muon 0.4455; adding RoPE 0.4440; Muon only for 54 minutes 0.4263; and the final model, Muon and RoPE for 54 minutes, 0.4230.](../../assets/projects/ee4745-small-language-model/path-to-final-dark.png)

<figcaption>From the course baseline to my final model, one training job per row, each scored on the full validation set.</figcaption>
</figure>

<figure class="case__fig case__fig--plot">

![A line chart of bits per byte against training time on one A100, 0 to 60 minutes. The course baseline drops steeply and stops at about 4 minutes near 0.57; the bigger model with AdamW stops at about 5 minutes near 0.52; the final model with Muon and RoPE keeps falling for 54 minutes and ends near 0.44.](../../assets/projects/ee4745-small-language-model/learning-curves.png)
![A line chart of bits per byte against training time on one A100, 0 to 60 minutes. The course baseline drops steeply and stops at about 4 minutes near 0.57; the bigger model with AdamW stops at about 5 minutes near 0.52; the final model with Muon and RoPE keeps falling for 54 minutes and ends near 0.44.](../../assets/projects/ee4745-small-language-model/learning-curves-dark.png)

<figcaption>Bits per byte during training, from a quick estimate logged every 1,000 steps. The scores above come from a full evaluation at the end of each run, so they sit a little below each curve's last point.</figcaption>
</figure>

<figure class="case__fig case__fig--clip" data-clip>
<div class="clip">
<video controls muted loop playsinline preload="none" width="1280" height="720" poster="/media/ee4745-story-poster.webp" aria-label="Animation: the course baseline and my final model each write a story from the prompt Once upon a time, side by side, one word at a time.">
<source src="/media/ee4745-story.webm" type="video/webm">
<source src="/media/ee4745-story.mp4" type="video/mp4">
</video>
</div>
<figcaption>The same prompt and seed, "Once upon a time", for the course baseline and my final model. Both stories are real samples from the two runs, written out one word at a time.</figcaption>
<details class="clip__text"><summary>Text description</summary><p>Two panels side by side, each writing a story one word at a time from the prompt "Once upon a time". On the left, the course baseline (6.9M parameters, 0.5512 bits per byte): Lily, a brave girl, finds a treasure box of gold in her room, opens it and finds a colorful key, shares it with her friends, then remembers a gem, uses the key to unlock the box and closes it, and learns that it is important to share and help each other. On the right, my final model (17.3M parameters, 0.4230 bits per byte): Lily, a curious girl, sees a big computer in her house, asks her mommy if she can play with it, is told it is not a toy and is for grown-ups only, and goes to play with her dolls but can't stop thinking about the computer.</p></details>
</figure>

Due Dec 7, 2026.
