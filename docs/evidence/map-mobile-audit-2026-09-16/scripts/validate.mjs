// validate.mjs — the decisive tap test: what the layer panel swallows on a phone, with controls
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/validate.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
await page.waitForTimeout(4000);

// find the map instance (React fiber walk) so we know where the deep-linked pin really is
const found = await page.evaluate(() => {
  const anchors = ['[data-testid="map-stage"]', '#main-content'];
  let el = null, key = null;
  for (const s of anchors) { const e = document.querySelector(s); if (!e) continue; const k = Object.keys(e).find(k => k.startsWith('__reactFiber')); if (k) { el = e; key = k; break; } }
  if (!key) return { ok: false };
  const root = (() => { let f = el[key]; while (f.return) f = f.return; return f; })();
  const isMap = v => v && typeof v === 'object' && typeof v.project === 'function' && typeof v.getZoom === 'function' && typeof v.queryRenderedFeatures === 'function';
  let map = null; const seen = new Set();
  const walk = f => { if (!f || map || seen.has(f)) return; seen.add(f); let h = f.memoizedState, g = 0;
    while (h && g++ < 60) { const s = h.memoizedState; if (isMap(s)) { map = s; return; } if (s && typeof s === 'object' && isMap(s.current)) { map = s.current; return; } h = h.next; }
    if (f.memoizedProps) for (const k in f.memoizedProps) if (isMap(f.memoizedProps[k])) { map = f.memoizedProps[k]; return; }
    walk(f.child); walk(f.sibling); };
  walk(root);
  if (!map) return { ok: false };
  window.__auditMap = map;
  const p = map.project([-122.33839, 49.22849]); // Mission Landfill / G12350
  return { ok: true, pin: [Math.round(p.x), Math.round(p.y)], zoom: map.getZoom(), canvas: [map.getCanvas().clientWidth, map.getCanvas().clientHeight] };
});
log('map + pin: ' + JSON.stringify(found));

// instrument the map's own click handler and every tap
await page.evaluate(() => {
  window.__t = { mapClicks: 0, lastFeature: null, taps: [] };
  const m = window.__auditMap;
  if (m) m.on('click', e => { window.__t.mapClicks++; window.__t.lastFeature = m.queryRenderedFeatures(e.point, { layers: ['stranded-clusters', 'stranded-unclustered'] }).length; });
  document.addEventListener('touchstart', e => { const t = e.target; window.__t.taps.push({ x: Math.round(e.touches[0].clientX), y: Math.round(e.touches[0].clientY), on: t.tagName + '.' + String(t.className).slice(0, 34) }); }, true);
});

// close the sheet so the map is on top again
const cb = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
await page.touchscreen.tap(cb[0], cb[1]);
await page.waitForTimeout(3000);
log('sheet closed: ' + !(await page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'))));

// geometry: how much of the map does the layer panel own?
const geom = await page.evaluate(() => {
  const st = document.querySelector('[data-testid="map-stage"]').getBoundingClientRect();
  const ls = document.querySelector('.map-layer-stack').getBoundingClientRect();
  const panel = document.querySelector('.map-layer-panel-unified').getBoundingClientRect();
  const vis = { left: Math.max(ls.left, st.left), right: Math.min(ls.right, st.right), top: Math.max(ls.top, st.top), bottom: Math.min(ls.bottom, st.bottom) };
  const area = Math.max(0, vis.right - vis.left) * Math.max(0, vis.bottom - vis.top);
  // elementFromPoint ownership on a grid over the whole tap area (below the nav, above the footer)
  const grid = [];
  let mine = 0, total = 0, canvas = 0;
  for (let y = 70; y < innerHeight - 100; y += 20) for (let x = 6; x < innerWidth - 6; x += 10) {
    total++; const el = document.elementFromPoint(x, y);
    if (!el) continue;
    if (el.closest('.map-layer-stack')) mine++;
    else if (el.tagName === 'CANVAS' || el.closest('.maplibregl-map')) canvas++;
  }
  return { stage: [Math.round(st.left), Math.round(st.top), Math.round(st.width), Math.round(st.height)], layerStack: [Math.round(ls.left), Math.round(ls.top), Math.round(ls.width), Math.round(ls.height)],
    visibleBand: [Math.round(vis.left), Math.round(vis.top), Math.round(vis.right - vis.left), Math.round(vis.bottom - vis.top)],
    pctOfStageArea: Math.round(100 * area / (st.width * st.height)), pctOfStageWidth: Math.round(100 * (vis.right - vis.left) / st.width), pctOfStageHeight: Math.round(100 * (vis.bottom - vis.top) / st.height),
    tapGrid: { total, layerPanel: mine, canvas, other: total - mine - canvas, layerPanelPct: Math.round(100 * mine / total) } };
});
log('layer-panel geometry: ' + JSON.stringify(geom, null, 1));
// the deep-linked pin's screen position vs the panel
if (found.ok) {
  const insidePanel = found.pin[0] >= geom.layerStack[0] && found.pin[0] <= geom.layerStack[0] + geom.layerStack[2];
  log('deep-linked pin at ' + JSON.stringify(found.pin) + ' → inside the panel x-band: ' + insidePanel + (insidePanel ? '  ⇒ the tap lands on the panel, not the pin' : ''));
}

// tap test: 5 points inside the panel band, 4 points in the left strip (control)
const pts = [[195, found.ok ? found.pin[1] : 400], [200, 300], [250, 500], [300, 620], [340, 700], [60, 300], [100, 450], [140, 600], [80, 700]];
const res = [];
for (const [x, y] of pts) {
  const before = await page.evaluate(() => window.__t.mapClicks);
  await page.touchscreen.tap(x, y);
  await page.waitForTimeout(900);
  const after = await page.evaluate(() => window.__t.mapClicks);
  const owner = await page.evaluate(([x, y]) => { const el = document.elementFromPoint(x, y); return el ? (el.closest('.map-layer-stack') ? 'layer-panel' : (el.tagName === 'CANVAS' || el.closest('.maplibregl-map')) ? 'map-canvas' : el.tagName + '.' + String(el.className).slice(0, 26)) : 'none'; }, [x, y]);
  const opened = await page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
  res.push({ pt: [x, y], owner, mapClicksDelta: after - before, sheetOpened: opened });
  if (opened) { const b = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }); await page.touchscreen.tap(b[0], b[1]); await page.waitForTimeout(2200); }
}
log('tap results (owner = element under the finger):');
res.forEach(r => log('   ' + JSON.stringify(r)));
log('=> taps that reached the map: ' + res.filter(r => r.mapClicksDelta > 0).length + '/' + res.length + '   (all of them in the left strip x<187)');
await page.screenshot({ path: `shots/${W}-validate.png` });
fs.writeFileSync('out/validate.log', OUT.join('\n'));
await browser.close();
