// The /work/ workbench's layout (src/data/bench.json) and the threads that tie projects together.
import bench from "@/data/bench.json";

export type BenchSpot = {
  x: number;
  y: number;
  w: number;
  h: number;
  tag: string;
  tagAt: [number, number];
};

const spots = bench as unknown as Record<string, BenchSpot | string>;

/** A project's place on the bench, or undefined if it has none yet. */
export const benchSpot = (slug: string): BenchSpot | undefined => {
  const s = spots[slug];
  return s && typeof s === "object" ? s : undefined;
};

/** Translate a drawing made at its native position to the project's spot on the bench. */
export const moveTo = (spot: BenchSpot | undefined, ox: number, oy: number) =>
  spot ? `translate(${spot.x - ox} ${spot.y - oy})` : undefined;

// ---- Threads: the lines of the thread map ----
export const threadIds = [
  "hardware",
  "signals",
  "family",
  "web",
  "land",
] as const;
export type Thread = (typeof threadIds)[number];
// TODO(ave): confirm which threads each project belongs to (the `threads:` line in each project's
// frontmatter): acoustic-pool-alarm, because-of-adam, bellhop-sim, grace-mae-alterations, integer-internship, landspace, led-audio-spectrum, little-explorer-swim, nicholas-domke, onr-intelligent-data-management, petro-land-ventures, plv-abstract-builder, rampage, signals-playground, v2v-bsm-ofdm.
export const threads: { id: Thread; name: string; color: string }[] = [
  { id: "hardware", name: "Hardware", color: "--gold" },
  { id: "signals", name: "Signals and sound", color: "--accent" },
  { id: "family", name: "Water safety", color: "--rose" },
  { id: "web", name: "Websites and tools", color: "--lilac" },
  { id: "land", name: "Land", color: "--clay" },
];

// ---- The tray: this semester's course projects, together on the bench's fourth row (Dec 3) ----
/** The tray's box on the bench, right of the planner, to the mat's right edge. */
export const TRAY = { x: 318, y: 710, w: 852, h: 194 };
/** Where each tag sits under an object on the tray (its baseline). */
const TRAY_TAG_Y = 882;

/**
 * Every project's spot, with this semester's course projects spread evenly across the tray in their
 * `order`, however many there are (two, or three with EE 4745), so the row never ends in empty mat.
 * Each keeps its height and drawing from bench.json; only its x and its tag move.
 */
export function benchLayout(
  projects: {
    id: string;
    data: { order: number; course?: string; status: string };
  }[],
) {
  const out: Record<string, BenchSpot> = {};
  for (const p of projects) {
    const s = benchSpot(p.id);
    if (s) out[p.id] = s;
  }
  const onTray = projects
    .filter((p) => out[p.id] && p.data.course && p.data.status === "ongoing")
    .sort((a, b) => a.data.order - b.data.order);
  const inner = { x: TRAY.x + 18, w: TRAY.w - 36 };
  const slot = inner.w / Math.max(onTray.length, 1);
  onTray.forEach((p, i) => {
    const s = out[p.id];
    const x = Math.round(inner.x + slot * i + (slot - s.w) / 2);
    out[p.id] = { ...s, x, tagAt: [x + 4, TRAY_TAG_Y] };
  });
  return { spots: out, tray: onTray.length ? TRAY : undefined };
}
