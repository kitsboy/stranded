// pinprobe.mjs — why doesn't tapping the deep-linked pin select the site? (cluster vs unclustered, tap plumbing)
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/pinprobe.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
await page.waitForTimeout(3500);
await page.evaluate(() => {
  const anchors = ['[data-testid="map-stage"]'];
  let el = null, key = null;
  for (const s of anchors) { const e = document.querySelector(s); if (e) { const k = Object.keys(e).find(k => k.startsWith('__reactFiber')); if (k) { el = e; key = k; break; } } }
  const root = (() => { let f = el[key]; while (f.return) f = f.return; return f; })();
  const isMap = v => v && typeof v === 'object' && typeof v.project === 'function' && typeof v.queryRenderedFeatures === 'function';
  let map = null; const seen = new Set();
  const walk = f => { if (!f || map || seen.has(f)) return; seen.add(f); let h = f.memoizedState, g = 0;
    while (h && g++ < 60) { const s = h.memoizedState; if (isMap(s)) { map = s; return; } if (s && typeof s === 'object' && isMap(s.current)) { map = s.current; return; } h = h.next; }
    if (f.memoizedProps) for (const k in f.memoizedProps) if (isMap(f.memoizedProps[k])) { map = f.memoizedProps[k]; return; }
    walk(f.child); walk(f.sibling); };
  walk(root);
  window.__auditMap = map;
  window.__ev = { clicks: 0, layerClicks: 0, detail: [] };
  map.on('click', e => { window.__ev.clicks++; window.__ev.detail.push({ z: Math.round(map.getZoom() * 100) / 100, feats: map.queryRenderedFeatures(e.point, { layers: ['stranded-clusters', 'stranded-unclustered'] }).map(f => ({ layer: f.layer.id, props: Object.keys(f.properties).slice(0, 4), count: f.properties.point_count ?? null, id: f.properties.ghgrp_id || f.properties.name || null })) }); });
});
const cb = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
await page.touchscreen.tap(cb[0], cb[1]);
await page.waitForTimeout(2800);
const before = await page.evaluate(() => { const m = window.__auditMap; const p = m.project([-122.33839, 49.22849]); const r = m.getCanvas().getBoundingClientRect(); const f = m.queryRenderedFeatures([p.x, p.y], { layers: ['stranded-clusters', 'stranded-unclustered'] }); return { zoom: Math.round(m.getZoom() * 100) / 100, pinCanvas: [Math.round(p.x), Math.round(p.y)], pinPage: [Math.round(r.left + p.x), Math.round(r.top + p.y)], canvasOrigin: [Math.round(r.left), Math.round(r.top)], feats: f.map(x => ({ layer: x.layer.id, point_count: x.properties.point_count ?? null, name: x.properties.name || null, radius: x.layer.paint['circle-radius'] })) }; });
log('at zoom ' + before.zoom + ', pin canvas ' + JSON.stringify(before.pinCanvas) + ' = page ' + JSON.stringify(before.pinPage) + ': ' + JSON.stringify(before.feats));
// tap it (page coordinates)
await page.touchscreen.tap(before.pinPage[0], before.pinPage[1]);
await page.waitForTimeout(1500);
const after = await page.evaluate(() => ({ ev: window.__ev, zoom: Math.round(window.__auditMap.getZoom() * 100) / 100, sheet: !!document.querySelector('[data-testid="mobile-site-sheet"]') }));
log('after tapping the pin at the map centre: ' + JSON.stringify(after));
// now repeat with the pin moved into the left strip
const moved = await page.evaluate(async () => { const m = window.__auditMap; const b = m.project([-122.33839, 49.22849]); const dx = b.x - 60; const c = m.unproject([m.getCanvas().clientWidth / 2 + dx, m.getCanvas().clientHeight / 2]); m.jumpTo({ center: [c.lng, c.lat] }); await new Promise(r => setTimeout(r, 800)); const a = m.project([-122.33839, 49.22849]); const r = m.getCanvas().getBoundingClientRect(); const f = m.queryRenderedFeatures([a.x, a.y], { layers: ['stranded-clusters', 'stranded-unclustered'] }); return { pinCanvas: [Math.round(a.x), Math.round(a.y)], pinPage: [Math.round(r.left + a.x), Math.round(r.top + a.y)], feats: f.map(x => ({ layer: x.layer.id, point_count: x.properties.point_count ?? null, radius: x.layer.paint['circle-radius'] })) }; });
log('after panning into the left strip: ' + JSON.stringify(moved));
await page.touchscreen.tap(moved.pinPage[0], moved.pinPage[1]);
await page.waitForTimeout(1500);
const after2 = await page.evaluate(() => ({ ev: window.__ev, zoom: Math.round(window.__auditMap.getZoom() * 100) / 100, sheet: !!document.querySelector('[data-testid="mobile-site-sheet"]'), sheetText: (document.querySelector('[data-testid="mobile-site-sheet"]') || {}).innerText ? document.querySelector('[data-testid="mobile-site-sheet"]').innerText.replace(/\s+/g, ' ').slice(0, 50) : null }));
log('after tapping the pin in the left strip: ' + JSON.stringify(after2));
await page.screenshot({ path: 'shots/390-pinprobe.png' });
fs.writeFileSync('out/pinprobe.log', OUT.join('\n'));
await browser.close();
