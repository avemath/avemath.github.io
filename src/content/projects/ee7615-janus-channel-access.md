---
title: "JANUS channel access: a learning-based simulation"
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
cover: ../../assets/projects/ee7615-janus-channel-access/throughput-ack.png
coverAlt: A line chart of throughput against offered load for four access rules with acknowledgments. The JANUS default with reservation levels off lowest, near 0.10; ALOHA and the learning agent level near 0.12; JANUS with reservation off is highest, near 0.13.
gallery:
  - src: ../../assets/projects/ee7615-janus-channel-access/collision-timeline.png
    alt: A timeline of two nodes and a sink. Node A, 3 km out, listens and then sends. Node B, 1.5 km out, also listens and sends, because A's packet only reaches B at 3.87 s, 0.47 s after B already sent. Both packets overlap at the sink from 4.4 to 5.3 s and are lost.
    caption: Why listening first isn't enough underwater. Sound is slow, so B hears A only after it has already sent, and both packets collide at the sink. Drawn from the simulator's own event record.
  - src: ../../assets/projects/ee7615-janus-channel-access/throughput-ack.png
    alt: A line chart of throughput against offered load for four access rules with acknowledgments. The JANUS default with reservation levels off lowest, near 0.10; ALOHA and the learning agent level near 0.12; JANUS with reservation off is highest, near 0.13.
    caption: Throughput with acknowledgments, four nodes at 1, 2, 3 and 5 km from the sink, 10 seeds per point with 95% confidence bands.
  - src: ../../assets/projects/ee7615-janus-channel-access/paired-difference.png
    alt: Paired throughput differences with 95% confidence intervals. Agent minus JANUS default rises to about 0.02 from a load of 0.15 up; agent minus ALOHA stays near zero, and from 0.15 up its intervals cross zero.
    caption: The agent against each rule on the same seeds. It beats the JANUS default; against ALOHA it's about even.
threads: [signals]
# TODO(ave): check wording of "The question".
# TODO(ave): check wording of "What I built".
# TODO(ave): review findings before this goes live. "What I found" is a draft, and the placeholder in it keeps the build from passing until it's replaced.
# TODO(ave): check every number in "What I found" against plots_ack.py's printout (from results/runs_ack.csv, Nov 10 rerun).
# TODO(ave): check wording of "What's left".
---

## The question

JANUS is a NATO standard for underwater acoustic communication, so that modems from different makers can understand each other. Its default rule for taking turns is simple. A node listens, and if the channel is quiet, it rolls the dice to decide whether to send.

Underwater, sound travels about 1,500 meters per second, so a packet from a node a few kilometers away arrives seconds late. A node can listen, hear nothing, send, and collide with a packet that was already on its way. My question for this course project: can a small learning agent at each node take turns better than the standard's default?

## What I built

**A discrete-event simulator.** Nodes sit at set distances from a sink. Each packet reaches each node only after its travel time, and any overlap at the sink destroys both packets. I built it in steps, with unit tests for each one, and checked plain ALOHA against its textbook throughput before trusting anything else.

**The JANUS default rule,** as the standard describes it, with every interpretation choice written down so the report can state it.

**Acknowledgments.** A sink that sends an acknowledgment (ACK) back, retransmissions, and an optional reservation that holds the channel for the ACK's return trip. Every rule gets the same retransmission limits, so the comparison stays fair.

**A learning agent.** Each node keeps two small tables of what has worked: how likely to send, and how long to reserve. It learns during a training run, then freezes and is measured.

**Fair comparisons.** Every rule runs on the same 10 random seeds, and results are reported as means with 95% confidence intervals and paired differences.

## What I found

[PLACEHOLDER: Ave reviews these findings before this goes live]

These come from the four-node runs with acknowledgments (nodes at 1, 2, 3 and 5 km from the sink):

- The JANUS default, with its reservation on, levels off at a throughput of about 0.100 packets per packet time.
- The learning agent beats it by 0.022 (95% interval 0.018 to 0.026) at an offered load of 0.2.
- Against plain ALOHA, the agent is about even: it's ahead by at most 0.0015 at light loads, and from a load of 0.15 up the difference is within the noise.
- Turning the reservation off lifts the JANUS default to about 0.128, so in these runs the reservation costs more than it protects.
- At a load of 0.2, the best single fixed setting for every node beat the agent by 0.019, so the agent hasn't found the best setting yet.

## What's left

The written report, and a closer look at why the agent stops short of the best fixed setting. The code stays private because it's a course project.
