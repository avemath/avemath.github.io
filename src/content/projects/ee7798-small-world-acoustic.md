---
# TODO(ave): check wording (Dec 3: one short name everywhere; was "Demand-aware small-world networks, with acoustic link costs").
title: Small-world networks underwater
# TODO(ave): check wording (Dec 3).
subtitle: A published small-world network, retested with acoustic link costs.
short: Small-world networks underwater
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
# Key numbers (Dec 3), each already on the page in "Where it stands", from results/stage4_gap_sweep_FIGURE_MODEL.csv:
# hops 6.26 to 6.41 demand-aware and 9.39 to 9.69 oblivious; out-of-range share 0.58 to 0.63 past 5 km; 0 for both cost-aware rules.
metrics:
  - { value: "6.3 vs 9.5", label: "Hops, demand-aware vs oblivious" } # TODO(ave): check this number
  - { value: "About 5.5 km", label: "Acoustic range" } # TODO(ave): check this number
  - { value: "About 60%", label: "Of shortcuts out of range past it" } # TODO(ave): check this number
  - { value: "0%", label: "With cost-aware shortcuts" } # TODO(ave): check this number
threads: [signals]
# TODO(ave): check wording of "The paper" (my summary of it, two or three sentences, not a paraphrase).
# TODO(ave): check wording of "What my extension adds".
# Figure sources (Dec 3). Light and dark copies (-dark) drawn with docs/figure-style from saved results only:
#   routing-cost-gap.png (the 1x3, wide screens) and routing-cost-gap-panel-1-hops, -2-etx, -3-range (the same three
#   panels on their own, stacked on phones): results/stage4_gap_sweep_FIGURE_MODEL.csv (OneDrive EE 7798/Project/paper19_extension),
#   with stage4_extension's rules and the 5.5 km range line, in the site style (Dec 3; replaces the Dec 2 redraw).
#   link-cost-etx.png: results/stage3_link_cost.csv. 1.0 to 4.5 km, 1.02 at 5 km, 1.37 at 5.25 km, unusable from 5.5 km checked Dec 3.
#   /media/ee7798-underwater-links.*: showcase/media/ee7798-underwater-links.mp4 after PR #2 (Dec 4: the range line now reads
#   "link range = about 5.5 km", checked on a frame), with a WebM copy. Its words are burned in, and the text description covers the .vtt.
#   Its chart's labels (16.4 and 9.2 at 0.5 km, 28.3 and 27.4 at 8 km) match the stage 4 CSV.
#   The two gallery clips: showcase/media/ee7798-demo-one-message.mp4 and ee7798-lemma1-halving.mp4 with their .vtt and posters (Dec 4).
#   The one-message clip's last frame reads "hops: 14" (oblivious) and "hops: 10" (demand-aware); its .vtt gives them as the
#   averages over 3,000 draws (x = 5, y = 12, p = 0.5).
#   Dec 4: no results file or script output has those 3,000-draw averages, so that sentence is out of the text
#   description and its cue is out of the site's copy of the .vtt.
# TODO(ave): check wording of every figure caption and alt text (Dec 3).
# TODO(ave): check wording (Dec 4): the underwater clip's alt text and caption, now the ones in the repo's showcase/README.md.
gallery:
  - video: /media/ee7798-demo-one-message.mp4
    webm: /media/ee7798-demo-one-message.webm
    poster: ../../assets/projects/ee7798-small-world-acoustic/ee7798-demo-one-message-poster.png
    captions: /media/ee7798-demo-one-message.vtt
    loop: true
    # TODO(ave): check wording (Dec 4): alt text from the repo's README, caption is your sentence, text description from the clip's .vtt.
    alt: Animation of one message routed from the same start to the same target on two rings of clustered nodes. On the left, with oblivious links, the message takes 14 hops. On the right, with demand-aware links, one long link jumps from 8 clusters away to 3 and the message arrives in 10 hops.
    # TODO(ave): check this number (14 and 10: the clip's last frame).
    caption: The same message, from the same start to the same target, takes 14 hops with Kleinberg's oblivious links and 10 with the paper's demand-aware links, because one long link lets it skip most of the ring.
    # TODO(ave): check wording.
    description: Two rings of clustered nodes, each with the same start and the same target. On the left, with Kleinberg-style oblivious links, the message works its way around the ring and arrives in 14 hops. On the right, with demand-aware links, one long link jumps from 8 clusters away down to 3, and a few more hops finish the trip in 10.
  - video: /media/ee7798-lemma1-halving.mp4
    webm: /media/ee7798-lemma1-halving.webm
    poster: ../../assets/projects/ee7798-small-world-acoustic/ee7798-lemma1-halving-poster.png
    captions: /media/ee7798-lemma1-halving.vtt
    loop: true
    # TODO(ave): check wording (Dec 4): alt text from the repo's README, caption is your sentence, text description from the clip's .vtt.
    alt: Animation. A ring of clusters unrolls into a line between a message and its target. A shaded zone covers every cluster within half the distance to the target. Each hop, the current node's long link either lands outside the zone or inside it; a link into the zone cuts the distance from 12 to 4, then the zone shrinks and it repeats until the message reaches the target.
    # TODO(ave): check wording.
    caption: This is the idea behind the paper's Lemma 1. One long link into the zone within half the remaining distance at least halves the distance to the target, so a message only needs about log y of those jumps.
    # TODO(ave): check wording.
    description: Each circle is one whole cluster, drawn as a single node on the ring, and the message starts 14 clusters from its target. The ring unrolls into a line between them, and a shaded zone covers every cluster within half that distance, 7, of the target. On the first hop the node's link is short and lands outside the zone. On the second, the link lands inside it, and the distance drops from 12 to 4. The zone shrinks to within 2 of the target; a short hop brings the message one cluster closer, and the next lands on the target. Each halving took two hops.
# TODO(ave): check wording of "Where it stands" (Dec 3: a lead sentence and three bullets, same numbers; the private-code sentence is gone).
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

<figure class="case__fig case__fig--plot">

![A line chart of expected transmissions per packet against link length from 0 to 10 km. It stays at 1 up to 4.5 km, rises to 1.02 at 5 km and 1.37 at 5.25 km, and from 5.5 km on every link is marked unusable.](../../assets/projects/ee7798-small-world-acoustic/link-cost-etx.png)
![A line chart of expected transmissions per packet against link length from 0 to 10 km. It stays at 1 up to 4.5 km, rises to 1.02 at 5 km and 1.37 at 5.25 km, and from 5.5 km on every link is marked unusable.](../../assets/projects/ee7798-small-world-acoustic/link-cost-etx-dark.png)

<figcaption>The cost of one acoustic link. One transmission per packet up to 4.5 km, 1.02 at 5 km and 1.37 at 5.25 km; from 5.5 km on, the link is unusable.</figcaption>
</figure>

## Where it stands

The paper's rule wins on hop count, but once each link has an acoustic cost, its lead disappears as the clusters move apart.

- **Hops:** counting hops, as the paper does, the demand-aware rule wins at every gap, about 6.3 hops against 9.5.
- **Acoustic cost:** from a 5 km gap on, demand-aware does slightly worse than oblivious, and past the acoustic range, about 5.5 km, about 60% of nodes under either rule hold a shortcut they can't use.
- **Cost-aware shortcuts:** they lower the cost for both rules at every gap and leave no shortcut out of range. With them, demand-aware is cheapest up to a 4.5 km gap, and oblivious is cheapest from 5 km on.

<figure class="case__fig case__fig--plot case__fig--split">

![Three line charts against the gap between the two clusters, from 0 to 12 km, with the acoustic range marked at about 5.5 km. Left, hop count stays flat, about 9.5 for oblivious and 6.3 for demand-aware. Middle, expected transmissions per message rise with the gap for all four rules; demand-aware starts well below oblivious but ends slightly above it, and the cost-aware version of each rule sits below the plain one. Right, the share of nodes with a shortcut out of range climbs from about 25% to about 62% for the plain rules and stays at zero for the cost-aware ones.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap.png)
![Three line charts against the gap between the two clusters, from 0 to 12 km, with the acoustic range marked at about 5.5 km. Left, hop count stays flat, about 9.5 for oblivious and 6.3 for demand-aware. Middle, expected transmissions per message rise with the gap for all four rules; demand-aware starts well below oblivious but ends slightly above it, and the cost-aware version of each rule sits below the plain one. Right, the share of nodes with a shortcut out of range climbs from about 25% to about 62% for the plain rules and stays at zero for the cost-aware ones.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-dark.png)
![Hop count against the gap between the clusters, 0 to 12 km: flat at about 9.5 for oblivious and 6.3 for demand-aware.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-1-hops.png)
![Hop count against the gap between the clusters, 0 to 12 km: flat at about 9.5 for oblivious and 6.3 for demand-aware.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-1-hops-dark.png)
![Expected transmissions per message against the gap: all four rules rise with the gap; demand-aware starts well below oblivious and ends slightly above it, each cost-aware rule sits below its plain one, and no shortcuts at all costs the most.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-2-etx.png)
![Expected transmissions per message against the gap: all four rules rise with the gap; demand-aware starts well below oblivious and ends slightly above it, each cost-aware rule sits below its plain one, and no shortcuts at all costs the most.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-2-etx-dark.png)
![The share of nodes whose shortcut is out of range against the gap: about 25% at 0.5 km rising to about 62% past 5.5 km for the plain rules, and zero for both cost-aware rules.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-3-range.png)
![The share of nodes whose shortcut is out of range against the gap: about 25% at 0.5 km rising to about 62% past 5.5 km for the plain rules, and zero for both cost-aware rules.](../../assets/projects/ee7798-small-world-acoustic/routing-cost-gap-panel-3-range-dark.png)

<figcaption>Routing cost as the gap between the two clusters widens (x = 5, y = 20, p = 0.5). Hop count, as in the paper; expected transmissions per message once each link has an acoustic cost; and the share of nodes whose shortcut is out of range. The dashed line marks the acoustic range, about 5.5 km.</figcaption>
</figure>

<figure class="case__fig case__fig--clip" data-clip>
<div class="clip">
<video controls muted loop playsinline preload="none" width="1280" height="480" poster="/media/ee7798-underwater-links-poster.webp" aria-label="Animation. Left, six colored clusters of nodes sit on a ring with straight long-range links drawn across it. As the gaps between clusters grow, the ring gets bigger, the links get longer, and they fail one at a time, longest first, until a counter reads 0 of 6 working. Right, a line chart traces transmissions per message for both rules as the gap grows from 0.5 to 8 km. Demand-aware starts far below oblivious, the two lines meet near 4.5 km, and past the link range of about 5.5 km demand-aware ends slightly above.">
<source src="/media/ee7798-underwater-links.webm" type="video/webm">
<source src="/media/ee7798-underwater-links.mp4" type="video/mp4">
</video>
</div>
<figcaption>Why the advantage fades underwater. The ring is a six-cluster sketch; the chart is my simulation (x = 5, y = 20, p = 0.5): 9.2 against 16.4 transmissions at a 0.5 km gap, about even by 4.5 km.</figcaption>
<details class="clip__text"><summary>Text description</summary><p>Six clusters of nodes sit close together on a ring, and every long-range link works, even straight across. As the gaps between clusters grow, the ring gets bigger and every link gets longer. Sound fades with distance, so the longest links fail first, and a counter of working links drops from 6 of 6 to 0 of 6. Beside the ring, a chart traces transmissions per message for both rules as the gap grows from 0.5 to 8 km: demand-aware starts far below oblivious, the two meet near 4.5 km, and once the long links are gone demand-aware ends slightly above. With no long links left, both rules cross the gaps the same slow way, so the advantage is gone.</p></details>
</figure>

Under the other reading of the paper's model, all four rules land within about 0.6 transmissions of each other.
