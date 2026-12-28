// validate2.mjs — move the deep-linked pin into the tappable left strip, then tap it:
// proves the pin works where the layer panel does not swallow the tap, and measures its hit box.
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/validate2.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
await page.waitForTimeout(3500);
const getMap = () => page.evaluate(() => {
  const anchors = ['[data-testid="map-stage"]', '#main-content'];
  let el = null, key = null;
  for (const s of anchors) { const e = document.querySelector(s); if (!e) continue; const k = Object.keys(e).find(k => k.startsWith('__reactFiber')); if (k) { el = e; key = k; break; } }
  if (!key) return null;
  const root = (() => { let f = el[key]; while (f.return) f = f.return; return f; })();
  const isMap = v => v && typeof v === 'object' && typeof v.project === 'function' && typeof v.queryRenderedFeatures === 'function';
  let map = null; const seen = new Set();
  const walk = f => { if (!f || map || seen.has(f)) return; seen.add(f); let h = f.memoizedState, g = 0;
    while (h && g++ < 60) { const s = h.memoizedState; if (isMap(s)) { map = s; return; } if (s && typeof s === 'object' && isMap(s.current)) { map = s.current; return; } h = h.next; }
    if (f.memoizedProps) for (const k in f.memoizedProps) if (isMap(f.memoizedProps[k])) { map = f.memoizedProps[k]; return; }
    walk(f.child); walk(f.sibling); };
  walk(root);
  if (map) window.__auditMap = map;
  return !!map;
});
log('map instance: ' + await getMap());
// close the sheet
const cb = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
await page.touchscreen.tap(cb[0], cb[1]);
await page.waitForTimeout(2800);
// pan the map so the pin moves into the left strip (x ≈ 100)
const moved = await page.evaluate(async () => {
  const m = window.__auditMap;
  const before = m.project([-122.33839, 49.22849]);
  const dx = before.x - 100;                    // camera must move right by dx so the pin lands at x = 100
  const centre = m.unproject([m.getCanvas().clientWidth / 2 + dx, m.getCanvas().clientHeight / 2]);
  m.jumpTo({ center: [centre.lng, centre.lat] });
  await new Promise(r => setTimeout(r, 900));
  const after = m.project([-122.33839, 49.22849]);
  return { before: [Math.round(before.x), Math.round(before.y)], after: [Math.round(after.x), Math.round(after.y)] };
});
log('pin moved by panning: ' + JSON.stringify(moved));
const [px, py] = moved.after;
const owner = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.closest('.map-layer-stack') ? 'layer-panel' : (el.tagName === 'CANVAS' || el.closest('.maplibregl-map')) ? 'map-canvas' : el.tagName) : 'none'; }, [px, py]);
log('element under the pin now: ' + owner);
const sheetOpen = () => page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
const toastNow = () => page.evaluate(() => { const t = document.querySelector('li[data-sonner-toast], [data-sonner-toast]'); return t ? t.innerText.replace(/\s+/g, ' ').slice(0, 40) : null; });
const closeIt = async () => { const b = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); if (!b) return null; const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }); if (b) { await page.touchscreen.tap(b[0], b[1]); await page.waitForTimeout(2400); } };
await page.touchscreen.tap(px, py);
await page.waitForTimeout(1200);
log('tap on the pin centre → sheet opened: ' + await sheetOpen() + (await sheetOpen() ? '  «' + (await page.evaluate(() => document.querySelector('[data-testid="mobile-site-sheet"]').innerText.replace(/\s+/g, ' ').slice(0, 60))) + '»' : ''));
await closeIt();
// hit box around the pin centre, empirically
const rows = [];
for (const d of [3, 6, 9, 12, 15, 18, 22, 26, 32]) {
  const probe = async (dx, dy) => { await page.touchscreen.tap(px + dx, py + dy); await page.waitForTimeout(420); const open = await sheetOpen(); const t = await toastNow(); if (open) await closeIt(); return { open, t }; };
  const xp = await probe(d, 0), xm = await probe(-d, 0), yp = await probe(0, d), ym = await probe(0, -d);
  rows.push({ d, xp: xp.open, xm: xm.open, yp: yp.open, ym: ym.open, missToast: (!xp.open || !xm.open || !yp.open || !ym.open) && (xp.t || xm.t || yp.t || ym.t) ? (xp.t || xm.t || yp.t || ym.t) : null });
}
log('offset probes from the pin centre ' + JSON.stringify([px, py]) + ':');
rows.forEach(r => log('   ±' + String(r.d).padStart(2) + 'px  x+:' + (r.xp ? 'HIT' : 'miss') + ' x-:' + (r.xm ? 'HIT' : 'miss') + ' y+:' + (r.yp ? 'HIT' : 'miss') + ' y-:' + (r.ym ? 'HIT' : 'miss') + (r.missToast ? '  (miss toast: "' + r.missToast + '")' : '')));
const maxX = Math.max(0, ...rows.flatMap(r => [r.xp ? r.d : 0, r.xm ? r.d : 0]));
const maxY = Math.max(0, ...rows.flatMap(r => [r.yp ? r.d : 0, r.ym ? r.d : 0]));
log('=> measured pin hit box ≈ ' + (2 * maxX) + ' × ' + (2 * maxY) + 'px  (44px guideline)');
await page.screenshot({ path: `shots/${W}-validate2.png` });
fs.writeFileSync('out/validate2.log', OUT.join('\n'));
await browser.close();
