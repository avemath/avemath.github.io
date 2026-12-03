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
gallery:
  - src: ../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap.png
    alt: Three line charts against the gap between the two clusters, from 0 to 12 km, with the acoustic range marked at about 5.5 km. Left, hop count stays flat, about 9.5 for oblivious and 6.3 for demand-aware. Middle, expected transmissions per message rise with the gap for all four rules; demand-aware starts well below oblivious but ends slightly above it, and the cost-aware version of each rule sits below the plain one. Right, the share of nodes with a shortcut out of range climbs from about 25% to about 62% for the plain rules and stays at zero for the cost-aware ones.
    caption: "Routing cost as the gap between the two clusters widens (x = 5, y = 20, p = 0.5). Left: hop count, as in the paper. Middle: expected transmissions per message once each link has an acoustic cost. Right: the share of nodes whose shortcut is out of range. The dashed line marks the acoustic range, about 5.5 km."
threads: [signals]
# TODO(ave): check wording of "The paper" (my summary of it, two or three sentences, not a paraphrase).
# TODO(ave): check wording of "What my extension adds".
# TODO(ave): check wording of the figure caption and alt text (Dec 2).
# The figure is replotted from results/stage4_gap_sweep_FIGURE_MODEL.csv with stage4_extension's own rules, colors and range (Dec 2): no top title, panel titles "Hop count (the paper's measure)", "Expected transmissions per message" and "Shortcuts out of range", in matplotlib's default font.
# TODO(ave): check wording of "Where it stands" (Dec 2). Figure and numbers from Ave's stage 4 run (figures/ and results/ in OneDrive EE 7798/Project/paper19_extension, FIGURE_MODEL); a rerun with QUICK = False on Dec 2 gave byte-identical CSVs.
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

## Where it stands

Counting hops, as the paper does, the demand-aware rule wins at every gap: about 6.3 hops against 9.5. Counting what each link costs acoustically, that lead shrinks as the clusters move apart, and from a 5 km gap on, demand-aware does slightly worse than oblivious. Past the acoustic range, about 60% of nodes under either rule hold a shortcut they can't use. Making shortcuts cost-aware lowers the cost for both rules at every gap and leaves no shortcut out of range. With cost-aware shortcuts, demand-aware is cheapest up to a 4.5 km gap, and oblivious is cheapest from 5 km on. Under the other reading of the paper's model, all four rules land within about 0.6 transmissions of each other.

The code stays private because it's a course project.
