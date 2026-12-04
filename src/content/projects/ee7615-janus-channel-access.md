---
# TODO(ave): check wording (Dec 3: one short name everywhere; was "JANUS channel access: a learning-based simulation").
title: JANUS channel access
# TODO(ave): check wording (Dec 3).
subtitle: A learning-based simulation of how underwater modems take turns.
# The hero beside the title is the /work/ bench drawing (Dec 3).
heroBench: true
short: JANUS channel access
type: engineering
featured: false
order: 20
period: { start: "2026-08" }
status: ongoing
course: EE 7615
# TODO(ave): check wording of the summary, cardLine, outcome and role.
summary: A course project for EE 7615. I simulate how underwater modems using JANUS, a NATO standard for underwater acoustic communication, take turns, and test a learning agent against its default rule.
cardLine: Simulating how underwater modems take turns, with a learning agent.
outcome: A discrete-event simulator of JANUS channel access, with ALOHA and a learning agent compared over the same random seeds.
role: Simulator design, code, experiments and figures. A course project for EE 7615 (Digital Communications I).
keywords: ["JANUS", "underwater acoustic networks", "channel access", "MAC", "ALOHA", "Q-learning", "simulation", "course project"]
stack: [Python, NumPy, pandas, Matplotlib, pytest]
codeNote: Code private (course project)
# Key numbers (Dec 3), each already on the page: the node layout and seeds from "What I found" and Fig. 3's caption,
# +0.022 from runs_ack.csv (agent minus JANUS default, G = 0.2: 0.0223), the speed of sound from "The question".
metrics:
  - { value: "4 nodes", label: "1 to 5 km from the sink" } # TODO(ave): check this number
  - { value: "10 seeds", label: "per point" } # TODO(ave): check this number
  - { value: "+0.022", label: "vs the JANUS default at a load of 0.2" } # TODO(ave): check this number
  - { value: "About 1,500 m/s", label: "The speed of sound in water" } # TODO(ave): check this number
threads: [signals]
# Dec 3: the hero is the bench drawing (ProjectArt), not the throughput chart, and every figure sits in the text
# beside the paragraph it explains. The gallery is gone.
# Figure sources (Dec 3). Each chart has a light copy and a dark copy (-dark), drawn with docs/figure-style from saved
# results only; no simulation was rerun:
#   collision-timeline.png: unchanged (Ave's figure from the simulator's event record; no saved data to redraw from).
#   throughput-ack.png: results/runs_ack.csv, experiments main4 and fixed4 (ee7615-janus-sim).
#   paired-difference.png: results/runs_ack.csv, experiment main4.
#   delay-breaks-janus.png: results/runs.csv, experiments fig2 and fig4. Peaks 0.411 (zero delay) and 0.216 checked Dec 3.
#   fairness-per-node.png: results/runs_fairness.csv (G = 0.2, seeds 100 to 109). 0.142, 0.0004, 0.74 and 0.86 checked Dec 3.
#   range-sweep.png: results/runs_distance.csv at G = 0.3. 0.261 against 0.113 at 0.25 km (2.3 times) checked Dec 3.
#   /media/ee7615-collision.*: showcase/collision_animation.gif (Dec 3), as MP4 and WebM.
# TODO(ave): check wording of "The question", and its new line before Fig. 2 ("Without the delay, the same rules work far better", Dec 3).
# TODO(ave): check wording of "What I built".
# TODO(ave): check wording of "What I found" and its new summary line (Dec 2).
# Every number in "What I found" checked against plots_ack.py's printout on Dec 2 (results/runs_ack.csv, Nov 10 rerun): all match.
# TODO(ave): check wording (Dec 4) of the collision line under the bullets. results/runs.csv, experiment fig2 (nodes 1 to 5 km, no ACKs),
#   G = 0.53, 10 seeds: JANUS collision_frac 0.569, delay 16.75 s, peak throughput 0.216; ALOHA 0.561, 3.01 s. Checked Dec 4.
# TODO(ave): check this number (57%, 56%, 16.7 s, 3.0 s, G = 0.53).
# TODO(ave): check wording (Dec 4) of the link-budget paragraph after the collision line (your text).
#   link_budget.py and results/link_budget.csv: 170 dB source (the script: 172 dB is about 1 W), wind 10 m/s, 5 km,
#   Ec/N0 needed for 99% of packets 12.5 dB; at 5 km about 32.9 dB with k = 1.5 (20.4 dB margin), about 14.5 dB with
#   k = 2 (2.0 dB margin). Checked Dec 4. "170 dB" is written "170 decibel (dB)" here, the first dB on the page (the terms check).
# TODO(ave): check wording of "What's left" (Dec 3: the private-code sentence is gone; the meta row already says it).
# TODO(ave): check wording of every figure caption and alt text, and the animation's text description (Dec 3).
---

## The question

JANUS is a NATO standard for underwater acoustic communication, so that modems from different makers can understand each other. Its default rule for taking turns is simple. A node listens, and if the channel is quiet, it rolls the dice to decide whether to send.

Underwater, sound travels about 1,500 meters per second, so a packet from a node a few kilometers away arrives seconds late. A node can listen, hear nothing, send, and collide with a packet that was already on its way. My question for this course project: can a small learning agent at each node take turns better than the standard's default?

<figure class="case__fig case__fig--plot">

![A timeline of two nodes and a sink. Node A, 3 km out, listens and then sends. Node B, 1.5 km out, also listens and sends, because A's packet only reaches B at 3.87 s, 0.47 s after B already sent. Both packets overlap at the sink from 4.4 to 5.3 s and are lost.](../../assets/projects/ee7615-janus-channel-access/collision-timeline.png)

<figcaption>Why listening first isn't enough underwater. Sound is slow, so B hears A only after it has already sent, and both packets collide at the sink. Drawn from the simulator's own event record.</figcaption>
</figure>

<figure class="case__fig case__fig--clip" data-clip>
<div class="clip">
<video controls muted loop playsinline preload="none" width="960" height="540" poster="/media/ee7615-collision-poster.webp" aria-label="Animation of the same collision: rings of sound spread from Node A and Node B, and both reach the sink at once.">
<source src="/media/ee7615-collision.webm" type="video/webm">
<source src="/media/ee7615-collision.mp4" type="video/mp4">
</video>
</div>
<figcaption>The same collision, played out. Each packet spreads as a ring of sound, and B's listening ends before A's ring reaches it.</figcaption>
<details class="clip__text"><summary>Text description</summary><p>A sink sits on the left, Node B 1.5 km away and Node A 3 km away. Node A listens, hears nothing and sends; its packet spreads out as a blue ring. Node B listens too, hears nothing because A's ring hasn't reached it yet, and sends its own orange ring. A's ring reaches B too late. Both rings arrive at the sink at the same time, the sink is marked as a collision, and both packets are lost. A timeline under the drawing fills in as it happens: listening, sends, then "hears A" and "hears B" overlapping at the sink.</p></details>
</figure>

Without the delay, the same rules work far better:

<figure class="case__fig case__fig--plot">

![A line chart of throughput against offered load without acknowledgments. JANUS with zero delay rises to a peak near 0.41. JANUS and ALOHA with nodes 1 to 5 km out level off near 0.22 and 0.24.](../../assets/projects/ee7615-janus-channel-access/delay-breaks-janus.png)
![A line chart of throughput against offered load without acknowledgments. JANUS with zero delay rises to a peak near 0.41. JANUS and ALOHA with nodes 1 to 5 km out level off near 0.22 and 0.24.](../../assets/projects/ee7615-janus-channel-access/delay-breaks-janus-dark.png)

<figcaption>Without acknowledgments, the JANUS default peaks at a throughput of 0.411 when sound arrives instantly, and at 0.216 with the nodes 1 to 5 km out. The delay is what breaks its rules.</figcaption>
</figure>

## What I built

**A discrete-event simulator.** Nodes sit at set distances from a sink. Each packet reaches each node only after its travel time, and any overlap at the sink destroys both packets. I built it in steps, with unit tests for each one, and checked plain ALOHA against its textbook throughput before trusting anything else.

**The JANUS default rule,** as the standard describes it, with every interpretation choice written down so the report can state it.

**Acknowledgments.** A sink that sends an acknowledgment (ACK) back, retransmissions, and an optional reservation that holds the channel for the ACK's return trip. Every rule gets the same retransmission limits, so the comparison stays fair.

**A learning agent.** Each node keeps two small tables of what has worked: how likely to send, and how long to reserve. It learns during a training run, then freezes and is measured.

**Fair comparisons.** Every rule runs on the same 10 random seeds, and results are reported as means with 95% confidence intervals and paired differences.

## What I found

So far, the learning agent beats the JANUS default but not plain ALOHA, and a well-chosen fixed setting still does better.

These come from the four-node runs with acknowledgments (nodes at 1, 2, 3 and 5 km from the sink):

- The JANUS default, with its reservation on, levels off at a throughput of about 0.100 packets per packet time.
- The learning agent beats it by 0.022 (95% interval 0.018 to 0.026) at an offered load of 0.2.
- Against plain ALOHA, the agent is about even: it's ahead by at most 0.0015 at light loads, and from a load of 0.15 up the difference is within the noise.
- Turning the reservation off lifts the JANUS default to about 0.128, so in these runs the reservation costs more than it protects.
- At a load of 0.2, the best single fixed setting for every node beat the agent by 0.019, so the agent hasn't found the best setting yet.

Without acknowledgments, at the load where the JANUS default peaks (offered load G = 0.53), it collided about as often as ALOHA, which never listens: 57% of transmissions against 56%, with an average delay of 16.7 s against 3.0 s.

To check that noise wasn't the real limit, I also ran a link budget. With a 170 decibel (dB) source, just under 1 W, in 10 m/s wind, a JANUS signal at 5 km arrives about 20 dB above the 12.5 dB needed for 99% of packets with typical spreading, and still clears it by about 2 dB with the worst-case spreading. So the losses in my simulations come from nodes talking over each other, not from a weak signal.

<figure class="case__fig case__fig--plot">

![A line chart of throughput against offered load for four access rules with acknowledgments, with 95% confidence bands. The JANUS default with reservation levels off lowest, near 0.10; ALOHA and the learning agent level near 0.12; JANUS with reservation off is highest of the four, near 0.13. Diamonds mark the best single fixed setting, which reaches about 0.14 at a load of 0.2.](../../assets/projects/ee7615-janus-channel-access/throughput-ack.png)
![A line chart of throughput against offered load for four access rules with acknowledgments, with 95% confidence bands. The JANUS default with reservation levels off lowest, near 0.10; ALOHA and the learning agent level near 0.12; JANUS with reservation off is highest of the four, near 0.13. Diamonds mark the best single fixed setting, which reaches about 0.14 at a load of 0.2.](../../assets/projects/ee7615-janus-channel-access/throughput-ack-dark.png)

<figcaption>Throughput with acknowledgments, four nodes at 1, 2, 3 and 5 km from the sink, 10 seeds per point with 95% confidence bands.</figcaption>
</figure>

<figure class="case__fig case__fig--plot">

![Paired throughput differences with 95% confidence intervals. Agent minus JANUS default rises to about 0.02 from a load of 0.15 up; agent minus ALOHA stays near zero, and from 0.15 up its intervals cross zero.](../../assets/projects/ee7615-janus-channel-access/paired-difference.png)
![Paired throughput differences with 95% confidence intervals. Agent minus JANUS default rises to about 0.02 from a load of 0.15 up; agent minus ALOHA stays near zero, and from 0.15 up its intervals cross zero.](../../assets/projects/ee7615-janus-channel-access/paired-difference-dark.png)

<figcaption>The agent against each rule on the same seeds. It beats the JANUS default; against ALOHA it's about even.</figcaption>
</figure>

<figure class="case__fig case__fig--plot">

![Stacked horizontal bars of throughput at a load of 0.2, split by node, for five rules. Totals: JANUS default 0.100, ALOHA 0.121, JANUS with reservation off 0.127, the learning agent 0.122 and the best fixed setting 0.142. In the best fixed setting's bar, the 5 km node's share is too thin to see.](../../assets/projects/ee7615-janus-channel-access/fairness-per-node.png)
![Stacked horizontal bars of throughput at a load of 0.2, split by node, for five rules. Totals: JANUS default 0.100, ALOHA 0.121, JANUS with reservation off 0.127, the learning agent 0.122 and the best fixed setting 0.142. In the best fixed setting's bar, the 5 km node's share is too thin to see.](../../assets/projects/ee7615-janus-channel-access/fairness-per-node-dark.png)

<figcaption>Where the best fixed setting's lead comes from. Its total is the highest, 0.142, but the 5 km node gets 0.0004 of it, and its fairness (Jain's index) is 0.74 against 0.86 for the agent.</figcaption>
</figure>

<figure class="case__fig case__fig--plot">

![A line chart of throughput at a load of 0.3 against the distance to the farthest node, from 0.25 to 5 km on a log scale. The JANUS default starts highest, near 0.26, and falls to 0.10 by 5 km. JANUS with reservation off falls from about 0.20 to 0.13. The learning agent and ALOHA stay between 0.11 and 0.15.](../../assets/projects/ee7615-janus-channel-access/range-sweep.png)
![A line chart of throughput at a load of 0.3 against the distance to the farthest node, from 0.25 to 5 km on a log scale. The JANUS default starts highest, near 0.26, and falls to 0.10 by 5 km. JANUS with reservation off falls from about 0.20 to 0.13. The learning agent and ALOHA stay between 0.11 and 0.15.](../../assets/projects/ee7615-janus-channel-access/range-sweep-dark.png)

<figcaption>Range decides whether the JANUS rules help. With the farthest node 0.25 km out, the default gets 2.3 times ALOHA's throughput; by 5 km it falls below ALOHA.</figcaption>
</figure>

## What's left

The written report, and a closer look at why the agent stops short of the best fixed setting.
