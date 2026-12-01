---
title: RAMpage Combat Robot
short: RAMpage
type: engineering
tags: [engineering]
featured: true
order: 1
period: { start: "2024-08", end: "2025-05" }
status: complete
summary: Senior design capstone (2024 to 2025). I wrote the control software for a 30 lb pneumatic combat robot, splitting weapon safety and live video across two controllers so neither could stall the other.
# TODO(ave): check wording (Nov 16: the social card line, cut from the summary).
# TODO(ave): check wording of "Fail safe three ways" and "Test what scares you" (Dec 1: the firmware sentence, then the Nov 19 kill-switch relay sentence; the 35 ms kill switch claim is out).
# TODO(ave): confirm how the solid-state relay was switched (Nov 19). The deck (page 50) says the kill
#   switch cuts power within 35 ms, but the competition firmware only drives GP14, GP15 and the LED, so no
#   code drives a relay. If it was wired outside the Pico, "Fail safe three ways" is right. If it was never
#   connected, cut the relay sentence there and in RampageFigure.astro.
cardLine: I wrote the control software for a 30 lb pneumatic combat robot.
outcome: First place overall in the Bengal Bot Brawl, LSU's combat robotics competition.
role: Lead programmer and systems integration. I owned the Pico W weapon and safety firmware, the Pi 4B video pipeline, and the test scripts.
team: "Avery Matherne (computer engineering: control software and systems integration), Chris Cashen and Nicholas Woodroffe (mechanical), Matthew van Winkle and Miles Mouton (electrical), advised by Dr. Adrian Stein."
seoDescription: "Control software for a 30 lb pneumatic combat robot: weapon safety on a Pico W, live video on a Pi 4B, and first place overall in LSU's Bengal Bot Brawl."
keywords: ["robot", "combat robotics", "senior design", "capstone", "firmware", "pneumatic", "kill switch", "UDP video"]
stack: [MicroPython, Python, Raspberry Pi Pico W, Raspberry Pi 4B, OpenCV, UDP, FlySky RC]
links:
  repo: https://github.com/avemath/RAMpage
cover: ../../assets/projects/rampage/lid.jpg
coverAlt: The robot's top plate, black with "RAMpage" hand-painted in red graffiti letters outlined in white, rivet heads showing through the paint.
gallery:
  - video: /media/rampage-arena.mp4
    poster: ../../assets/projects/rampage/arena-poster.jpg
    captions: /media/rampage-arena.vtt
    loop: true
    alt: Overhead video of a match in the combat robotics arena. RAMpage pushes another team's robot across the plywood floor and off the stage while the crowd watches from behind the barrier.
    caption: A few seconds of a match from the arena camera. After the other robot hit ours, RAMpage pushed it off the stage.
  - src: ../../assets/projects/rampage/pico.jpg
    alt: Close-up of the Raspberry Pi Pico W on its carrier board, with jumper wires on the RC input and solenoid output pins and a micro USB cable attached.
    caption: The Pico W that times the RC pulses and sequences the valves. Two input pins, two output pins, nothing else to wait on.
  - src: ../../assets/projects/rampage/video-feed.jpg
    alt: A laptop showing the robot's camera feed in a window with a green frame-rate overlay, beside a terminal full of log lines.
    caption: The driver's view during testing. The Pi 4B's UDP stream with its frame-rate overlay, and the receiver's log beside it.
  - src: ../../assets/projects/rampage/test-stand.jpg
    alt: The robot standing on end on a load-test machine with its frame open, the two air tanks exposed, and a force transducer mounted on a crossbar above it.
    caption: Upright on a load-test stand in the lab for the mechanical team's load-cell test.
  - src: ../../assets/projects/rampage/shop-lid.jpg
    alt: The robot on a wooden shop bench with its painted lid on. A hacksaw, clamps and a roll of shop towels sit behind it.
    caption: Lid on, back on the shop bench.
metrics:
  - { label: Bengal Bot Brawl, value: "1st overall" }
  - { label: Activations allowed by firmware, value: "17" }
  - { label: Trigger to solenoid, average, value: "31.5 ms" }
  - { label: Max frame size, value: "65,000 B" }
demo: weapon-logic
threads: [hardware]
---

## Context

Combat is a rough place for electronics: vibration, interference, flaky radio links and a limited tank of air. RAMpage was a 30 lb combat robot with a pneumatic plow, built by a five-person team for the Bengal Bot Brawl, a competition between three LSU senior design teams and the LSU Bengal Bot club team. The software had two jobs that pull in opposite directions. The weapon and safety logic has to react on time, every time. Live video for the driver needs a full Linux computer, and Linux doesn't promise anything about timing.

## My role

The team was Avery Matherne (computer engineering: control software and systems integration), Chris Cashen and Nicholas Woodroffe (mechanical), Matthew van Winkle and Miles Mouton (electrical). I was the only computer engineering student on the team, so the software was all mine. The mechanical design and the pneumatic analysis were the mechanical team's work. I wrote the three programs: `pico_direct.py` (weapon and safety firmware on the Pico W), `pi4_direct.py` (the video pipeline on the Pi 4B) and `video_direct.py` (the receiver on the driver's laptop), plus the scripts we used to test latency and heat.

<figure class="case__fig">

![Five students, Avery holding the controller and a teammate holding RAMpage.](../../assets/projects/rampage/rampage-team-2025.jpg)

<figcaption>The RAMpage team, April 2025</figcaption>
</figure>

## Approach

**Split by criticality.** Drive never touches either computer: the RC receiver feeds the speed controllers directly, so a software crash can't take away steering. The Pico W reads only two switch channels and runs the weapon. The Pi 4B only does video. Neither one waits on the other.

**Read the radio directly.** The Pico times RC pulses with pin interrupts on both edges in microseconds. Anything outside 900 to 2100 µs is thrown out as noise, and a switch only counts as on above 1700 µs.

<figure class="case__fig case__fig--print">

![A FlySky FS-i6X transmitter on a workbench, with the FS-iA6B receiver, a Raspberry Pi Pico and green terminal breakout boards behind it.](../../assets/projects/rampage/rampage-bench-parts.jpg)

<figcaption>The control link on the bench: FS-i6X transmitter, FS-iA6B receiver and the Pico on its breakout board.</figcaption>
</figure>

**The pneumatics, as built.** Two one-piece aluminum reservoirs rated 200 psi are charged before a match from an external compressor through a Schrader valve; there is no compressor on the robot, for vibration, power and weight. Each reservoir has its own quarter-inch inlet solenoid valve (12 V, 8.5 W), and both inlets open together on GP15. They feed one shared supply line, which drives two pneumatic cylinders, one above the other, each with its own rod and both pushing the one plow, about 80 lbf per cylinder at 200 psi. A half-inch exhaust solenoid valve (12 V, 16 W) on GP14 branches off the shared line to atmosphere. It sits open when idle so the plow stays pulled in, and it is forced open on any error or emergency stop.

**Fire in a fixed sequence.** Each strike runs six steps: the exhaust stays open for 50 ms with the plow home, the exhaust closes, a 50 ms dwell, both inlets open for 400 ms to drive the plow out to full extension, the inlets close, and the exhaust reopens so the plow vents and retracts. Firing is edge-triggered, so holding the switch fires once, not repeatedly. There's a 500 ms cooldown and a hard limit of 17 activations in firmware, of which about the first six push with at least 30 lbf before reservoir pressure drops. The team's air analysis predicted five cycles of at least 30 lbf; testing measured six.

**Fail safe three ways.** The kill switch is RC channel 5 and the weapon trigger is channel 6. In the firmware, a kill or a lost signal (either channel quiet for more than a second) opens the exhaust and closes the inlets, and an error opens the exhaust. The kill switch also cuts power to the FlySky receiver through a solid-state relay, which puts the motor controllers into failsafe. If the kill switch is already on at power-up, it blocks firing. The drive motors connect from the receiver straight to the electronic speed controller (ESC), with no software in the path. The status LED tells the pit crew which state the board is in from across the arena.

<figure class="case__fig case__fig--print">

![The transmitter's aux channel screen showing the kill switch on channel 5 and switch D on channel 6.](../../assets/projects/rampage/rampage-transmitter-channels.jpg)

<figcaption>The kill switch on channel 5; switch D on channel 6 fires the plow.</figcaption>
</figure>

**Video that stays current.** In live control, a slightly old frame shown on time beats a perfect frame shown late, so video from a fisheye Pi camera goes over UDP instead of Transmission Control Protocol (TCP). Each frame is JPEG-encoded, and the adaptive quality steps down from 80 to 50 until the frame fits in a single 65,000-byte datagram. With an external antenna the stream averaged 17.4 frames per second (FPS), 11.2 FPS more than with the internal antenna. The robot's metal body acted like a Faraday cage around the internal one, so the external antenna was necessary. If it still doesn't fit, the frame is skipped instead of split. Every frame carries a burned-in timestamp so we could check latency by eye, and the laptop shows "NO SIGNAL" and reconnects on its own if frames stop.

<figure class="case__fig">

![A laptop showing the robot camera's fisheye view of a building lobby at 7.8 FPS, next to a terminal running pi4_video_stream.py.](../../assets/projects/rampage/rampage-camera-test.jpg)

<figcaption>Camera test before the external antenna went on. The robot's metal body acted like a Faraday cage, so the signal barely got out. That's why we added one.</figcaption>
</figure>

**Electronics.** A 4-in-1 BLHeli_32 70 A ESC, 650 Kv brushless motors, a 5S LiPo, a 100 A maxi fuse, and a 5 V to 3.3 V level shifter between the Pico and the 5 V side.

**Test what scares you.** I wrote a latency test that measures from the trigger pulse to the solenoid pin against a 50 ms target: it measured 28 to 36 ms, 31.5 ms on average. I also wrote a thermal logger to check that the Pi stayed under 85 °C, its safe operating limit.

## Outcome

RAMpage took first place overall in the Bengal Bot Brawl.

<figure class="case__fig case__fig--print">

![An instant photo of RAMpage beside another combat robot on the arena floor.](../../assets/projects/rampage/rampage-arena-instax.jpg)

<figcaption>RAMpage, left, before a match</figcaption>
</figure>

## What I changed after the competition

Going back through the firmware to build the simulator above, I found problems worth fixing, and in November 2026 I fixed them in the [repo](https://github.com/avemath/RAMpage). Everything above this section, the simulator and the firmware excerpt describe the code as it competed. The repo's main branch has the newer version.

**Re-arm after an E-stop.** The trigger's last state wasn't updated during an E-stop, so a trigger flipped on during a stop fired the plow the moment the stop cleared. The weapon now re-arms only after the trigger has been seen off, including at power-up.

**Never block the safety loop.** The firing sequence slept for about half a second, so the kill switch wasn't checked mid-strike. The sequence is now a small state machine, so the loop checks the kill switch about every 5 ms, even mid-strike.

**Drive goes through the Pico.** In the competition firmware, the code itself could only stop the weapon. Drive now goes from the receiver through the Pico W to the ESC, so an E-stop also holds both motors at neutral. That trades away the "no software in the drive path" rule from above, so a hardware watchdog resets the Pico if the loop ever hangs.

I've tested these changes in a simulation, not on the robot yet. Still to do: log latency and temperature results to files instead of the console, so the numbers outlive the test day.
