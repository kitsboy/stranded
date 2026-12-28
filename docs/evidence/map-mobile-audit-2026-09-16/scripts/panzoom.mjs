// panzoom.mjs — does the phone map pan/zoom by touch, and from where? (clean context, no overlays)
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/panzoom.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
await page.goto(BASE + '/map/', { waitUntil: 'load', timeout: 60000 }).catch(() => {});
await page.waitForSelector('.maplibregl-canvas', { timeout: 40000 });
await page.waitForTimeout(12000);
await page.evaluate(() => {
  const el = document.querySelector('[data-testid="map-stage"]'); const k = Object.keys(el).find(k => k.startsWith('__reactFiber'));
  const root = (() => { let f = el[k]; while (f.return) f = f.return; return f; })();
  const isMap = v => v && typeof v === 'object' && typeof v.project === 'function' && typeof v.queryRenderedFeatures === 'function';
  let map = null; const seen = new Set();
  const walk = f => { if (!f || map || seen.has(f)) return; seen.add(f); let h = f.memoizedState, g = 0;
    while (h && g++ < 60) { const s = h.memoizedState; if (isMap(s)) { map = s; return; } if (s && typeof s === 'object' && isMap(s.current)) { map = s.current; return; } h = h.next; }
    if (f.memoizedProps) for (const k in f.memoizedProps) if (isMap(f.memoizedProps[k])) { map = f.memoizedProps[k]; return; }
    walk(f.child); walk(f.sibling); };
  walk(root); window.__auditMap = map;
});
const state = () => page.evaluate(() => { const m = window.__auditMap; const c = m.getCenter(); return { centre: [Math.round(c.lng * 1e4) / 1e4, Math.round(c.lat * 1e4) / 1e4], zoom: Math.round(m.getZoom() * 100) / 100 }; });
const cdp = await ctx.newCDPSession(page);
const drag = async (x1, y1, x2, y2, steps = 5) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x1, y: y1 }] });
  for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x1 + (x2 - x1) * i / steps, y: y1 + (y2 - y1) * i / steps }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1200);
};
const dbl = async (x, y) => { for (const t of [0, 1]) { await page.touchscreen.tap(x, y); await page.waitForTimeout(90); } await page.waitForTimeout(1400); };
const pinch = async (cx, cy, from, to, steps = 6) => {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx - from, y: cy }, { x: cx + from, y: cy }] });
  for (let i = 1; i <= steps; i++) { const d = from + (to - from) * i / steps; await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx - d, y: cy }, { x: cx + d, y: cy }] }); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1400);
};

log('start: ' + JSON.stringify(await state()));
const s0 = await state();
await drag(100, 500, 220, 500);
const s1 = await state();
log('single-finger drag 120px right, from x=100 (bare map) → ' + JSON.stringify(s1) + '  moved: ' + (s1.centre[0] !== s0.centre[0]));
await drag(300, 500, 200, 500);
const s2 = await state();
log('same drag, from x=300 (the layers panel band) → ' + JSON.stringify(s2) + '  moved: ' + (s2.centre[0] !== s1.centre[0]));
await dbl(100, 500);
const s3 = await state();
log('double-tap at (100,500) → ' + JSON.stringify(s3) + '  zoom changed: ' + (s3.zoom !== s2.zoom));
await pinch(100, 500, 30, 110);
const s4 = await state();
log('two-finger pinch out at (100,500) → ' + JSON.stringify(s4) + '  zoom changed: ' + (s4.zoom !== s3.zoom));
log('zoom control buttons: ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('.maplibregl-ctrl-group button')].map(b => { const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const top = document.elementFromPoint(cx, cy); return { cls: String(b.className).slice(0, 30), box: [Math.round(r.width), Math.round(r.height)], reachable: !!(top && (top === b || b.contains(top))), topEl: top ? top.tagName + '.' + String(top.className).slice(0, 26) : null }; }))));
fs.writeFileSync('out/panzoom.log', OUT.join('\n'));
await browser.close();
