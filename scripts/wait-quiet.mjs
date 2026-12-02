// Waits until no other heavy job is running on this machine before a browser suite starts.
// The layout suite's browser was killed three runs in a row while other projects ran their own
// builds, dev servers and browser tests in the same memory, so it now waits for them instead of
// starting alongside them.
//
// Heavy means a Chromium (any headless shell or Chrome), a Next.js build or server, or a node
// process running a build, dev server or test tool. This script, its parents and its children are
// left out, and so are the small long-lived helpers editors and assistants keep running (anything
// started through npx, and MCP servers), which never finish.
//
// It lists what it found, checks again every 2 minutes, and gives up after 20 minutes with exit
// code 1, so a busy machine stops the suite instead of letting it crash halfway.
// QUIET_POLL and QUIET_CAP (seconds) change the timing; QUIET_SKIP=1 skips the wait (CI, where the
// runner is a fresh machine).
import { execFileSync } from 'node:child_process';

const POLL = Number(process.env.QUIET_POLL ?? 120);
const CAP = Number(process.env.QUIET_CAP ?? 1200);
if (process.env.QUIET_SKIP === '1' || process.env.CI) process.exit(0);
if (process.platform === 'win32') process.exit(0);

const HEAVY_COMM = /chrom|headless_shell|^next-|^next$/i;
const HEAVY_ARGS = /\b(astro|vite|next|playwright|vitest|jest|webpack|rollup|esbuild|tsc|eslint|lighthouse|wrangler)\b|\.spec\.[jt]s|scripts\/check-|render-assets/;
// Crash reporters belong to a browser already listed, and leave with it.
const HELPER = /\/_npx\/|\bnpx\b|\bmcp\b|mcp-server|desktop-commander|crashpad_handler/i;

function heavy() {
  const rows = execFileSync('ps', ['-eo', 'pid=,ppid=,etimes=,rss=,comm=,args='], { encoding: 'utf8' })
    .split('\n')
    .map((l) => l.trim().match(/^(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\S+)\s+(.*)$/))
    .filter(Boolean)
    .map(([, pid, ppid, secs, rss, comm, args]) => ({ pid: +pid, ppid: +ppid, secs: +secs, mb: Math.round(+rss / 1024), comm, args }));
  const parent = new Map(rows.map((r) => [r.pid, r.ppid]));
  // This script's own chain of parents (npm, the shell) and anything it started.
  const mine = new Set();
  for (let p = process.pid; p > 1 && !mine.has(p); p = parent.get(p) ?? 1) mine.add(p);
  const ownedBy = (r) => {
    for (let p = r.pid, n = 0; p > 1 && n < 64; p = parent.get(p) ?? 1, n++) if (p === process.pid) return true;
    return false;
  };
  // A heavy process's own children (Chromium's renderers, say) are listed once, under it.
  const hit = rows.filter((r) => !mine.has(r.pid) && !ownedBy(r) && !HELPER.test(r.args) && (HEAVY_COMM.test(r.comm) || (/^(node|npm)/.test(r.comm) && HEAVY_ARGS.test(r.args))));
  const hitIds = new Set(hit.map((r) => r.pid));
  return hit.filter((r) => !hitIds.has(r.ppid));
}

const start = Date.now();
for (;;) {
  const busy = heavy();
  if (!busy.length) {
    if (Date.now() - start > 1000) console.log('wait-quiet: the machine is quiet now, starting.');
    process.exit(0);
  }
  const waited = Math.round((Date.now() - start) / 1000);
  console.log(`wait-quiet: ${busy.length} other heavy process(es) running${waited ? ` after ${Math.round(waited / 60)} min` : ''}:`);
  for (const r of busy) console.log(`  pid ${r.pid}, ${r.mb} MB, up ${Math.round(r.secs / 60)} min: ${r.args.slice(0, 140)}`);
  if (waited + POLL > CAP) {
    console.log(`wait-quiet: still busy after ${Math.round(CAP / 60)} minutes. Not starting; run again when they finish.`);
    process.exit(1);
  }
  console.log(`wait-quiet: checking again in ${Math.round(POLL / 60)} min.`);
  await new Promise((r) => setTimeout(r, POLL * 1000));
}
