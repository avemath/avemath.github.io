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
# TODO(ave): check wording of "Results".
# TODO(ave): check wording (Dec 3: runs.csv shows RMSNorm did slightly worse even in the short runs, 0.6313 against a 0.6296 control, and SwiGLU did worse in the 8-layer model, 0.5085 against 0.5049; the old line said both helped in short runs).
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

I also tried two other common changes, SwiGLU and RMSNorm. SwiGLU helped the small model in short runs but made the bigger one slightly worse, and RMSNorm didn't help at all, so I dropped both.

<figure class="case__fig case__fig--plot">

![A bar chart of bits per byte saved by each change against its matching control run. Muon saves 0.0338, RoPE and SwiGLU together 0.0242, RoPE 0.0175 and SwiGLU 0.0173; RMSNorm costs 0.0017.](../../assets/projects/ee4745-small-language-model/ablations.png)
![A bar chart of bits per byte saved by each change against its matching control run. Muon saves 0.0338, RoPE and SwiGLU together 0.0242, RoPE 0.0175 and SwiGLU 0.0173; RMSNorm costs 0.0017.](../../assets/projects/ee4745-small-language-model/ablations-dark.png)

<figcaption>What each change did on its own, in the baseline-size model for 5,000 steps, each against its matching control run. Muon saved the most, 0.0338 bits per byte; RMSNorm cost 0.0017.</figcaption>
</figure>

## Results

- The course baseline: [PLACEHOLDER: result from final run, Ave to confirm] bits per byte.
- My final model: [PLACEHOLDER: result from final run, Ave to confirm] bits per byte.

Due Dec 7, 2026.
