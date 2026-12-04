// Full-page screenshots of the given pages at 1440x900 and 390x844, light and dark, with motion
// reduced, into the folder given as the first argument. Run after a build:
// `node scripts/shoot-pages.mjs <out-dir> /work/ /work/rampage/ ...`
// SHOOT_SIZES=640x720,768x720 picks other sizes; SHOOT_SCHEMES=light picks one theme.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { serveDist, localOnly } from "./lib/serve-dist.mjs";

const [out, ...paths] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const { server, base } = serveDist("dist");
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
try {
  const sizes = process.env.SHOOT_SIZES
    ? process.env.SHOOT_SIZES.split(",").map((s) => s.split("x").map(Number))
    : [
        [1440, 900],
        [390, 844],
      ];
  const schemes = process.env.SHOOT_SCHEMES?.split(",") ?? ["light", "dark"];
  for (const scheme of schemes) {
    for (const [w, h] of sizes) {
      for (const p of paths) {
        const page = await browser.newPage({
          viewport: { width: w, height: h },
          colorScheme: scheme,
          reducedMotion: "reduce",
        });
        await page.route(...localOnly(base));
        await page.goto(`${base}${p}`, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        // Lay out every section now (the /work/ page skips off-screen ones until they near the screen), and
        // scroll through once so anything that waits to be seen has been.
        await page.evaluate(async () => {
          document.documentElement.classList.add("cv-off");
          for (
            let y = 0;
            y < document.documentElement.scrollHeight;
            y += innerHeight / 2
          ) {
            scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
          scrollTo(0, 0);
        });
        // Load lazy images before the shot.
        await page.evaluate(async () => {
          for (const im of document.querySelectorAll('img[loading="lazy"]'))
            im.loading = "eager";
          await Promise.race([
            Promise.all(
              [...document.images].map((im) =>
                im.complete
                  ? 0
                  : new Promise((r) => {
                      im.onload = im.onerror = r;
                    }),
              ),
            ),
            new Promise((r) => setTimeout(r, 4000)),
          ]);
        });
        const name = p.replace(/^\/|\/$/g, "").replace(/\//g, "_") || "home";
        await page.screenshot({
          path: `${out}/${name}-${w}-${scheme}.png`,
          fullPage: true,
        });
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
  server.close();
}
