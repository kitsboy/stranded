// suiteE.mjs — text sizes, 360px chrome squeeze, first-visit stacking, entry routes, back-button semantics
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/suiteE.log', OUT.join('\n')); };
const browser = await chromium.launch();
async function fresh(url, { dismiss = true, w = W, waitSheet = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  if (dismiss) await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load', timeout: 60000 }).catch(() => {});
  if (waitSheet) await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 60000 }).catch(() => {});
  return { ctx, page };
}

// E1 text sizes
try {
  log('\n===== E1 visible text sizes @' + W + ' (deep-linked sheet open) =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350', { waitSheet: true });
  await page.waitForTimeout(2500);
  const t = await page.evaluate(() => {
    const buckets = {}; const samples = []; const seen = new Set();
    const wk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (wk.nextNode()) {
      const n = wk.currentNode, s = (n.textContent || '').trim(); if (s.length < 3) continue;
      const p = n.parentElement; if (!p) continue; const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
      const r = p.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      const fs = Math.round(parseFloat(cs.fontSize) * 10) / 10;
      buckets[fs] = (buckets[fs] || 0) + 1;
      const k = fs + '|' + String(p.className).slice(0, 40);
      if (fs <= 12 && !seen.has(k)) { seen.add(k); samples.push({ fs, cls: String(p.className).slice(0, 40), text: s.slice(0, 34) }); }
    }
    return { buckets, samples: samples.slice(0, 18) };
  });
  log('font-size histogram (text nodes): ' + JSON.stringify(t.buckets));
  t.samples.forEach(s => log('   ' + s.fs + 'px «' + s.text + '» .' + s.cls));
  await ctx.close();
} catch (e) { log('E1 CRASH ' + e.message); }

// E2 360px chrome squeeze
try {
  log('\n===== E2 360px chrome squeeze =====');
  const { ctx, page } = await fresh(BASE + '/map/', { w: 360 });
  await page.waitForTimeout(12000);
  const d = await page.evaluate(() => {
    const info = el => { const r = el.getBoundingClientRect(); return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], scrollW: el.scrollWidth, clientW: el.clientWidth, scrollH: el.scrollHeight, clientH: el.clientHeight }; };
    const q = s => { const el = document.querySelector(s); return el ? info(el) : null; };
    const clipped = [...document.querySelectorAll('.map-top-stack *, .map-status-bar *, .map-footer-bar *, .map-toolbar-pill *, .map-layer-stack *')]
      .filter(e => (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) || (e.scrollHeight > e.clientHeight + 1 && e.clientHeight > 0))
      .slice(0, 10).map(e => ({ cls: String(e.className).slice(0, 40), text: (e.innerText || '').replace(/\s+/g, ' ').slice(0, 34), sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight }));
    return { layerStack: q('.map-layer-stack'), hud: q('.map-top-hud__inner'), toolbar: q('.map-toolbar-pill'), status: q('.map-status-bar__inner'), footer: q('.map-footer-bar'), clipped };
  });
  log(JSON.stringify(d, null, 1));
  await page.screenshot({ path: 'shots/360-E2-chrome.png' });
  await ctx.close();
} catch (e) { log('E2 CRASH ' + e.message); }

// E3 first-visit stacking (tour + strip + sheet)
try {
  log('\n===== E3 first-visit stacking @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350', { dismiss: false, waitSheet: true });
  await page.waitForTimeout(2000);
  const z = await page.evaluate(() => {
    const r = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)]; };
    const tour = r('[data-testid="onboarding-tour"]'), strip = r('[data-testid="map-first-run-strip"]'), sheet = r('[data-testid="mobile-site-sheet"]');
    const overlap = (a, b) => { if (!a || !b) return 0; const w = Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])); const h = Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])); return Math.round(w * h); };
    const whoAt = (x, y) => { const el = document.elementFromPoint(x, y); if (!el) return 'none'; for (const [n, sel] of [['sheet', '[data-testid="mobile-site-sheet"]'], ['tour', '[data-testid="onboarding-tour"]'], ['strip', '[data-testid="map-first-run-strip"]']]) { const t = document.querySelector(sel); if (t && t.contains(el)) return n; } return el.tagName + '.' + String(el.className).slice(0, 24); };
    const probe = (rect, label) => rect ? { label, topCentre: whoAt(Math.round(rect[0] + rect[2] / 2), Math.round(rect[1] + 8)), mid: whoAt(Math.round(rect[0] + rect[2] / 2), Math.round(rect[1] + rect[3] / 2)) } : null;
    return { tour, strip, sheet, overlapTourSheet: overlap(tour, sheet), overlapStripSheet: overlap(strip, sheet), probes: [probe(tour, 'tour'), probe(strip, 'strip'), probe(sheet, 'sheet')] };
  });
  log(JSON.stringify(z, null, 1));
  await page.screenshot({ path: `shots/${W}-E3-firstvisit.png` });
  await ctx.close();
} catch (e) { log('E3 CRASH ' + e.message); }

// E4 entry routes
try {
  log('\n===== E4 routes the map leads into @' + W + ' =====');
  for (const route of ['/sites/', '/open-data/', '/dashboard/', '/provinces/?name=British%20Columbia']) {
    const { ctx, page } = await fresh(BASE + route);
    await page.waitForTimeout(8000);
    const r = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const small = [...document.querySelectorAll('a, button, [role=button], input, select')].filter(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'; })
        .map(e => { const anc = e.closest('a,button,label,[role=button]') || e; const ar = anc.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 20), w: Math.round(ar.width), h: Math.round(ar.height) }; })
        .filter(x => (x.h < 44 || x.w < 44) && x.h < 44);
      let covered = 0, total = 0;
      for (let y = 70; y < innerHeight - 40; y += 24) for (let x = 8; x < innerWidth - 8; x += 40) { total++; const el = document.elementFromPoint(x, y); if (el && ['fixed', 'sticky'].includes(getComputedStyle(el).position) && parseInt(getComputedStyle(el).zIndex || '0', 10) > 20) covered++; }
      return { h1: h1 ? h1.innerText.slice(0, 44) : null, hScroll: document.documentElement.scrollWidth > innerWidth + 1, scrollW: document.documentElement.scrollWidth, smallTargetsUnder44: small.length, sample: small.slice(0, 6), fixedCoveragePct: Math.round(100 * covered / total) };
    });
    log(route + ' → ' + JSON.stringify(r));
    await ctx.close();
  }
} catch (e) { log('E4 CRASH ' + e.message); }

// E5 back-button semantics after opening a site
try {
  log('\n===== E5 back-button after opening a site @' + W + ' =====');
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
  const page = await ctx.newPage();
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(3000);
  await page.locator('a[href="/map"]').first().click({ timeout: 8000 }).catch(async () => { await page.goto(BASE + '/map/'); });
  await page.waitForSelector('.maplibregl-canvas', { timeout: 40000 }).catch(() => {});
  await page.waitForTimeout(14000);
  log('after clicking the nav “Map” link: ' + page.url());
  // select a site through the deep-link handler by tapping the pin we can place in the left strip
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
  const pos = await page.evaluate(async () => {
    const m = window.__auditMap; if (!m) return null;
    // zoom in until the Mission Landfill pin is unclustered at the left strip
    m.jumpTo({ center: [-122.33839, 49.22849], zoom: 10 });
    await new Promise(r => setTimeout(r, 1200));
    m.jumpTo({ center: [-122.33839, 49.22849], zoom: 12 });
    await new Promise(r => setTimeout(r, 1200));
    const c = m.project([-122.33839, 49.22849]); const cr = m.getCanvas().getBoundingClientRect();
    const dx = c.x - 60; const centre = m.unproject([m.getCanvas().clientWidth / 2 + dx, m.getCanvas().clientHeight / 2]);
    m.jumpTo({ center: [centre.lng, centre.lat] });
    await new Promise(r => setTimeout(r, 1200));
    const p = m.project([-122.33839, 49.22849]);
    return { page: [Math.round(cr.left + p.x), Math.round(cr.top + p.y)], feats: m.queryRenderedFeatures([p.x, p.y], { layers: ['stranded-clusters', 'stranded-unclustered'] }).length };
  });
  log('pin placed for tapping: ' + JSON.stringify(pos));
  if (pos) { await page.touchscreen.tap(pos.page[0], pos.page[1]); await page.waitForTimeout(2000); }
  const opened = await page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
  log('site panel open: ' + opened + '  url now: ' + page.url());
  await page.goBack({ timeout: 10000 }).catch(e => log('goBack failed: ' + e.message.slice(0, 60)));
  await page.waitForTimeout(2500);
  const after = await page.evaluate(() => ({ url: location.href, sheet: !!document.querySelector('[data-testid="mobile-site-sheet"]'), h1: (document.querySelector('h1') || {}).innerText || null, onMap: !!document.querySelector('.maplibregl-canvas') }));
  log('after the browser/hardware Back: ' + JSON.stringify(after));
  await ctx.close();
} catch (e) { log('E5 CRASH ' + e.message); }

fs.writeFileSync('out/suiteE.log', OUT.join('\n'));
await browser.close();
