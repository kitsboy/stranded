// assemble-evidence.mjs — build the vault evidence bundle for the mobile audit
import fs from 'fs';
const WS = '/root/.hermes/kanban/boards/master-brain/workspaces/t_050344bd';
const DEST = '/root/MASTER-BRAIN/03-Projects/stranded/docs/evidence/map-mobile-audit-2026-09-16';
fs.mkdirSync(DEST, { recursive: true });

const shots = [
  ['390-validate.png', 'the layers panel over the map: the tap that lands on the panel instead of the pin (elementFromPoint owner grid)'],
  ['390-pinprobe.png', 'the control pair — the deep-linked pin under the panel (no site opens), then the same pin clear of it (card opens)'],
  ['390-layerstack.png', 'layer-stack geometry at 390: 192 × 950 px, top 195 px off-screen'],
  ['390-overlaymap.png', 'chrome inventory + which element owns each screen row at 390'],
  ['360-E2-chrome.png', 'chrome squeeze at 360 (toolbar 2 px off the left edge)'],
  ['390-03-sheet-peek.png', 'bottom sheet, peek (390 × 226)'],
  ['390-C5-filters.png', 'filters drawer'],
  ['390-E3-firstvisit.png', 'first visit: getting-started strip + quick tour + site card'],
  ['390-perf-15s.png', 'phone profile (4× CPU, Slow 4G) at 15 s — map up, site card still not'],
];
let idx = '';
const planned = new Set(shots.map(s => s[0]).concat(['SCREENSHOT-INDEX.md', 'RAW-MEASUREMENTS.md', 'scripts']));
for (const f of fs.readdirSync(DEST)) if (!planned.has(f)) fs.rmSync(`${DEST}/${f}`, { recursive: true, force: true });
// ship the harness so anyone can re-run the audit
const SRC = `${WS}/scripts`;
fs.rmSync(`${DEST}/scripts`, { recursive: true, force: true });
fs.mkdirSync(`${DEST}/scripts`, { recursive: true });
for (const f of fs.readdirSync(SRC)) if (f.endsWith('.mjs')) fs.copyFileSync(`${SRC}/${f}`, `${DEST}/scripts/${f}`);
for (const [f, what] of shots) {
  const src = `${WS}/shots/${f}`;
  if (fs.existsSync(src)) { fs.copyFileSync(src, `${DEST}/${f}`); idx += `| \`${f}\` | ${what} |\n`; }
  else { console.error('MISSING screenshot: ' + f); }
}
fs.writeFileSync(`${DEST}/SCREENSHOT-INDEX.md`, `# Screenshots — Stranded /map mobile audit (2026-09-16)\n\nAll captured on the live production site at 390×844 (iPhone UA, touch emulated, DSF 2) unless the name says otherwise.\n\n| File | What it shows |\n|---|---|\n${idx}`);

const logs = [
  ['measure.json', 'static geometry at 360/390/430 (overflow, chrome rects, map-stage coverage, sub-44 targets, small text)'],
  ['overlaymap.log', 'per-viewport overlay inventory + who owns each screen row + bare-map share'],
  ['layerstack.log', 'layer-stack geometry and per-control reachability at 390'],
  ['suiteA.log', 'clean-map chrome audit (S2) and the first pin hit-test attempt (S3, harness bug documented)'],
  ['suiteB.log', 'deep-link timing x3, sheet behaviour, nav drawer, filters drawer attempt'],
  ['suiteC.log', 'deep-link close/stickiness, pin discovery scan (99 taps: 31 clipboard copies), section tabs, filters drawer'],
  ['validate.log', 'decisive tap test with positive control: panel swallows taps, left strip reaches the map'],
  ['validate2.log', 'pin re-placement attempt (documented harness correction: project() is canvas-space)'],
  ['pinprobe.log', 'THE control pair: pin under the panel = 0 map clicks; same pin clear of the panel = card opens'],
  ['panzoom.log', 'touch pan / double-tap zoom / pinch, and the occlusion of the maplibre zoom buttons'],
  ['whatsontop.log', 'elementFromPoint chains at the map centre'],
  ['perf-run.log', 'FCP/LCP/CLS/long tasks under 4x CPU + Slow 4G, plus the fast-network control'],
  ['swcheck.log', 'service worker cold vs warm, cached vs live dataset'],
  ['suiteE-run.log', 'text-size histogram, 360 chrome, first-visit stacking, entry routes, back-button semantics'],
];
let raw = `# Raw measurements — Stranded /map mobile audit (2026-09-16)\n\nMethod summary is in \`../STRANDED-MAP-MOBILE-AUDIT-2026-09-16.md\` §2.\nEvery block below is verbatim tool output from the live site; nothing here was edited.\n\n`;
for (const [f, what] of logs) {
  const src = `${WS}/out/${f}`;
  if (!fs.existsSync(src)) { console.error('MISSING log: ' + f); continue; }
  raw += `\n\n---\n\n## \`${f}\` — ${what}\n\n\`\`\`\n` + fs.readFileSync(src, 'utf8') + '\n```\n';
}
fs.writeFileSync(`${DEST}/RAW-MEASUREMENTS.md`, raw);
console.log('evidence written to', DEST, fs.readdirSync(DEST).length, 'files');
console.log(fs.readdirSync(DEST).join('\n'));
