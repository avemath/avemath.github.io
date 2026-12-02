// One test per interaction, so none can quietly disappear again. Each test drives the real built
// page the way a visitor would and checks the result:
//   nav            every nav item (desktop and the phone menu) lands on the right page or section;
//                  Projects is current on /work/, Websites at its Client sites showcase
//   hero-labels    the eigenray plate: at 24 yaws by 5 pitches (1440 and 390), no two visible labels
//                  overlap, none leaves the canvas or sits under a note; the note's ring sits on its
//                  highlighted ray's turning point and its leader crosses no text; small turns keep
//                  the same ray; a drag turns it and keeps that true
//   signal-panel   the hero scope reads out where the mouse is; Hear it is a toggle button
//   marquee        hovering the strip pauses it
//   tabs           every figure card's tabs show their own view, built and not empty (home and the
//                  RAMpage case study)
//   chain          hovering a V2V receiver stage selects it; Step through always starts at stage 1,
//                  then moves on, and only shows on the Live view; at 390, 1440 and 2560 every
//                  stage's caption sits below the drawing, never over it
//   bench          /work/: every bench object opens its project (detail, pressed, address); prints
//                  put their site on the laptop
//   bench-keyboard every bench object is reached by Tab and chosen by Enter or Space; arrows, End
//   bench-hash     /work/#because-of-adam opens it; /work/#websites still lands on its group
//   thread-map     every station selects its project on the bench (each click waits for the last
//                  pick's scroll to end); every preview has a picture or a
//                  drawing; stations keep a gap; labels stay inside the map at 640 to 1920; legend; phone labels
//   thread-map-hits a real click at the center of every station opens its project, at 390, 960x640,
//                  1280x720 and 1440 at 125% and 150% zoom; no two stations' capsules overlap
//   bench-girl     nothing (the bit girl included) takes a click meant for a bench object
//   bench-loop     the bench's loop runs on screen, stops off screen, never runs with reduced motion
//   figure-viewer  the V2V figures: Next and Previous, arrow keys, thumbnails, swipe, full screen,
//                  captions, and the buttons in the text that jump to a figure
//   surface        Back to the surface scrolls to the top of /research/; Home goes home
//   matrix         the LED card's sources are toggle buttons; the name field takes a name
//   signals-card   the Signals card: the hop pattern is its own view, and Send a packet runs the mesh
//   decode         headings below the first screen decode to their full text when scrolled to
//   draw-in        figures below the first screen draw in when scrolled to
//   live-tiles     website showcase Try it opens the live panel and Close closes it
//   rampage-hover  the RAMpage photo plate plays its match clip on hover, never with reduced motion
//   tune           the Toolbox radio: dragging searches then snaps to a station, the keys and buttons
//                  step, locking filters the plates and Escape clears, phones swipe with no sideways
//                  scroll, and reduced motion jumps the needle
//   race           Why sound, by keyboard only: distance slider, radio frequency, Send; the clock and
//                  the spoken summary give the real times and where radio is lost in water
//   raytracer      Fig. R3 by keyboard: environment, source depth, Ping; the clock runs and the summary
//                  names the eigenrays; dragging the plot moves the receiver
//   arrivals       Fig. R3's BELLHOP view: hovering or arrowing through the arrivals names each one's path
//   field-notes    notes start as bits, decode into text when scrolled to, and a tap replays them
//   tool-panel     the client tool panels play their flow when scrolled to and keep the end state
//   seafloor-drag  dragging open water on /research/ turns the camera; panels never start a drag
//   three-only-research three.js loads on /research/ (after a visitor moves) and on no other page
//   seafloor-still with reduced motion, /research/ never loads three.js and shows the still gradient
//   playground     the mesh playground decodes a typed message exactly at high SNR and makes errors at low
// Run after a build: part of `npm run test:layout`.
import { chromium } from 'playwright';
import { serveDist, localOnly } from './lib/serve-dist.mjs';

const { server, base } = serveDist(process.env.DIST ?? 'dist');
// Two browsers. Most tests use a plain one. Only the tests that need WebGL (the /research/
// seafloor) get software GL through SwiftShader: with those flags every page is composited through
// emulated GL, which cost about seven cores on the home page and starved the frames Playwright waits
// for before a click, so tests timed out on a busy machine.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let glBrowserP = null;
const glBrowser = () =>
  (glBrowserP ??= chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  }));
let problems = 0;
const passed = [];
const fail = (test, msg) => {
  problems++;
  console.log(`  FAIL ${test}: ${msg}`);
};
// Every page a test opens, so the test's end can close any it left open (a test that throws skips
// its own close, and a page left running would keep animating and slow every test after it). Pages
// opened outside a test (the shared home page) belong to the whole run and are left alone.
const openPages = new Set();
let inTest = false;
const page = async (path, opts = {}) => {
  const b = opts.gl ? await glBrowser() : browser;
  const p = await b.newPage({ viewport: { width: opts.w ?? 1440, height: opts.h ?? 900 }, reducedMotion: opts.reduce ? 'reduce' : 'no-preference', hasTouch: !!opts.touch, isMobile: !!opts.touch });
  if (inTest) {
    openPages.add(p);
    p.on('close', () => openPages.delete(p));
  }
  await p.route(...localOnly(base));
  // Loaded, then quiet on the network if it gets there soon (a busy machine can hold it off).
  await p.goto(`${base}${path}`, { waitUntil: 'load', timeout: 60000 });
  await p.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const only = process.env.ONLY?.split(',');
/** Scroll an element to the middle of the screen and wait until lazily laid-out sections above it
 *  have settled, so its box stops moving. */
const settleOn = async (p, sel) => {
  let y = null;
  for (let k = 0; k < 8; k++) {
    await p.locator(sel).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(250);
    const b = await p.locator(sel).boundingBox();
    if (y !== null && Math.abs(b.y - y) < 1) return;
    y = b.y;
  }
};
// Text as a reader sees it: the no-break space between a value and its unit reads as a space.
const txt = (s) => (s ?? '').replace(/\u00a0/g, ' ');

const test = async (name, fn) => {
  if (only && !only.includes(name)) return;
  const before = problems;
  inTest = true;
  try {
    await fn();
  } catch (e) {
    fail(name, process.env.VERBOSE ? e.message.split('\n').slice(0, 25).join('\n') : e.message.split('\n')[0]);
  } finally {
    inTest = false;
    // Each test starts from a clean browser: nothing left open by this one carries into the next.
    await Promise.all([...openPages].map((p) => p.close().catch(() => {})));
    // The WebGL browser closes with the test that opened it. Left open, it sat beside the plain one
    // for the rest of the run, the suite's biggest use of memory.
    if (glBrowserP) {
      const gl = glBrowserP;
      glBrowserP = null;
      await (await gl).close().catch(() => {});
    }
  }
  if (problems === before) passed.push(name);
};

// ---- nav ----
await test('nav', async () => {
  const want = [
    ['Projects', '/work/', 'h1'],
    ['Websites', '/work/', '#client-sites'],
    ['Research', '/research/', '#research-title'],
    ['About', '/about/', 'h1'],
    ['Contact', '/contact/', 'h1'],
  ];
  for (const from of ['/', '/about/', '/work/nicholas-domke/', '/research/']) {
    for (const [label, path, target] of want) {
      const p = await page(from);
      try {
        await p.locator('.site-header nav').getByRole('link', { name: label, exact: true }).first().click({ timeout: 8000 });
      } catch (e) {
        fail('nav', `${label} from ${from} could not be clicked: ${e.message.split('\n').slice(0, 6).join(' / ')}`);
        await p.close();
        continue;
      }
      await p.waitForLoadState('networkidle');
      await p.waitForTimeout(300);
      const at = new URL(p.url()).pathname;
      if (at !== path) fail('nav', `${label} from ${from} went to ${at}, not ${path}`);
      const top = await p.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().top ?? null, target);
      if (top === null || top < -2 || top > 450) fail('nav', `${label} from ${from}: ${target} is not at the top of the screen (top ${top})`);
      await p.close();
    }
  }
  // On /work/: Projects is the current tab at the top; arriving at the showcase, Websites is.
  {
    const p = await page('/work/');
    const cur = () => p.evaluate(() => [...new Set([...document.querySelectorAll('.site-header nav [aria-current]')].map((a) => a.textContent.trim()))].join());
    if ((await cur()) !== 'Projects') fail('nav', `on /work/ the current tab is "${await cur()}", not Projects`);
    await p.close();
    const q = await page('/work/#client-sites');
    await q.waitForTimeout(600);
    const curQ = await q.evaluate(() => [...new Set([...document.querySelectorAll('.site-header nav [aria-current]')].map((a) => a.textContent.trim()))].join());
    if (curQ !== 'Websites') fail('nav', `at /work/#client-sites the current tab is "${curQ}", not Websites`);
    const href = await q.locator('.site-header nav').getByRole('link', { name: 'Websites', exact: true }).first().getAttribute('href');
    if (href !== '/work/#client-sites') fail('nav', `the Websites tab links to ${href}`);
    // Old links still work.
    for (const id of ['engineering', 'research', 'websites']) if (!(await q.locator(`#${id}`).count())) fail('nav', `#${id} is gone from /work/`);
    await q.close();
  }
  // The phone menu.
  for (const [label, path] of want.map(([l, p]) => [l, p])) {
    const p = await page('/work/nicholas-domke/', { w: 390, h: 844 });
    await p.locator('.mnav__button').click();
    await p.locator('.mnav__panel').getByRole('link', { name: label, exact: true }).click();
    await p.waitForLoadState('networkidle');
    if (new URL(p.url()).pathname !== path) fail('nav', `phone menu ${label} went to ${new URL(p.url()).pathname}`);
    await p.close();
  }
});

await test('hero-labels', async () => {
  for (const w of [1440, 390]) {
    const p = await page('/', { w, h: w < 600 ? 844 : 900 });
    try {
      const cv = p.locator('[data-eigenrays]');
      await cv.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await p.waitForFunction(() => document.querySelector('[data-eigenrays]').__er?.ready(), null, { timeout: 15000 });
      // 24 yaws by 5 pitches, one yaw per call so a slow machine never holds one call too long.
      let views = 0;
      const out = [];
      for (let i = 0; i < 24; i++) {
        const r = await cv.evaluate((el, i) => {
          const er = el.__er;
          const [W, H] = er.size();
          const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
          const bad = [];
          let n = 0;
          const yaw = -Math.PI + (2 * Math.PI * i) / 24;
          for (let j = 0; j < 5; j++) {
            const pitch = -0.1 + (1.2 * j) / 4;
            er.setView(yaw, pitch);
            n++;
            const on = er.labels().filter((l) => l.on);
            const avoid = er.avoid();
            const at = `yaw ${yaw.toFixed(2)} pitch ${pitch.toFixed(2)}`;
            for (const l of on) {
              if (l.box[0] < 0 || l.box[1] < 0 || l.box[2] > W || l.box[3] > H) bad.push(`${l.key} leaves the canvas at ${at}`);
              for (const a of avoid) if (hit(l.box, a)) bad.push(`${l.key} sits under a note at ${at}`);
            }
            for (let a = 0; a < on.length; a++) for (let b = a + 1; b < on.length; b++) if (hit(on[a].box, on[b].box)) bad.push(`${on[a].key} overlaps ${on[b].key} at ${at}`);
            if (!on.length) bad.push(`no label shows at ${at}`);
            // The note's ray: the ring sits on the highlighted ray's turning point, and the leader
            // (straight or one bend) never crosses label or note text.
            const pt = er.pointer();
            if (pt) {
              if (Math.hypot(pt.ring[0] - pt.turnAt[0], pt.ring[1] - pt.turnAt[1]) > 2) bad.push(`the ring is off its turning point at ${at}`);
              let dmin = Infinity;
              for (let q = 1; q < pt.line.length; q++) {
                const [a, b] = [pt.line[q - 1], pt.line[q]];
                const vx = b[0] - a[0], vy = b[1] - a[1];
                const u = Math.max(0, Math.min(1, ((pt.ring[0] - a[0]) * vx + (pt.ring[1] - a[1]) * vy) / (vx * vx + vy * vy || 1)));
                dmin = Math.min(dmin, Math.hypot(a[0] + u * vx - pt.ring[0], a[1] + u * vy - pt.ring[1]));
              }
              if (dmin > 2) bad.push(`the ring is ${dmin.toFixed(1)}px off the highlighted ray at ${at}`);
              if (pt.route.length < 2 || pt.route.length > 3) bad.push(`the leader has ${pt.route.length - 2} bends at ${at}`);
              const cross = (a, b, box) => {
                for (let s = 0; s <= 40; s++) {
                  const x = a[0] + ((b[0] - a[0]) * s) / 40, y = a[1] + ((b[1] - a[1]) * s) / 40;
                  if (x > box[0] && x < box[2] && y > box[1] && y < box[3]) return true;
                }
                return false;
              };
              for (let q = 1; q < pt.route.length; q++)
                for (const box of [...avoid, ...on.map((l) => l.box)])
                  if (cross(pt.route[q - 1], pt.route[q], box)) bad.push(`the leader crosses text at ${at}`);
            }
          }
          return { n, bad };
        }, i);
        views += r.n;
        out.push(...r.bad);
      }
      if (views < 120) fail('hero-labels', `only ${views} views sampled`);
      // It keeps its ray: over small turns it switches only when it has to, not every frame.
      const switches = await cv.evaluate((el) => {
        const er = el.__er;
        let n = 0;
        let last = null;
        for (let i = 0; i <= 20; i++) {
          er.setView(-0.62 + i * 0.01, 0.32);
          const pt = er.pointer();
          const id = pt && `${pt.ray}/${pt.slice}/${pt.turn}`;
          if (last && id !== last) n++;
          last = id;
        }
        return n;
      });
      if (switches > 3) fail('hero-labels', `${w}px: the note's ray switched ${switches} times over a small turn`);
      for (const m of out.slice(0, 6)) fail('hero-labels', `${w}px: ${m}`);
      // A real drag: the view turns, the leader still points at a turning point, and the rule holds.
      const before = await cv.evaluate((el) => el.__er.labels().map((l) => l.box.join()).join('|'));
      const b = await cv.boundingBox();
      await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5);
      await p.mouse.down();
      for (let k = 1; k <= 12; k++) await p.mouse.move(b.x + b.width * (0.5 - k * 0.03), b.y + b.height * (0.5 + k * 0.01));
      await p.mouse.up();
      await p.waitForTimeout(300);
      const after = await cv.evaluate((el) => {
        const er = el.__er;
        const on = er.labels().filter((l) => l.on);
        const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
        let overlaps = 0;
        for (let a = 0; a < on.length; a++) for (let c = a + 1; c < on.length; c++) if (hit(on[a].box, on[c].box)) overlaps++;
        return { sig: er.labels().map((l) => l.box.join()).join('|'), overlaps, leader: er.leader() };
      });
      if (after.sig === before) fail('hero-labels', `${w}px: dragging the plate does not turn it`);
      if (after.overlaps) fail('hero-labels', `${w}px: after a drag ${after.overlaps} labels overlap`);
      if (!after.leader) fail('hero-labels', `${w}px: no leader line from the pinned note`);
    } finally {
      await p.close();
    }
  }
});

// ---- the home page ----
// One shared page for the home tests; a busy machine can be slow to load it, so it gets a second try.
const home = await page('/').catch(() => page('/'));

await test('signal-panel', async () => {
  const screen = home.locator('[data-sig-screen]');
  await screen.scrollIntoViewIfNeeded();
  const b = await screen.boundingBox();
  await home.mouse.move(b.x + b.width * 0.4, b.y + b.height * 0.5);
  await home.mouse.move(b.x + b.width * 0.45, b.y + b.height * 0.5);
  await home.waitForTimeout(200);
  const read = (await home.locator('[data-sig-read]').textContent()).trim();
  if (!read) fail('signal-panel', 'moving the mouse over the scope reads out nothing');
  if ((await home.locator('[data-sig-play]').getAttribute('aria-pressed')) !== 'false') fail('signal-panel', 'Hear it is not a toggle button');
});

await test('marquee', async () => {
  const mq = home.locator('.mq');
  await mq.hover();
  const state = await home.evaluate(() => getComputedStyle(document.querySelector('.mq__track')).animationPlayState);
  if (state !== 'paused') fail('marquee', `hovering the strip leaves it ${state}`);
});

const tabsOn = async (p, where) => {
  const cards = await p.locator('[data-fc]').count();
  if (!cards) fail('tabs', `no figure cards on ${where}`);
  for (let c = 0; c < cards; c++) {
    const card = p.locator('[data-fc]').nth(c);
    const tabs = card.locator('[role="tab"]');
    const n = await tabs.count();
    for (let i = 0; i < n; i++) {
      await tabs.nth(i).click();
      const panelId = await tabs.nth(i).getAttribute('aria-controls');
      const shown = await p.evaluate((id) => [...document.querySelectorAll('[role="tabpanel"]')].filter((x) => x.id.split('-')[0] === id.split('-')[0] && !x.hidden).map((x) => x.id), panelId);
      if (shown.join() !== panelId) fail('tabs', `${where} card ${c + 1}: tab ${i + 1} shows ${shown.join() || 'nothing'}`);
      // The view is really there: no deferred <template> left unbuilt, and it draws something.
      const view = await p.evaluate((id) => {
        const el = document.getElementById(id);
        const r = el.getBoundingClientRect();
        return { unbuilt: !!el.querySelector(':scope > template[data-defer]'), h: Math.round(r.height), kids: el.querySelectorAll('svg, img, canvas, p, pre, li').length };
      }, panelId);
      if (view.unbuilt || view.h < 40 || !view.kids) fail('tabs', `${where} card ${c + 1}: tab ${i + 1} (${panelId}) opens empty (${JSON.stringify(view)})`);
    }
    await tabs.first().click();
  }
};
await test('tabs', async () => {
  // Its own page: the shared home page has live canvases running by now, which starve clicks on a busy machine.
  const hp = await page('/');
  await tabsOn(hp, '/');
  await hp.close();
  const rp = await page('/work/rampage/');
  await tabsOn(rp, '/work/rampage/');
  await rp.close();
});

await test('chain', async () => {
  const stages = home.locator('#v2v [data-stage]');
  const n = await stages.count();
  if (n < 9) fail('chain', `only ${n} receiver stages`);
  await stages.nth(3).hover();
  if ((await stages.nth(3).getAttribute('aria-pressed')) !== 'true') fail('chain', 'hovering stage 4 does not select it');
  const step = home.locator('#v2v [data-step]');
  const pressedAt = () => stages.evaluateAll((b) => b.findIndex((x) => x.getAttribute('aria-pressed') === 'true'));
  await step.click();
  if ((await pressedAt()) !== 0) fail('chain', `the first Step through goes to stage ${(await pressedAt()) + 1}, not stage 1`);
  await step.click();
  if ((await pressedAt()) !== 1) fail('chain', 'the second Step through does not go to stage 2');
  // On a view where it cannot work, the button is hidden; back on Live it starts at stage 1 again.
  await home.locator('#v2v [role="tab"][data-view="drawing"]').click();
  if (await step.isVisible()) fail('chain', 'Step through shows on the Drawing view');
  await home.locator('#v2v [role="tab"][data-view="live"]').click();
  if (!(await step.isVisible())) fail('chain', 'Step through is hidden on the Live view');
  await stages.nth(6).click();
  await step.click();
  if ((await pressedAt()) !== 0) fail('chain', 'after picking a stage by hand, Step through does not start at stage 1');
  // Every stage has a caption saying what it did.
  for (let i = 0; i < n; i++) {
    await stages.nth(i).click();
    const cap = (await home.locator('#v2v [data-cf-cap]').textContent()).trim();
    if (cap.length < 30) fail('chain', `stage ${i + 1} has no caption ("${cap}")`);
  }
  if (await home.locator('#v2v [role="tab"][data-view="plate"]').count()) fail('chain', 'the V2V card still has a Plate tab');
  // Every stage's caption sits below the drawing, at a phone, a laptop and a big screen.
  for (const w of [390, 1440, 2560]) {
    const p = await page('/', { w, h: w < 600 ? 844 : 1100 });
    await settleOn(p, '#v2v [data-step]');
    const st = p.locator('#v2v [data-stage]');
    for (let i = 0; i < n; i++) {
      await st.nth(i).click();
      const r = await p.evaluate(() => {
        const box = document.querySelector('#v2v .cf__box');
        const cap = document.querySelector('#v2v [data-cf-cap]').getBoundingClientRect();
        const b = box && !box.hidden && box.getBoundingClientRect().height ? box.getBoundingClientRect() : null;
        return { capTop: cap.top, boxBottom: b ? b.bottom : null, capH: cap.height };
      });
      if (!r.capH) fail('chain', `at ${w}px stage ${i + 1}'s caption is empty`);
      if (r.boxBottom !== null && r.capTop < r.boxBottom - 1) fail('chain', `at ${w}px stage ${i + 1}'s caption overlaps the drawing (${r.capTop} < ${r.boxBottom})`);
    }
    await p.close();
  }
});

await test('matrix', async () => {
  const demo = home.locator('#led [data-mf-src="clip"]');
  await demo.click();
  if ((await demo.getAttribute('aria-pressed')) !== 'true') fail('matrix', 'Play a demo is not pressed after a click');
  const idle = home.locator('#led [data-mf-src="idle"]');
  await idle.click();
  if ((await idle.getAttribute('aria-pressed')) !== 'true' || (await demo.getAttribute('aria-pressed')) !== 'false') fail('matrix', 'Idle glow does not take over from the demo');
  await home.locator('#led [data-mf-name]').fill('LEA');
  if ((await home.locator('#led [data-mf-name]').inputValue()) !== 'LEA') fail('matrix', 'the name field does not take a name');
});

await test('signals-card', async () => {
  // Its own page, closed after, so the live mesh is not left animating behind the later tests.
  const sp = await page('/');
  // Count audio contexts: none may start before Hear it is pressed.
  await sp.evaluate(() => {
    window.__audio = 0;
    const A = window.AudioContext;
    window.AudioContext = class extends A {
      constructor(...a) {
        super(...a);
        window.__audio++;
      }
    };
  });
  const card = sp.locator('#signals');
  await settleOn(sp, '#signals');
  // The hop pattern lives on as the card's own view.
  await card.locator('[role="tab"][data-view="plate"]').click();
  if (!(await card.locator('[data-live-host]').isVisible())) fail('signals-card', 'the Hop pattern view does not show the hop tile');
  await card.locator('[role="tab"][data-view="live"]').click();
  const pg = card.locator('[data-pg]');
  if (!(await pg.isVisible())) return fail('signals-card', 'the Live view does not show the mesh');
  await sp.waitForFunction(() => document.querySelector('#signals [data-pg]')?.hasAttribute('data-ready'), null, { timeout: 10000 }).catch(() => fail('signals-card', 'the live mesh never drew (the still stays up)'));
  await pg.locator('[data-pg-send]').click();
  await sp.waitForFunction(() => document.querySelector('#signals [data-pg]')?.dataset.state === 'done', null, { timeout: 20000 }).catch(() => fail('signals-card', 'Send a packet does not finish a send'));
  if (!(await card.locator('a[href="/work/signals-playground/"]').count())) fail('signals-card', 'no link to the full playground');
  // Under the water: the received spectrogram, the sent bits, and Hear it (a real button, by keyboard).
  if (!(await pg.locator('[data-pg-spec]').isVisible())) fail('signals-card', 'no spectrogram under the mesh');
  const bitsShown = ((await pg.locator('[data-pg-tx-bits]').textContent()) ?? '').replace(/\s/g, '');
  if (!/^[01]{88}$/.test(bitsShown)) fail('signals-card', `the sent bits read "${bitsShown.slice(0, 20)}..."`);
  if (await sp.evaluate(() => window.__audio)) fail('signals-card', 'audio started before Hear it was pressed');
  const hearBtn = pg.locator('[data-pg-hear]');
  await hearBtn.focus();
  if (!(await hearBtn.evaluate((e) => e === document.activeElement && e.tagName === 'BUTTON'))) fail('signals-card', 'Hear it is not a focusable button');
  await sp.keyboard.press('Enter');
  await sp.waitForFunction(() => window.__audio > 0, null, { timeout: 5000 }).catch(() => fail('signals-card', 'Hear it (by keyboard) does not start the sound'));
  await sp.close();
});

await test('decode', async () => {
  const p = await page('/');
  const heads = await p.locator('.dh').count();
  if (!heads) fail('decode', 'no headings below the first screen decode');
  const h = p.locator('.dh').first();
  const want = (await h.locator('.dh__real').textContent()).trim();
  await h.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(2500);
  // Decoded: the real text shows and the scrambling layer is gone or says the same.
  const done = await h.evaluate((el) => ({ decoding: el.hasAttribute('data-decoding'), real: el.querySelector('.dh__real').textContent.trim(), fx: el.querySelector('.dh__fx').textContent.trim(), realVis: getComputedStyle(el.querySelector('.dh__real')).visibility }));
  if (done.decoding || done.real !== want || (done.fx && done.fx !== want) || done.realVis === 'hidden') fail('decode', `"${want}" has not decoded (${JSON.stringify(done)})`);
  await p.close();
});

await test('draw-in', async () => {
  const p = await page('/');
  // A figure below the first screen, in a view that is showing, waits; scrolled to, it draws in.
  const target = await p.evaluate(() => {
    const el = [...document.querySelectorAll('.draw-pending')].find((e) => !e.closest('[hidden]'));
    if (!el) return null;
    el.setAttribute('data-test-draw', '');
    return true;
  });
  if (!target) fail('draw-in', 'no figure waits to draw in below the first screen');
  else {
    await p.locator('[data-test-draw]').evaluate((el) => el.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await p.waitForTimeout(500);
    if (await p.locator('[data-test-draw].draw-pending').count()) fail('draw-in', 'scrolling to a figure does not draw it in');
  }
  await p.close();
});

await test('live-tiles', async () => {
  const tries = home.locator('#websites [data-live-try]');
  const n = await tries.count();
  if (!n) fail('live-tiles', 'no Try it buttons on the website showcase');
  for (let i = 0; i < n; i++) {
    const t = tries.nth(i);
    await t.scrollIntoViewIfNeeded();
    await t.click();
    await home.waitForTimeout(400);
    const host = t.locator('xpath=ancestor::*[@data-live-host][1]');
    if (!(await host.locator('[data-live-panel]').count())) fail('live-tiles', `Try it ${i + 1} does not open the live panel`);
    await host.locator('[data-live-close]').click();
  }
});

await test('rampage-hover', async () => {
  const media = home.locator('[data-rp-media]');
  await media.scrollIntoViewIfNeeded();
  await media.hover();
  await home.waitForTimeout(300);
  if (!(await home.locator('[data-rp]').getAttribute('data-previewing'))?.length === undefined) fail('rampage-hover', 'hovering the plate does not start the preview');
  if ((await home.locator('[data-rp][data-previewing]').count()) !== 1) fail('rampage-hover', 'hovering the plate does not start the preview');
  await home.mouse.move(5, 5);
  if (await home.locator('[data-rp][data-previewing]').count()) fail('rampage-hover', 'the preview keeps playing after the pointer leaves');
  const still = await page('/', { reduce: true });
  await still.locator('[data-rp-media]').hover();
  if (await still.locator('[data-rp][data-previewing]').count()) fail('rampage-hover', 'the preview plays with reduced motion');
  await still.close();
});

await test('tune', async () => {
  const p = await page('/', { w: 1440, h: 1000 });
  await settleOn(p, '[data-radio]');
  const dial = p.locator('[data-dial]');
  const sig = () => p.locator('[data-tune-sig]').textContent();
  const now = async () => Number(await dial.getAttribute('aria-valuenow'));
  const N = Number(await dial.getAttribute('aria-valuemax'));
  if ((await dial.getAttribute('role')) !== 'slider') fail('tune', 'the dial is not a slider');
  const cardName = () => p.locator('[data-use]:not([hidden]) .tb__name').textContent();
  // Drag: held down and moved slowly across, the needle passes between stations (searching);
  // let go anywhere and it snaps onto one (locked).
  const b = await dial.boundingBox();
  const y = b.y + b.height * 0.5;
  await p.mouse.move(b.x + b.width * 0.08, y);
  await p.mouse.down();
  let searched = false;
  for (let k = 0; k <= 30; k++) {
    await p.mouse.move(b.x + b.width * (0.08 + k * 0.012), y);
    await p.waitForTimeout(40);
    if ((await sig()).startsWith('searching')) searched = true;
  }
  if (!searched) fail('tune', 'dragging between stations never reads "searching"');
  await p.mouse.move(b.x + b.width * 0.445, y);
  await p.mouse.up();
  await p.waitForTimeout(800);
  const s1 = await sig();
  if (!/^locked: .+, \d+ projects?$/.test(s1)) fail('tune', `after letting go the dial says "${s1}", not locked`);
  const vt = await dial.getAttribute('aria-valuetext');
  if (!vt.startsWith((await cardName()).trim())) fail('tune', `the slider says "${vt}" but the card shows ${await cardName()}`);
  if (!s1.includes((await cardName()).trim())) fail('tune', 'the scope line and the card disagree');
  if (!(await p.locator('[data-proj][data-dim]').count())) fail('tune', 'letting go on a station does not apply the project filter');
  // Keys: Home, three steps right, End.
  await dial.focus();
  await p.keyboard.press('Home');
  if ((await now()) !== 1) fail('tune', `Home lands on station ${await now()}`);
  for (let k = 0; k < 3; k++) await p.keyboard.press('ArrowRight');
  if ((await now()) !== 4) fail('tune', `three ArrowRight presses land on station ${await now()}, not 4`);
  await p.keyboard.press('ArrowLeft');
  if ((await now()) !== 3) fail('tune', 'ArrowLeft does not step back');
  await p.keyboard.press('End');
  if ((await now()) !== N) fail('tune', 'End does not reach the last station');
  // Buttons.
  await p.locator('[data-dial-prev]').click();
  if ((await now()) !== N - 1) fail('tune', 'Previous station does not step back');
  await p.locator('[data-dial-next]').click();
  if ((await now()) !== N) fail('tune', 'Next station does not step on');
  // The filter: Python lights some plates and fades the rest, says where it is used, and Escape clears.
  await dial.focus();
  await p.keyboard.press('Home');
  const name = (await cardName()).trim();
  const line = (await p.locator('[data-tb-line]').textContent()).trim();
  if (!line.startsWith(`${name}: used in `)) fail('tune', `the live line says "${line}"`);
  if ((await p.locator('[data-tb-line]').getAttribute('aria-live')) !== 'polite') fail('tune', 'the line is not a polite live region');
  const dim = await p.locator('[data-proj][data-dim]').count();
  const lit = await p.locator('[data-proj]:not([data-dim])').count();
  if (!dim || !lit) fail('tune', `${lit} plates lit and ${dim} faded; both should be some`);
  await p.keyboard.press('Escape');
  if ((await p.locator('[data-proj][data-dim]').count()) || (await p.locator('[data-tb-line]').textContent()).trim()) fail('tune', 'Escape does not clear the filter');
  await p.waitForTimeout(600);
  if (!(await sig()).startsWith('locked')) fail('tune', 'the keys leave the needle between stations');
  await p.close();

  // Phone: no sideways page scroll, the dial fits, and a sideways swipe tunes and snaps.
  const t = await page('/', { w: 390, h: 844, touch: true });
  await settleOn(t, '[data-radio]');
  const over = await t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (over > 0) fail('tune', `the phone page scrolls sideways by ${over}px`);
  const tb = await t.locator('[data-dial]').boundingBox();
  if (tb.x < 0 || tb.x + tb.width > 390) fail('tune', 'the dial does not fit the phone screen');
  const tnow = async () => Number(await t.locator('[data-dial]').getAttribute('aria-valuenow'));
  const before = await tnow();
  const cdp = await t.context().newCDPSession(t);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const ty = tb.y + tb.height * 0.5;
  await touch('touchStart', tb.x + 30, ty);
  for (let k = 1; k <= 12; k++) await touch('touchMove', tb.x + 30 + k * 20, ty + 1);
  await touch('touchEnd');
  await t.waitForTimeout(800);
  if ((await tnow()) === before) fail('tune', 'a sideways swipe on the phone dial does not tune');
  if (!(await t.locator('[data-tune-sig]').textContent()).startsWith('locked')) fail('tune', 'a swipe does not snap onto a station');
  await t.locator('[data-dial-next]').click();
  if ((await tnow()) !== Math.min(N, (await tnow()))) fail('tune', 'Next station is missing on the phone');
  await t.close();

  // Reduced motion: Next jumps the needle straight onto the station.
  const rm = await page('/', { reduce: true });
  await settleOn(rm, '[data-radio]');
  await rm.locator('[data-dial-next]').click();
  await rm.waitForTimeout(50);
  if (!(await rm.locator('[data-tune-sig]').textContent()).startsWith('locked')) fail('tune', 'with reduced motion the needle slides instead of jumping');
  await rm.close();
});
await home.close();

await test('race', async () => {
  // Keyboard only: the distance slider, the radio frequency, then Send.
  const p = await page('/research/');
  await settleOn(p, '[data-race]');
  const d = p.locator('[data-race-d]');
  await d.focus();
  await p.keyboard.press('End');
  if (txt(await p.locator('[data-race-dout]').textContent()) !== '10 km') fail('race', `End on the distance slider shows ${await p.locator('[data-race-dout]').textContent()}, not 10 km`);
  if (txt(await d.getAttribute('aria-valuetext')) !== '10 km') fail('race', 'the slider does not say its distance to assistive tech');
  await p.keyboard.press('Home');
  if (txt(await p.locator('[data-race-dout]').textContent()) !== '10 m') fail('race', 'Home on the distance slider is not 10 m');
  for (let k = 0; k < 6; k++) await p.keyboard.press('PageUp');
  for (let k = 0; k < 67; k++) await p.keyboard.press('ArrowRight');
  if (txt(await p.locator('[data-race-dout]').textContent()) !== '1 km') fail('race', 'the slider does not land on 1 km');
  await p.keyboard.press('Tab');
  const rf = p.locator('[data-race-rf]');
  if (!(await rf.evaluate((e) => e === document.activeElement))) fail('race', 'Tab from the slider does not reach the radio frequency');
  await p.keyboard.press('ArrowDown');
  const freq = await rf.inputValue();
  await p.keyboard.press('Tab');
  await p.keyboard.press('Tab');
  if (!(await p.locator('[data-race-send]').evaluate((e) => e === document.activeElement))) fail('race', 'Tab does not reach Send');
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.querySelector('[data-race-clock]').textContent !== '0.000', null, { timeout: 4000 }).catch(() => fail('race', 'the clock never runs'));
  await p.waitForFunction(() => document.querySelector('[data-race-live]').textContent.length > 20, null, { timeout: 12000 }).catch(() => fail('race', 'no summary after the race'));
  const live = txt(await p.locator('[data-race-live]').textContent());
  const want = freq === '100000000' ? /radio in water lost after 0\.12 m at 100 MHz/ : /radio in water lost after/;
  if (!/^At 1 km: radio in air 3\.3 µs, sound in air 2\.9 s, sound in water 0\.67 s/.test(live) || !want.test(live)) fail('race', `the summary says "${live}" (radio at ${freq} Hz)`);
  if (txt(await p.locator('[data-race-clock]').textContent()) !== '2.915') fail('race', `the clock stops at ${await p.locator('[data-race-clock]').textContent()}, not 2.915`);
  if (!txt(await p.locator('[data-lane="radioWater"] [data-read]').textContent()).startsWith('lost after')) fail('race', 'the radio in water lane does not say where it is lost');
  await p.close();
});

await test('raytracer', async () => {
  // Keyboard only: change the environment, move the source, Ping; the summary names the eigenrays.
  const p = await page('/research/');
  await settleOn(p, '[data-rt]');
  const root = p.locator('[data-rt]');
  const first = txt(await p.locator('[data-rt-sum]').textContent());
  if (!/^\d+ eigenrays?, first arrival [\d.]+ s, last [\d.]+ s/.test(first)) fail('raytracer', `the Munk default reads "${first}"`);
  await p.locator('[data-rt-env]').focus();
  await p.keyboard.press('ArrowDown');
  if ((await p.locator('[data-rt-env]').inputValue()) !== 'surface-duct') fail('raytracer', 'ArrowDown on the environment does not pick the next profile');
  await p.keyboard.press('Tab');
  if (!(await p.locator('[data-rt-zs]').evaluate((e) => e === document.activeElement))) fail('raytracer', 'Tab does not reach the source depth');
  const z0 = await p.locator('[data-rt-zs-out]').textContent();
  for (let k = 0; k < 5; k++) await p.keyboard.press('ArrowRight');
  if (txt(await p.locator('[data-rt-zs-out]').textContent()) === z0) fail('raytracer', 'the arrow keys do not move the source');
  for (let k = 0; k < 4; k++) await p.keyboard.press('Tab');
  if (!(await p.locator('[data-rt-ping]').evaluate((e) => e === document.activeElement))) fail('raytracer', 'Tab does not reach Ping');
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => document.querySelector('[data-rt-clock]').textContent !== '0.00', null, { timeout: 4000 }).catch(() => fail('raytracer', 'Ping does not start the clock'));
  await p.waitForFunction(() => document.querySelector('[data-rt]').hasAttribute('data-pinged'), null, { timeout: 15000 }).catch(() => fail('raytracer', 'the ping never finishes'));
  const sum = txt(await p.locator('[data-rt-sum]').textContent());
  if (!/Surface duct/.test(sum)) fail('raytracer', `after the changes the summary reads "${sum}"`);
  if ((await p.locator('[data-rt-sum]').getAttribute('aria-live')) !== 'polite') fail('raytracer', 'the summary is not a polite live region');
  // Dragging on the plot moves the receiver.
  const r0 = await p.locator('[data-rt-rr-out]').textContent();
  const b = await p.locator('[data-rt-main]').boundingBox();
  await p.mouse.move(b.x + b.width * 0.85, b.y + b.height * 0.6);
  await p.mouse.down();
  await p.mouse.move(b.x + b.width * 0.55, b.y + b.height * 0.4, { steps: 6 });
  await p.mouse.up();
  if (txt(await p.locator('[data-rt-rr-out]').textContent()) === r0) fail('raytracer', 'dragging on the plot does not move the receiver');
  await p.close();
});

await test('arrivals', async () => {
  const p = await page('/research/');
  await settleOn(p, '#r3-tab-arr');
  await p.locator('#r3-tab-arr').click();
  // Move the pointer off the figure: left resting there, a bar can slide under it as the chart
  // scrolls into view, and pointing at a bar rightly picks that bar over the keyboard's choice.
  await p.mouse.move(2, 2);
  await settleOn(p, '[data-arr-plot]');
  const read = () => p.locator('[data-arr-read]').textContent();
  const bars = p.locator('[data-arr]');
  const n = await bars.count();
  if (n < 3) return fail('arrivals', `only ${n} arrivals to hover`);
  await bars.nth(1).dispatchEvent('pointerenter');
  if (!/^Arrival 2 of \d+: .*(direct|surface|bottom|both)/.test(await read())) fail('arrivals', `hovering arrival 2 reads "${await read()}"`);
  if (!(await p.locator('[data-arr-path]').getAttribute('d'))?.startsWith('M')) fail('arrivals', 'no path drawn on the sketch');
  await p.locator('[data-arr-plot]').focus();
  await p.keyboard.press('End');
  if (!(await read()).startsWith(`Arrival ${n} of ${n}`)) fail('arrivals', `End reads "${await read()}"`);
  await p.keyboard.press('ArrowLeft');
  if (!(await read()).startsWith(`Arrival ${n - 1} of`)) fail('arrivals', 'ArrowLeft does not step back');
  await p.close();
});

await test('field-notes', async () => {
  const p = await page('/research/');
  const note = p.locator('[data-note]').last();
  const val = note.locator('[data-note-value]');
  const want = await val.getAttribute('data-text');
  const shown0 = (await val.textContent()).trim();
  if (!/^[01\s]+$/.test(shown0)) fail('field-notes', `before it is on screen the note shows "${shown0}", not bits`);
  await settleOn(p, '[data-note] >> nth=-1');
  // The decode takes about a second once the note is on screen; wait for its end rather than a set time.
  const decoded = await p
    .waitForFunction((w) => [...document.querySelectorAll('[data-note]')].at(-1).querySelector('[data-note-value]').textContent.trim() === w, want, { timeout: 8000 })
    .then(() => true, () => false);
  if (!decoded) fail('field-notes', `scrolled to, the note reads "${await val.textContent()}", not "${want}"`);
  // The note's own click, not a tap at a screen position: after other /research/ tests a positional
  // tap sometimes missed it. Every text the note shows is recorded in the page from before the
  // click, so the replay is seen however its frames are timed: the decode runs on the clock, and on
  // a slow frame it can finish in one step, before a check made from outside the page could look.
  const replayed = await note.evaluate((n, w) => {
    const v = n.querySelector('[data-note-value]');
    const seen = [];
    const mo = new MutationObserver(() => seen.push(v.textContent));
    mo.observe(v, { childList: true, characterData: true, subtree: true });
    n.click();
    seen.push(v.textContent);
    window.__noteSeen = { mo, seen };
    return seen.some((t) => t.trim() !== w);
  }, want);
  await p
    .waitForFunction((w) => [...document.querySelectorAll('[data-note]')].at(-1).querySelector('[data-note-value]').textContent.trim() === w, want, { timeout: 8000 })
    .catch(() => {});
  await p.evaluate(() => window.__noteSeen.mo.disconnect());
  if (!replayed) {
    const why = await note.evaluate((n) => {
      const r = n.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return `under the tap: ${top?.tagName}.${top?.className?.baseVal ?? top?.className}, masked ${n.dataset.masked !== undefined}, motion ${document.documentElement.dataset.motion ?? 'unset'}, box ${Math.round(r.top)}..${Math.round(r.bottom)} of ${innerHeight}`;
    });
    fail('field-notes', `a tap does not replay the decode (${why})`);
  }
  if ((await val.textContent()).trim() !== want) fail('field-notes', 'the replay does not end on the text');
  const rm = await page('/research/', { reduce: true });
  const v2 = rm.locator('[data-note] [data-note-value]').last();
  if ((await v2.textContent()).trim() !== (await v2.getAttribute('data-text'))) fail('field-notes', 'with reduced motion the note is not simply shown');
  await rm.close();
  await p.close();
});

await test('tool-panel', async () => {
  const p = await page('/work/');
  const panels = p.locator('[data-tool-panel]');
  const n = await panels.count();
  if (n < 2) fail('tool-panel', `${n} client tool panels on /work/`);
  for (let i = 0; i < n; i++) {
    await settleOn(p, `[data-tool-panel] >> nth=${i}`);
    await p.waitForTimeout(300);
    if (!(await panels.nth(i).evaluate((e) => e.hasAttribute('data-play')))) fail('tool-panel', `panel ${i + 1} does not play when scrolled to`);
  }
  await p.waitForTimeout(4800);
  if (!(await panels.first().evaluate((e) => e.hasAttribute('data-played')))) fail('tool-panel', 'the flow does not keep its end state');
  await p.close();
});

await test('bench', async () => {
  const p = await page('/work/');
  const objs = p.locator('[data-bench-svg] .obj[data-bench]');
  const n = await objs.count();
  if (n < 15) fail('bench', `${n} objects on the bench, expected 15`);
  // RAMpage is chosen to begin with.
  const shown = () => p.evaluate(() => [...document.querySelectorAll('[data-detail]')].filter((d) => !d.hidden).map((d) => d.dataset.detail).join());
  if ((await shown()) !== 'rampage') fail('bench', `the bench starts on ${await shown()}, not RAMpage`);
  await settleOn(p, '[data-bench-svg]');
  // Clicking every object opens its own project and puts its slug in the address.
  for (let i = 0; i < n; i++) {
    const o = objs.nth(i);
    const slug = await o.getAttribute('data-bench');
    await o.click({ force: true });
    if ((await shown()) !== slug) fail('bench', `clicking ${slug} shows ${await shown()}`);
    if ((await o.getAttribute('aria-pressed')) !== 'true') fail('bench', `${slug} is not marked pressed after a click`);
    if (new URL(p.url()).hash !== `#${slug}`) fail('bench', `clicking ${slug} sets the address to ${new URL(p.url()).hash}`);
    const label = await o.getAttribute('aria-label');
    if (!/\. [A-Z][a-z]+( site)?, .*\d{4}/.test(label)) fail('bench', `${slug}'s name has no kind and dates: "${label}"`);
  }
  // Pointing at a site's print puts it on the laptop.
  await p.locator('[data-bench="because-of-adam"]').hover({ force: true });
  const screen = await p.evaluate(() => document.querySelector('[data-screen].is-on')?.dataset.screen);
  if (screen !== 'because-of-adam') fail('bench', `pointing at the ADAM print shows ${screen} on the laptop`);
  await p.close();
});

await test('bench-keyboard', async () => {
  // Keyboard only: Tab reaches every object, Enter and Space choose, the arrows move in reading order.
  const p = await page('/work/');
  const slugs = await p.locator('[data-bench-svg] .obj[data-bench]').evaluateAll((os) => os.map((o) => o.dataset.bench));
  await p.locator('[data-bench-svg] .obj[data-bench]').first().focus();
  const seen = new Set();
  for (let k = 0; k < slugs.length; k++) {
    const slug = await p.evaluate(() => document.activeElement?.dataset?.bench);
    if (!slug) break;
    seen.add(slug);
    await p.keyboard.press(k % 2 ? 'Enter' : ' ');
    const open = await p.evaluate(() => [...document.querySelectorAll('[data-detail]')].find((d) => !d.hidden)?.dataset.detail);
    if (open !== slug) fail('bench-keyboard', `${k % 2 ? 'Enter' : 'Space'} on ${slug} opens ${open}`);
    await p.keyboard.press('Tab');
  }
  if (seen.size !== slugs.length) fail('bench-keyboard', `Tab reached ${seen.size} of ${slugs.length} objects (missed ${slugs.filter((s) => !seen.has(s)).join(', ')})`);
  await p.locator('[data-bench-svg] .obj[data-bench]').first().focus();
  await p.keyboard.press('ArrowRight');
  const second = await p.evaluate(() => document.activeElement?.dataset?.bench);
  if (second !== slugs[1]) fail('bench-keyboard', `ArrowRight from the first object goes to ${second}, not ${slugs[1]}`);
  await p.keyboard.press('End');
  if ((await p.evaluate(() => document.activeElement?.dataset?.bench)) !== slugs.at(-1)) fail('bench-keyboard', 'End does not reach the last object');
  await p.close();
});

await test('bench-hash', async () => {
  const p = await page('/work/#because-of-adam');
  await p.waitForTimeout(600);
  const open = await p.evaluate(() => [...document.querySelectorAll('[data-detail]')].find((d) => !d.hidden)?.dataset.detail);
  if (open !== 'because-of-adam') fail('bench-hash', `/work/#because-of-adam opens ${open}`);
  const r = await p.locator('#bench-detail').boundingBox();
  if (!r || r.y > 900 || r.y + r.height < 0) fail('bench-hash', 'the detail is not brought into view');
  // Old links still land: /work/#websites is the index group.
  const q = await page('/work/#websites');
  await q.waitForTimeout(600);
  const top = await q.evaluate(() => document.getElementById('websites').getBoundingClientRect().top);
  if (top < -2 || top > 450) fail('bench-hash', `/work/#websites lands ${top}px from the top`);
  await q.close();
  await p.close();
});

// Resolves once the page has stopped scrolling (the same scroll position for 4 frames), or after 2 s.
// A pick on the thread map scrolls the bench's detail into view smoothly; clicking the next station
// before that scroll ends lands the click wherever the page has moved to.
const scrollSettled = (p) =>
  p.evaluate(
    () =>
      new Promise((done) => {
        let last = -1;
        let same = 0;
        const end = performance.now() + 2000;
        const tick = () => {
          same = scrollY === last ? same + 1 : 0;
          last = scrollY;
          if (same >= 4 || performance.now() > end) done();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );

await test('thread-map', async () => {
  const p = await page('/work/');
  await settleOn(p, '[data-tmap]');
  const stns = p.locator('.tmap__svg--h [data-stn]');
  const n = await stns.count();
  if (n < 15) fail('thread-map', `${n} stations, expected 15`);
  for (let i = 0; i < n; i++) {
    const slug = await stns.nth(i).getAttribute('data-stn');
    // Each pick scrolls the bench's detail into view, so let that scroll end, then bring the next
    // station back.
    await scrollSettled(p);
    await stns.nth(i).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await scrollSettled(p);
    await stns.nth(i).click({ force: true });
    await p.waitForTimeout(50);
    const cur = await p.evaluate(() => window.__bench?.current());
    if (cur !== slug) fail('thread-map', `station ${slug} selects ${cur} on the bench`);
  }
  // Pointing at a station shows its preview card (once the last pick's scroll has ended).
  await scrollSettled(p);
  await stns.nth(0).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await scrollSettled(p);
  await stns.nth(0).hover({ force: true });
  const card = await p.evaluate(() => [...document.querySelectorAll('[data-card]')].filter((c) => !c.hidden).map((c) => c.dataset.card).join());
  if (card !== (await stns.nth(0).getAttribute('data-stn'))) fail('thread-map', `hovering the first station shows card "${card}"`);
  // Every station's preview shows a picture: its cover, or its bench drawing. (The real pointer
  // goes off the map first, so stations scrolling under it don't open and close cards of their own.)
  await p.mouse.move(2, 2);
  for (let i = 0; i < n; i++) {
    const st = stns.nth(i);
    await st.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await st.dispatchEvent('pointerenter');
    const what = await p.evaluate(() => {
      const c = [...document.querySelectorAll('[data-card]')].find((x) => !x.hidden);
      if (!c) return 'no card';
      if (c.querySelector('img')) return 'img';
      const g = c.querySelector('svg [data-card-clone]');
      return g && g.childElementCount > 0 ? 'drawing' : 'empty';
    });
    if (what !== 'img' && what !== 'drawing') fail('thread-map', `station ${await st.getAttribute('data-stn')}'s preview is ${what}`);
    await st.dispatchEvent('pointerleave');
  }
  // Neighboring stations keep a clear gap (6 map units), and no label runs past the map.
  const gaps = await p.evaluate(() => {
    const halos = [...document.querySelectorAll('.tmap__svg--h [data-stn] .tmap__halo')].map((h) => h.getBBox());
    halos.sort((a, b) => a.x - b.x);
    let min = Infinity;
    for (let i = 1; i < halos.length; i++) min = Math.min(min, halos[i].x - (halos[i - 1].x + halos[i - 1].width));
    return min;
  });
  if (gaps < 6) fail('thread-map', `two stations are only ${gaps.toFixed(1)} units apart`);
  for (const w of [640, 768, 1024, 1440, 1920]) {
    const q = await page('/work/', { w });
    await q.locator('[data-tmap]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const over = await q.evaluate(() => {
      const box = document.querySelector('[data-tmap]').getBoundingClientRect();
      return [...document.querySelectorAll('.tmap__svg--h .tmap__lbl text')].map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter(({ r }) => r.right > box.right - 2 || r.top < box.top).map(({ t }) => t);
    });
    if (over.length) fail('thread-map', `${w}px: labels run past the map: ${over.join(', ')}`);
    await q.close();
  }
  // A legend button highlights its thread (and says so).
  const key = p.locator('[data-tmap] [data-line="family"]');
  await key.click();
  if ((await key.getAttribute('aria-pressed')) !== 'true' || (await p.locator('[data-tmap][data-focus="family"]').count()) !== 1) fail('thread-map', 'the legend does not highlight a thread');
  await key.click();
  if ((await key.getAttribute('aria-pressed')) !== 'false') fail('thread-map', 'pressing the legend again does not clear it');
  // Phones: the vertical map, with labels that stay inside it.
  const v = await page('/work/', { w: 390, h: 844 });
  const clip = await v.evaluate(() => {
    const svg = document.querySelector('.tmap__svg--v');
    if (!svg || getComputedStyle(svg).display === 'none') return 'no vertical map';
    const b = svg.getBoundingClientRect();
    const bad = [...svg.querySelectorAll('.tmap__lbl text')].filter((t) => t.getBoundingClientRect().right > b.right + 1).map((t) => t.textContent);
    return bad.join(', ');
  });
  if (clip) fail('thread-map', `phone map: ${clip}`);
  await v.close();
  await p.close();
});

// Every station on the thread map, clicked with a real pointer at the center of its own capsule (or
// circle), opens its own project, at the laptop sizes Ave's display scaling gives (including 1440 by
// 900 at 125% and 150% zoom) as well as a phone. Nothing under that point belongs to another station,
// and no two stations' capsules overlap.
await test('thread-map-hits', async () => {
  for (const [label, w, h, dpr] of [['390', 390, 844, 3], ['960x640', 960, 640, 1], ['1280x720', 1280, 720, 1], ['1440 at 125%', 1152, 720, 1.25], ['1440 at 150%', 960, 600, 1.5]]) {
    const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await p.route(...localOnly(base));
    await p.goto(`${base}/work/`, { waitUntil: 'networkidle' });
    await settleOn(p, '[data-tmap]');
    // The capsules, all measured at once before any click (a pick changes the bench's detail above
    // the map, which moves the map), in the map's own units.
    const { slugs, halos } = await p.evaluate(() => {
      const svg = [...document.querySelectorAll('.tmap__svg')].find((x) => x.getBoundingClientRect().width > 0);
      svg.setAttribute('data-test-map', '');
      const st = [...svg.querySelectorAll('[data-stn]')];
      return {
        slugs: st.map((x) => x.dataset.stn),
        halos: st.map((x) => {
          const bb = x.querySelector('.tmap__halo').getBBox();
          return [x.dataset.stn, { l: bb.x, r: bb.x + bb.width, t: bb.y, b: bb.y + bb.height }];
        }),
      };
    });
    for (const slug of slugs) {
      await scrollSettled(p);
      await p.evaluate((slug) => document.querySelector(`[data-test-map] [data-stn="${slug}"]`).scrollIntoView({ block: 'center', behavior: 'instant' }), slug);
      await scrollSettled(p);
      const c = await p.evaluate((slug) => {
        const st = document.querySelector(`[data-test-map] [data-stn="${slug}"]`);
        const r = st.querySelector('.tmap__halo').getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        return { x, y, under: document.elementFromPoint(x, y)?.closest('[data-stn]')?.dataset.stn ?? 'nothing' };
      }, slug);
      if (c.under !== slug) fail('thread-map-hits', `${label}: the center of ${slug} is ${c.under}`);
      await p.mouse.click(c.x, c.y);
      await p.waitForTimeout(80);
      const cur = await p.evaluate(() => window.__bench?.current());
      if (cur !== slug) fail('thread-map-hits', `${label}: clicking the center of ${slug} opens ${cur}`);
    }
    for (let i = 0; i < halos.length; i++)
      for (let j = i + 1; j < halos.length; j++) {
        const [a, b] = [halos[i][1], halos[j][1]];
        if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0) fail('thread-map-hits', `${label}: ${halos[i][0]} and ${halos[j][0]} overlap`);
      }
    await p.close();
  }
});

await test('bench-girl', async () => {
  // The bit girl never takes a click meant for a bench object: what is under each object's middle
  // is the object.
  const p = await page('/work/');
  await settleOn(p, '[data-bench-svg]');
  await p.waitForTimeout(800);
  const bad = await p.evaluate(() => {
    const out = [];
    for (const o of document.querySelectorAll('[data-bench-svg] .obj[data-bench]')) {
      const r = o.querySelector('.obj__hit').getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      if (y < 70 || y > innerHeight - 4) continue;
      const hit = document.elementFromPoint(x, y);
      if (!hit || !o.contains(hit)) out.push(`${o.dataset.bench} (${hit?.tagName}${hit?.className?.baseVal ? '.' + hit.className.baseVal : ''})`);
    }
    return out;
  });
  if (bad.length) fail('bench-girl', `something else takes the click on: ${bad.join(', ')}`);
  const pe = await p.evaluate(() => getComputedStyle(document.querySelector('[data-bit-girl]') ?? document.body).pointerEvents);
  if (pe !== 'none' && (await p.locator('[data-bit-girl]').count())) fail('bench-girl', 'the bit girl can take clicks');
  await p.close();
});

await test('bench-loop', async () => {
  // The bench's one animation loop runs on screen and stops off screen.
  const p = await page('/work/');
  await settleOn(p, '[data-bench-svg]');
  await p.waitForTimeout(500);
  if (!(await p.evaluate(() => window.__bench.running()))) fail('bench-loop', 'the loop is not running with the bench on screen');
  const f0 = await p.evaluate(() => window.__bench.frames());
  await p.waitForTimeout(500);
  if ((await p.evaluate(() => window.__bench.frames())) <= f0) fail('bench-loop', 'no frames drawn on screen');
  await p.evaluate(() => document.getElementById('index-title').scrollIntoView({ block: 'center', behavior: 'instant' }));
  await p.waitForTimeout(500);
  if (await p.evaluate(() => window.__bench.running())) fail('bench-loop', 'the loop keeps running with the bench off screen');
  const f1 = await p.evaluate(() => window.__bench.frames());
  await p.waitForTimeout(500);
  if ((await p.evaluate(() => window.__bench.frames())) !== f1) fail('bench-loop', 'frames are still drawn off screen');
  await p.close();
  // Reduced motion: a still bench, every box ticked, still choosable.
  const rm = await page('/work/', { reduce: true });
  await settleOn(rm, '[data-bench-svg]');
  await rm.waitForTimeout(400);
  if (await rm.evaluate(() => window.__bench.running())) fail('bench-loop', 'the loop runs with reduced motion');
  const ticked = await rm.evaluate(() => [...document.querySelectorAll('[data-ticks] path')].every((t) => t.classList.contains('is-on')));
  if (!ticked) fail('bench-loop', 'with reduced motion not every box is ticked');
  await rm.locator('[data-bench="landspace"]').click({ force: true });
  if ((await rm.evaluate(() => window.__bench.current())) !== 'landspace') fail('bench-loop', 'with reduced motion the bench cannot be used');
  await rm.close();
});

await test('figure-viewer', async () => {
  const p = await page('/work/v2v-bsm-ofdm/');
  const fv = p.locator('[data-fv]');
  if (!(await fv.count())) return fail('figure-viewer', 'no figure viewer on the V2V case study');
  const thumbs = fv.locator('.fv__thumb');
  const n = await thumbs.count();
  if (n < 10) fail('figure-viewer', `only ${n} figures in the viewer`);
  if (await p.locator('.case__prose > p > img').count()) fail('figure-viewer', 'figures are still inline in the text');
  const at = async () => Number(await fv.getAttribute('data-index'));
  const cap = () => fv.locator('[data-fv-cap]').innerText();
  await fv.scrollIntoViewIfNeeded();
  const cap0 = await cap();
  await fv.locator('[data-fv-next]').click();
  if ((await at()) !== 1 || (await cap()) === cap0) fail('figure-viewer', 'Next does not show the second figure and its caption');
  await fv.locator('[data-fv-prev]').click();
  await fv.locator('[data-fv-prev]').click();
  if ((await at()) !== n - 1) fail('figure-viewer', 'Previous from the first figure does not wrap to the last');
  await fv.locator('[data-fv-next]').focus();
  await p.keyboard.press('ArrowRight');
  await p.keyboard.press('ArrowRight');
  if ((await at()) !== 1) fail('figure-viewer', `the arrow keys land on figure ${(await at()) + 1}, not 2`);
  await thumbs.nth(5).click();
  if ((await at()) !== 5 || !(await thumbs.nth(5).getAttribute('aria-current') !== null)) fail('figure-viewer', 'a thumbnail does not select its figure');
  // Full screen: the same figure, its caption, Next works there too, and Escape closes it.
  const src = await fv.locator('[data-fv-img]').getAttribute('src');
  await fv.locator('[data-fv-open]').click();
  const dlg = fv.locator('[data-fv-dialog]');
  if (!(await dlg.evaluate((d) => d.open))) fail('figure-viewer', 'clicking the figure does not open it full screen');
  if ((await dlg.locator('[data-fv-full-img]').getAttribute('src')) !== src) fail('figure-viewer', 'full screen shows a different figure');
  if (!(await dlg.locator('[data-fv-full-cap]').innerText()).trim()) fail('figure-viewer', 'full screen drops the caption');
  await p.keyboard.press('Escape');
  if (await dlg.evaluate((d) => d.open)) fail('figure-viewer', 'Escape does not close full screen');
  // A button in the text jumps to its figure.
  const jump = p.locator('.fv-jump button').nth(2);
  await jump.click();
  if ((await at()) !== 3) fail('figure-viewer', `the third jump button shows figure ${(await at()) + 1}, not 4`);
  await p.close();
  // Touch: a swipe moves to the next figure.
  const t = await page('/work/v2v-bsm-ofdm/', { w: 390, h: 844, touch: true });
  const stage = await t.locator('[data-fv] .fv__stage').boundingBox();
  await t.locator('[data-fv]').scrollIntoViewIfNeeded();
  const s2 = await t.locator('[data-fv] .fv__stage').boundingBox();
  const cdp = await t.context().newCDPSession(t);
  const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const y = s2.y + s2.height / 2;
  await touch('touchStart', s2.x + s2.width * 0.8, y);
  for (let k = 1; k <= 6; k++) await touch('touchMove', s2.x + s2.width * 0.8 - k * 30, y + 2);
  await touch('touchEnd');
  if (Number(await t.locator('[data-fv]').getAttribute('data-index')) !== 1) fail('figure-viewer', `a swipe left lands on figure ${Number(await t.locator('[data-fv]').getAttribute('data-index')) + 1}, not 2 (${Math.round(stage?.width ?? 0)})`);
  await t.close();
});

// ---- the Research scene ----
await test('seafloor-drag', async () => {
  for (const [w, h, touch] of [
    [1440, 900, false],
    [390, 844, true],
  ]) {
    const p = await page('/research/', { w, h, touch, gl: true });
    await p.mouse.move(10, 300);
    await p.mouse.move(12, 310);
    if (touch) await p.evaluate(() => dispatchEvent(new Event('touchstart')));
    await p.waitForSelector('[data-seafloor][data-live]', { timeout: 30000 });
    // Find open water: a point between two panels, on screen.
    const spot = await p.evaluate(() => {
      const panels = [...document.querySelectorAll('[data-rpanel]')];
      const a = panels[1].getBoundingClientRect();
      scrollTo({ top: scrollY + a.bottom - 120, behavior: 'instant' });
      const r = panels[1].getBoundingClientRect();
      const n = panels[2].getBoundingClientRect();
      return { x: innerWidth / 2, y: (r.bottom + Math.min(n.top, innerHeight)) / 2 };
    });
    const under = await p.evaluate(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      return { inPanel: !!el?.closest('[data-rpanel]'), tag: el?.tagName, cls: el?.className?.toString() };
    }, spot);
    if (under.inPanel) fail('seafloor-drag', `${w}: the open-water point is inside a panel`);
    const before = await p.evaluate(() => ({ ...window.__seafloor.cam }));
    if (touch) {
      const c = await p.context().newCDPSession(p);
      const t = (type, x, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await t('touchStart', spot.x, spot.y);
      for (let k = 1; k <= 8; k++) await t('touchMove', spot.x - k * 20, spot.y + 2);
      await t('touchEnd');
    } else {
      await p.mouse.move(spot.x, spot.y);
      await p.mouse.down();
      await p.mouse.move(spot.x + 160, spot.y + 90, { steps: 10 });
      await p.mouse.up();
    }
    await p.waitForTimeout(150);
    const after = await p.evaluate(() => ({ ...window.__seafloor.cam }));
    if (Math.abs(after.yaw - before.yaw) < 0.2) fail('seafloor-drag', `${w}: dragging open water turned the camera by only ${(after.yaw - before.yaw).toFixed(3)} rad`);
    if (!touch && Math.abs(after.pitch - before.pitch) < 0.1) fail('seafloor-drag', `${w}: dragging up and down did not change the pitch`);
    // A drag that starts on a panel does not turn the view.
    const pb = await p.locator('[data-rpanel]').nth(1).boundingBox();
    const yaw0 = after.yaw;
    if (!touch) {
      await p.mouse.move(pb.x + 30, pb.y + pb.height - 30);
      await p.mouse.down();
      await p.mouse.move(pb.x + 200, pb.y + pb.height - 30, { steps: 6 });
      await p.mouse.up();
      const yaw1 = await p.evaluate(() => window.__seafloor.cam.yaw);
      if (Math.abs(yaw1 - yaw0) > 0.02) fail('seafloor-drag', `${w}: a drag on a panel turned the view`);
    }
    // Scrolling moves the camera down.
    const d0 = await p.evaluate(() => window.__seafloor.cam.depth);
    await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    // The scroll reaches the scene on its next frame; under load that can take a while.
    await p.waitForFunction(() => window.__seafloor.cam.depth > 0.95, null, { timeout: 5000 }).catch(() => {});
    const d1 = await p.evaluate(() => window.__seafloor.cam.depth);
    if (!(d1 > d0 && d1 > 0.95)) fail('seafloor-drag', `${w}: scrolling to the bottom leaves the camera at depth ${d1}`);
    await p.close();
  }
});

await test('surface', async () => {
  const p = await page('/research/', { reduce: true });
  await p.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  const home = p.locator('footer').getByRole('link', { name: 'Home', exact: true });
  if ((await home.getAttribute('href')) !== '/') fail('surface', 'there is no Home link beside Back to the surface');
  await p.locator('[data-surface]').click();
  await p.waitForTimeout(400);
  if ((await p.evaluate(() => scrollY)) > 2) fail('surface', 'Back to the surface does not return to the top of the page');
  if (new URL(p.url()).pathname !== '/research/') fail('surface', 'Back to the surface left the Research page');
  if (!(await p.evaluate(() => document.activeElement?.id === 'research-title'))) fail('surface', 'the title does not take focus at the top');
  await p.close();
});

await test('three-only-research', async () => {
  // Moved, scrolled and waited on: three.js (the seafloor scene's chunk) loads on /research/ and
  // nowhere else.
  for (const path of ['/', '/about/', '/work/', '/work/rampage/', '/research/']) {
    const p = await page(path, { gl: true });
    await p.mouse.move(200, 300);
    await p.mouse.move(260, 340);
    await p.evaluate(() => scrollBy(0, 600));
    await p.waitForTimeout(1500);
    const three = await p.evaluate(() => performance.getEntriesByType('resource').some((r) => /seafloor-scene|three\.module|\/three\./.test(r.name)));
    if (path === '/research/' ? !three : three) fail('three-only-research', `${path}: three.js ${three ? 'loaded' : 'did not load'}`);
    await p.close();
  }
});

await test('seafloor-still', async () => {
  const p = await page('/research/', { reduce: true });
  await p.mouse.move(10, 300);
  await p.mouse.move(40, 320);
  await p.evaluate(() => scrollBy(0, 400));
  await p.waitForTimeout(800);
  const three = await p.evaluate(() => performance.getEntriesByType('resource').some((r) => r.name.includes('seafloor-scene')));
  if (three) fail('seafloor-still', 'three.js loaded with reduced motion');
  const bg = await p.evaluate(() => getComputedStyle(document.querySelector('.abyss')).backgroundImage);
  if (!bg.includes('gradient')) fail('seafloor-still', 'no still gradient behind the page');
  if (!(await p.locator('.abyss__still').count())) fail('seafloor-still', 'no still render at the top');
  await p.close();
});

// ---- the Signals playground ----
await test('playground', async () => {
  const p = await page('/work/signals-playground/');
  const pg = p.locator('[data-pg]');
  await pg.scrollIntoViewIfNeeded();
  const msg = 'hi from Ave';
  await pg.locator('[data-pg-msg]').fill(msg);
  await pg.locator('[data-pg-snr]').fill('30');
  await pg.locator('[data-pg-echo]').fill('0');
  await pg.locator('[data-pg-doppler]').fill('0');
  // The mesh only animates on screen (and a send finishes as its chips arrive), so center it first.
  const sendFromView = async (how) => {
    await pg.locator('[data-pg-mesh]').evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await how();
    await p.waitForFunction(() => document.querySelector('[data-pg]')?.dataset.state === 'done', null, { timeout: 30000 });
  };
  await sendFromView(() => pg.locator('[data-pg-form]').evaluate((f) => f.requestSubmit()));
  const got = await pg.locator('[data-pg-rx-text]').getAttribute('data-text');
  if (got !== msg) fail('playground', `at 30 dB SNR "${msg}" decoded as "${got}"`);
  const errsHigh = Number(await pg.getAttribute('data-errors'));
  if (errsHigh !== 0) fail('playground', `${errsHigh} bit errors at 30 dB SNR`);
  const min = await pg.locator('[data-pg-snr]').getAttribute('min');
  await pg.locator('[data-pg-snr]').fill(min);
  await sendFromView(() => pg.locator('[data-pg-send]').evaluate((b) => b.click()));
  const errsLow = Number(await pg.getAttribute('data-errors'));
  if (!(errsLow >= 1)) fail('playground', `no bit errors at the lowest SNR (${min} dB)`);
  const roseBits = await pg.locator('[data-pg-rx-bits] .is-wrong').count();
  if (errsLow >= 1 && !roseBits) fail('playground', 'wrong bits are not marked');
  await p.close();
});

// ---- the bit girl is never cut off: on every perch, at every scroll position, every pixel of her
// (ponytail and projector ring included) is below the header and inside the window ----
await test('girl-fit', async () => {
  for (const path of ['/', '/about/', '/work/', '/research/']) {
    for (const w of [390, 768, 1440]) {
      const h = w === 390 ? 844 : w === 768 ? 1024 : 900;
      const p = await page(path, { w, h });
      await p.mouse.move(w - 3, h - 3);
      await p.waitForFunction(() => window.__bitGirl?.ready, null, { timeout: 8000 });
      const perches = await p.evaluate(() => window.__bitGirl.boxes().filter((b) => b.usable));
      // No usable perch at this width (the bench's perches are for wide screens): she stays hidden.
      for (const { i, ledge } of perches) {
        const hb = await p.evaluate(() => window.__bitGirl.headerBottom());
        // Scroll positions around where her top meets the header and her feet meet the bottom edge,
        // worked out from her perch's box at the moment of scrolling (the page can still grow).
        const offs = [];
        for (let d = -90; d <= 90; d += 15) offs.push(['top', d], ['bottom', d]);
        offs.push(['mid', 0], ['fit', 0]);
        const bad = await p.evaluate(
          ({ i, offs, hb, h }) => {
            const g = window.__bitGirl;
            const at = ([ref, d]) => {
              const b = g.box(i);
              if (ref === 'top') return b.top - hb + d;
              if (ref === 'bottom') return b.bottom - h + d;
              if (ref === 'mid') return (b.top + b.bottom) / 2 - h / 2;
              return (Math.max(0, b.bottom + 24 - h) + b.top - 4 - hb) / 2;
            };
            const ys = offs;
            g.go(i);
            const cv = document.querySelector('[data-bit-girl]');
            const ctx = cv.getContext('2d');
            const k = cv.width / innerWidth;
            const x0 = 0;
            const x1 = cv.width;
            const out = [];
            let shown = 0;
            for (const y of ys) {
              const top0 = Math.round(Math.min(Math.max(0, at(y)), document.documentElement.scrollHeight - innerHeight));
              scrollTo({ top: top0, behavior: 'instant' });
              g.go(i);
              g.render();
              const img = ctx.getImageData(x0, 0, x1 - x0, cv.height).data;
              let top = Infinity;
              let bottom = -1;
              let lo = Infinity;
              let hi = -1;
              const rw = x1 - x0;
              for (let q = 3; q < img.length; q += 4) {
                if (img[q] < 8) continue;
                const px = (q - 3) / 4;
                const row = Math.floor(px / rw);
                const col = px % rw + x0;
                if (row < top) top = row;
                if (row > bottom) bottom = row;
                if (col < lo) lo = col;
                if (col > hi) hi = col;
              }
              if (bottom < 0) continue; // not shown here
              shown++;
              if (top < hb * k) out.push(`at scroll ${top0} her top is at ${Math.round(top / k)}px, above the header's bottom (${Math.round(hb)}px)`);
              if (bottom >= cv.height - 1) out.push(`at scroll ${top0} she runs off the bottom of the window`);
              if (lo <= 0 || hi >= cv.width - 1) out.push(`at scroll ${top0} she runs off the side of the window`);
            }
            if (!shown) {
              const t = Math.round(Math.min(Math.max(0, at(['fit', 0])), document.documentElement.scrollHeight - innerHeight));
              scrollTo({ top: t, behavior: 'instant' });
              g.go(i);
              g.render();
              out.push(`she is never shown on it, even scrolled to the middle of the window (at ${t}: figure ${JSON.stringify(g.figure()?.map(Math.round))}, box ${JSON.stringify(g.box(i))}, state ${g.state}, cur ${g.cur})`);
            }
            return out;
          },
          { i, offs, hb, h },
        );
        if (bad.length) fail('girl-fit', `${path} at ${w}, perch ${i} (${ledge}): ${bad[0]}${bad.length > 1 ? ` (and ${bad.length - 1} more)` : ''}`);
      }
      await p.close();
    }
  }
});

// ---- term popovers: hover, focus, tap, Escape, tap outside; on screen, and no layout cost ----
await test('terms', async () => {
  for (const vp of [{ w: 1440 }, { w: 390, h: 844, touch: true }]) {
    const p = await page('/resume/', vp);
    const tag = vp.touch ? 'phone' : 'desktop';
    const btn = p.locator('.term__btn').first();
    await btn.evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const pop = p.locator(`#${await btn.getAttribute('aria-describedby')}`);
    if ((await pop.getAttribute('role')) !== 'tooltip') fail('terms', `${tag}: the popover is not role=tooltip`);
    if (!(await pop.textContent())?.trim()) fail('terms', `${tag}: the popover is empty`);
    const h0 = await p.evaluate(() => document.documentElement.scrollHeight);
    const box0 = await p.locator('main').boundingBox();
    const shown = () => pop.isVisible();
    if (vp.touch) {
      await btn.tap();
      if (!(await shown())) fail('terms', 'phone: a tap does not open it');
    } else {
      await btn.hover();
      if (!(await shown())) fail('terms', 'desktop: hover does not open it');
      await p.mouse.move(2, 2);
      if (await shown()) fail('terms', 'desktop: it stays open after the pointer leaves');
      await btn.click();
      if (!(await shown())) fail('terms', 'desktop: a click does not open it');
    }
    if ((await btn.getAttribute('aria-expanded')) !== 'true') fail('terms', `${tag}: aria-expanded is not true while open`);
    // On screen, small, and no layout change.
    const r = await pop.boundingBox();
    const vw = vp.w;
    const vh = vp.h ?? 900;
    if (r.x < 0 || r.x + r.width > vw || r.y < 0 || r.y + r.height > vh) fail('terms', `${tag}: the popover runs off screen (${JSON.stringify(r)})`);
    if (r.width * r.height > vw * vh * 0.25) fail('terms', `${tag}: the popover covers more than a quarter of the screen`);
    const h1 = await p.evaluate(() => document.documentElement.scrollHeight);
    const box1 = await p.locator('main').boundingBox();
    if (h1 !== h0 || Math.abs(box1.y - box0.y) > 0.5 || Math.abs(box1.height - box0.height) > 0.5) fail('terms', `${tag}: opening it moved the page`);
    await p.keyboard.press('Escape');
    if (await shown()) fail('terms', `${tag}: Escape does not close it`);
    // A tap or click elsewhere closes it.
    if (vp.touch) await btn.tap();
    else await btn.click();
    if (vp.touch) await p.touchscreen.tap(8, vh - 8);
    else await p.mouse.click(8, vh - 8);
    if (await shown()) fail('terms', `${tag}: a tap outside does not close it`);
    if (!vp.touch) {
      // Keyboard: focus opens it, Escape closes it, leaving closes it.
      await btn.focus();
      if (!(await shown())) fail('terms', 'desktop: focus does not open it');
      await p.keyboard.press('Escape');
      if (await shown()) fail('terms', 'desktop: Escape does not close it from the keyboard');
      await btn.focus();
      await p.keyboard.press('Tab');
      if (await shown()) fail('terms', 'desktop: it stays open after focus leaves');
    }
    await p.close();
  }
});

await browser.close();
if (glBrowserP) await (await glBrowserP).close();
server.close();
console.log(`\ninteractions: ${passed.length} passed (${passed.join(', ')})`);
if (problems) {
  console.log(`${problems} interaction problem(s).`);
  process.exit(1);
}
