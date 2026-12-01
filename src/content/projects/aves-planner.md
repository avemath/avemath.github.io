---
title: Ave's Planner
short: Planner
type: software
featured: false
order: 15
period: { start: "2026-10" }
status: live
# TODO(ave): check wording of the summary, cardLine, outcome and role.
summary: My own semester planner as one web page, with a today view, a week calendar, a to-do list, sticky notes, a locked journal and countdowns to what's due.
cardLine: My own semester planner, built as one web page.
outcome: One page I open every day to see what's next, what's due and what's free.
role: Design, build and tests. A personal project.
keywords: ["planner", "calendar", "to-do", "semester", "productivity", "localStorage"]
stack: [HTML and CSS, JavaScript, localStorage, SVG]
codeNote: Code private
cover: ../../assets/projects/aves-planner/today.png
coverAlt: The planner's top half with sample entries. A Right now box says free until 3:00 PM, a Tomorrow card shows the next day's blocks, three countdowns read 01, 02 and 03 days, a quick-add terminal, today's agenda and an Up next list.
gallery:
  - src: ../../assets/projects/aves-planner/today.png
    alt: The planner's top half with sample entries. A Right now box says free until 3:00 PM, a Tomorrow card shows the next day's blocks, three countdowns read 01, 02 and 03 days, a quick-add terminal, today's agenda and an Up next list.
    caption: Today, with sample entries. Right now, tomorrow, the countdowns, quick add, the agenda and what's up next.
  - src: ../../assets/projects/aves-planner/week.png
    alt: A week calendar from Monday to Sunday with sample blocks such as Office hours, Lab report draft, Project slides and Final exam review, and a red line marking the current time.
    caption: The week, with sample entries. Blocks can be dragged and resized, and the red line is now.
  - src: ../../assets/projects/aves-planner/notes.png
    alt: A cork board with two sample sticky notes, Bike tire pump and Buy printer paper, and a blank New note card.
    caption: Sticky notes on a cork board.
threads: [web]
# TODO(ave): check wording of "Why I built it".
# TODO(ave): check wording of "What it does".
# TODO(ave): check wording of "Under the hood".
# TODO(ave): check wording of "About the screenshots".
---

## Why I built it

I wanted one page that tells me what's next, what's due and when I'm free, without opening three apps. So I built my own planner for the semester and use it every day.

## What it does

**Today at a glance.** A Right now box says what I'm doing or how long I'm free, a Tomorrow card previews the next day, and countdowns show how many days are left until each big deadline.

**Quick add, like a terminal.** I type something the way I'd say it, like "lab meeting thu 2pm", and it becomes an event on the right day and time.

**A week and month calendar.** Classes, deadlines and work blocks are color coded by course. Blocks drag to a new time and resize to a new length.

**A to-do list and an agenda.** Today's agenda lists what's on the schedule, and Up next sorts everything open by when it's due.

**The rest of my day.** Sticky notes, a journal with a code lock, a box of things to remember, countdowns and a layout editor for moving the panes around.

## Under the hood

- **One file, no build step.** All the HTML, CSS and JavaScript live in one page, so any static host can serve it.
- **Saved in the browser.** A small storage layer keeps everything in the browser's own storage, so the planner works offline on one device. Backups export as one file.
- **Drawn in code.** The decorations, like the cat in the corner and the breadboard counter, are inline SVG built by JavaScript, with no image files.
- **Tests** for quick-add parsing and the counters.

## About the screenshots

The screenshots come from a fresh copy of the planner with an empty store, seeded with sample entries like "Lab report draft" and "Grocery run". None of my own entries, notes or journal are in them.
