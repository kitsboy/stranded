// pinhit.mjs — deterministic pin hit-box measurement via the map instance found in React internals
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/pinhit.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
const sheetOpen = () => page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
const toastNow = () => page.evaluate(() => { const t = document.querySelector('li[data-sonner-toast], [data-sonner-toast]'); return t ? t.innerText.replace(/\s+/g, ' ').slice(0, 40) : null; });

await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
await page.waitForTimeout(4000);

// --- find the maplibre Map instance by walking React fibers for a hook holding { current: map }
const found = await page.evaluate(() => {
  const anchors = ['[data-testid="map-stage"]', '#main-content', '.map-command-center'];
  let anyEl = null, key = null;
  for (const sel of anchors) { const el = document.querySelector(sel); if (!el) continue; const k = Object.keys(el).find(k => k.startsWith('__reactFiber') || k.startsWith('__reactInternalInstance')); if (k) { anyEl = el; key = k; break; } }
  if (!key) return { ok: false, why: 'no fiber key on any React anchor' };
  let fiber = anyEl[key];
  const root = (() => { let f = fiber; while (f.return) f = f.return; return f; })();
  const isMap = v => v && typeof v === 'object' && typeof v.project === 'function' && typeof v.getZoom === 'function' && typeof v.queryRenderedFeatures === 'function';
  let map = null, scanned = 0;
  const seen = new Set();
  const walk = f => {
    if (!f || map || seen.has(f)) return; seen.add(f); scanned++;
    const hooks = [];
    let h = f.memoizedState;
    let guard = 0;
    while (h && guard++ < 60) { hooks.push(h.memoizedState); h = h.next; }
    for (const s of hooks) {
      if (isMap(s)) { map = s; return; }
      if (s && typeof s === 'object' && isMap(s.current)) { map = s.current; return; }
    }
    if (f.memoizedProps) for (const k in f.memoizedProps) if (isMap(f.memoizedProps[k])) { map = f.memoizedProps[k]; return; }
    walk(f.child); walk(f.sibling);
  };
  walk(root);
  if (!map) return { ok: false, why: 'map not found', scanned };
  window.__auditMap = map;   // stash for the rest of the run (audit only)
  return { ok: true, scanned, zoom: Math.round(map.getZoom() * 100) / 100, center: map.getCenter().toArray().map(v => Math.round(v * 1e4) / 1e4), canvas: [map.getCanvas().clientWidth, map.getCanvas().clientHeight] };
});
log('map instance discovery: ' + JSON.stringify(found));

// --- close the sheet with a REAL touch tap on ✕
const closeBox = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; });
await page.touchscreen.tap(closeBox.x, closeBox.y);
await page.waitForTimeout(3000);
log('closed with a touch tap on ✕ at ' + JSON.stringify(closeBox) + ' → sheet present=' + await sheetOpen() + '  url=' + page.url());

if (found.ok) {
  // --- project the deep-linked site to screen pixels, then measure the tap box around it
  const pin = await page.evaluate(() => {
    const m = window.__auditMap;
    const feats = m.queryRenderedFeatures({ layers: ['unclustered-sites', 'clusters'] }).map(f => ({ id: f.properties.siteId || f.properties.id || f.properties.name, cluster: !!f.properties.point_count, x: f.geometry.coordinates ? f.geometry.coordinates[0] : null, y: f.geometry.coordinates ? f.geometry.coordinates[1] : null, geomType: f.geometry.type, radiusHint: f.layer && f.layer.paint ? f.layer.paint['circle-radius'] : null }));
    return { count: feats.length, sample: feats.slice(0, 5) };
  }).catch(e => ({ err: e.message.slice(0, 120) }));
  log('rendered features at current view: ' + JSON.stringify(pin));
  // find G12350 among the sites (fetch the app's own geojson) and project it
  const proj = await page.evaluate(async () => {
    const r = await fetch('/data/stranded-sites.geojson');
    const j = await r.json();
    const f = j.features.find(x => (x.properties.ghgrp_id || x.properties.site_id || x.properties.id) === 'G12350');
    if (!f) return { err: 'G12350 not in geojson', keys: Object.keys(j.features[0].properties).slice(0, 12) };
    const coords = f.geometry.coordinates;
    const m = window.__auditMap;
    const p = m.project(coords);
    // hit map straight from the same call the app's click handler makes
    const hitGrid = [];
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, hits = 0;
    for (let dy = -22; dy <= 22; dy++) for (let dx = -22; dx <= 22; dx++) {
      const q = m.queryRenderedFeatures([p.x + dx, p.y + dy], { layers: ['stranded-clusters', 'stranded-unclustered'] });
      if (q.length) { hits++; minX = Math.min(minX, dx); maxX = Math.max(maxX, dx); minY = Math.min(minY, dy); maxY = Math.max(maxY, dy); }
    }
    return { id: f.properties.ghgrp_id, name: f.properties.name, coords, screen: [Math.round(p.x), Math.round(p.y)], zoom: Math.round(m.getZoom() * 100) / 100,
      layerRadiusPx: m.getPaintProperty('stranded-unclustered', 'circle-radius'), stroke: m.getPaintProperty('stranded-unclustered', 'circle-stroke-width'),
      hitGrid: { widthPx: maxX - minX + 1, heightPx: maxY - minY + 1, taps: hits, xRange: [minX, maxX], yRange: [minY, maxY] } };
  }).catch(e => ({ err: e.message.slice(0, 160) }));
  log('projection + hit map of the deep-linked site: ' + JSON.stringify(proj));
  if (proj.screen) {
    const [px, py] = proj.screen;
    const probe = async (dx, dy) => {
      await page.touchscreen.tap(px + dx, py + dy);
      await page.waitForTimeout(430);
      const open = await sheetOpen();
      const t = await toastNow();
      if (open) { const b = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; }); await page.touchscreen.tap(b[0], b[1]); await page.waitForTimeout(2200); }
      return { open, t };
    };
    const rows = [];
    for (const d of [0, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 22, 26, 32, 40]) {
      const xp = await probe(d, 0), xm = d ? await probe(-d, 0) : { open: xp.open }, yp = await probe(0, d), ym = d ? await probe(0, -d) : { open: yp.open };
      rows.push({ d, xp: xp.open, xm: xm.open, yp: yp.open, ym: ym.open, toast: xp.t || xm.t || yp.t || ym.t || null });
    }
    log('pin at ' + px + ',' + py + ' — tap offsets:');
    rows.forEach(r => log('   ±' + String(r.d).padStart(2) + 'px  x+:' + (r.xp ? 'HIT' : 'miss') + ' x-:' + (r.xm ? 'HIT' : 'miss') + ' y+:' + (r.yp ? 'HIT' : 'miss') + ' y-:' + (r.ym ? 'HIT' : 'miss') + (r.toast ? '  toast="' + r.toast + '"' : '')));
    const maxX = Math.max(0, ...rows.flatMap(r => [r.xp ? r.d : 0, r.xm ? r.d : 0]));
    const maxY = Math.max(0, ...rows.flatMap(r => [r.yp ? r.d : 0, r.ym ? r.d : 0]));
    log('=> measured pin hit box ≈ ' + (2 * maxX) + ' × ' + (2 * maxY) + ' px   (axis-aligned probe through the pin centre)');
    const missTaps = rows.flatMap(r => [r.xp, r.xm, r.yp, r.ym]).filter(v => v === false).length;
    const missToasts = rows.filter(r => r.toast && (!r.xp || !r.xm || !r.yp || !r.ym)).length;
    log('misses that wrote to the clipboard: ' + missToasts + ' of ' + missTaps + ' miss taps');
    await page.screenshot({ path: `shots/${W}-pinhit.png` });
  }
}
fs.writeFileSync('out/pinhit.log', OUT.join('\n'));
await browser.close();
