---
title: "Demand-aware small-world networks, with acoustic link costs"
short: Small-world networks
type: engineering
featured: false
order: 21
period: { start: "2026-08" }
status: ongoing
course: EE 7798
# TODO(ave): check wording of the summary, cardLine, outcome and role.
summary: A course project for EE 7798. I rebuild a published small-world network simulation, then test whether its routing rule still wins underwater, where a long link costs more than a short one.
cardLine: A small-world network simulation, retested for underwater links.
outcome: A rebuild of the paper's simulator and an extension that gives every link an acoustic cost.
role: Reproduction, extension, code and figures. A course project for EE 7798 (Distributed Computing).
keywords: ["small-world networks", "demand-aware networks", "Kleinberg", "routing", "underwater acoustic networks", "ETX", "course project"]
stack: [Python, NumPy, SciPy, Matplotlib]
codeNote: Code private (course project)
threads: [signals]
# TODO(ave): check wording of "The paper" (my summary of it, two or three sentences, not a paraphrase).
# TODO(ave): check wording of "What my extension adds".
# TODO(ave): check wording of "Where it stands".
# The figures and results folders aren't in the repo (figures/ and results/ are git-ignored), so every figure and number here is a placeholder until Ave adds hers.
---

## The paper

[Demand-Aware Small-World Networks on Clustered Demands](https://doi.org/10.4230/LIPIcs.OPODIS.2025.28), by Chen Avin, Robert Elsässer, Aleksander Figiel, Darya Melnyk and Stefan Schmid, OPODIS 2025 (LIPIcs, volume 361).

In a small-world network, each node keeps links to its neighbors plus one long shortcut, and that is enough to route messages in few hops. The authors let each node pick its shortcut based on who it actually talks to, instead of at random, and show this pays off when traffic comes in clusters. In their model every link costs one hop, however long it is.

## What my extension adds

Underwater, a long link isn't free. Sound loses strength with distance, and past a few kilometers a link stops working at all. So I ask whether the demand-aware rule still wins when each link's cost depends on its length.

- **The paper's simulator, rebuilt** and checked against its published results, with two readings of the model where the paper leaves details open.
- **Nodes placed in physical space,** so every link has a length in meters.
- **An acoustic cost for each link.** Its length gives a transmission loss (absorption plus spreading), then a signal-to-noise ratio (SNR), a bit error rate (BER), a packet error rate and finally the expected number of transmissions to get one packet through (ETX). The acoustic values are public textbook ones.
- **Cost-aware shortcuts.** Each shortcut's weight is divided by that link's ETX, and a link that can't work gets weight zero, so a node never spends its one shortcut on a link it can't use. I compare this against the paper's two rules as the gap between clusters grows.

[PLACEHOLDER: Ave's figure of routing cost against gap width, from stage4_extension.py, with a one-line caption]

## Where it stands

[PLACEHOLDER: Ave's results in one or two sentences, from her own stage 4 run, once the report is final]

The code stays private because it's a course project.
