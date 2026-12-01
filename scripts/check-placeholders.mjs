// Fails the build if "[PLACEHOLDER" appears anywhere in the built site. Placeholders mark facts Ave
// still has to fill in; they may sit in the source for review, but nothing with one can go live.
// Part of `npm run verify` (after the build). Reads every file under dist/, text and binary alike.
import { readFileSync, globSync } from 'node:fs';

const DIST = process.argv[2] ?? 'dist';
const NEEDLE = Buffer.from('[PLACEHOLDER');
const files = globSync(`${DIST}/**/*`, { withFileTypes: true }).filter((d) => d.isFile()).map((d) => `${d.parentPath ?? d.path}/${d.name}`);
const hits = [];
for (const f of files) {
  const buf = readFileSync(f);
  let at = buf.indexOf(NEEDLE);
  while (at !== -1) {
    const end = buf.indexOf(']', at);
    hits.push(`${f}: ${buf.subarray(at, end === -1 ? at + 80 : Math.min(end + 1, at + 160)).toString('utf8')}`);
    at = buf.indexOf(NEEDLE, at + 1);
  }
}
if (hits.length) {
  for (const h of hits) console.log(`  ${h}`);
  console.log(`\ncheck-placeholders: ${hits.length} placeholder(s) in ${DIST}/. Fill them in the source before this can go live.`);
  process.exit(1);
}
console.log(`check-placeholders clean (${files.length} files).`);
