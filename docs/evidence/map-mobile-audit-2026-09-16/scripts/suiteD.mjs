// suiteD.mjs — deterministic pin hit box, first-visit stacking, text sizes, narrow-width chrome, entry routes
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); };
const browser = await chromium.launch();
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

async function fresh(url, { dismiss = true, w = W } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  if (dismiss) await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('ERR ' + m.text().slice(0, 110)); });
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 110)));
  await page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  return { ctx, page, errs };
}
const sheetOpen = p => p.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
const toastNow = p => p.evaluate(() => { const t = document.querySelector('li[data-sonner-toast], [data-sonner-toast]'); return t ? t.innerText.replace(/\s+/g, ' ').slice(0, 50) : null; });
const closeSheet = async p => { await p.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); if (b) b.click(); }); await p.waitForTimeout(1100); };

// ============ D1: pin hit box around a deep-linked site ============
try {
  log('\n===== D1 pin hit box @' + W + ' =====');
  const { ctx, page, errs } = await fresh(BASE + '/map/?site=G12350');
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
  await page.waitForTimeout(3000);
  await closeSheet(page);
  log('sheet closed: ' + !(await sheetOpen(page)) + '  url=' + page.url());
  const stage = await page.evaluate(() => { const s = document.querySelector('[data-testid="map-stage"]'); const r = s.getBoundingClientRect(); return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2) }; });
  // 1) coarse search for the pin around the centre
  let hit = null, misses = 0, copies = 0;
  outer:
  for (let dy = -80; dy <= 80; dy += 8) for (let dx = -80; dx <= 80; dx += 8) {
    await page.touchscreen.tap(stage.cx + dx, stage.cy + dy);
    await page.waitForTimeout(380);
    if (await sheetOpen(page)) { hit = { dx, dy }; break outer; }
    misses++;
    if (await toastNow(page)) copies++;
  }
  log('search around stage centre ' + JSON.stringify(stage) + ': hit=' + JSON.stringify(hit) + ' after ' + (misses + (hit ? 1 : 0)) + ' taps; coordinate-copy toasts on misses=' + copies);
  if (hit) {
    const px = stage.cx + hit.dx, py = stage.cy + hit.dy;
    await page.screenshot({ path: `shots/${W}-D1-pin-open.png` });
    await closeSheet(page);
    const probe = async (dx, dy) => {
      await page.touchscreen.tap(px + dx, py + dy);
      await page.waitForTimeout(420);
      const open = await sheetOpen(page);
      const t = await toastNow(page);
      if (open) await closeSheet(page);
      return { open, t };
    };
    const rows = [];
    for (const d of [0, 2, 4, 6, 8, 10, 12, 15, 18, 22, 26, 32]) {
      const h = await probe(d, 0); const hm = d ? await probe(-d, 0) : { open: h.open };
      const v = await probe(0, d); const vm = d ? await probe(0, -d) : { open: v.open };
      rows.push({ d, h: h.open, hm: hm.open, v: v.open, vm: vm.open });
    }
    log('offset from the pin centre → HIT?');
    rows.forEach(r => log('   ±' + String(r.d).padStart(2) + '  x+: ' + (r.h ? 'HIT' : 'miss') + '  x-: ' + (r.hm ? 'HIT' : 'miss') + '  y+: ' + (r.v ? 'HIT' : 'miss') + '  y-: ' + (r.vm ? 'HIT' : 'miss')));
    const maxX = Math.max(0, ...rows.flatMap(r => [r.h ? r.d : 0, r.hm ? r.d : 0]));
    const maxY = Math.max(0, ...rows.flatMap(r => [r.v ? r.d : 0, r.vm ? r.d : 0]));
    log('=> pin hit box ≈ ' + (2 * maxX) + 'px wide × ' + (2 * maxY) + 'px tall (44px guideline = 44×44)');
    // zoom to the pin (double tap on it), then close + re-measure
    await page.touchscreen.tap(px, py); await page.waitForTimeout(1200);
    if (await sheetOpen(page)) await closeSheet(page);
  }
  log('errors: ' + JSON.stringify(errs.filter(e => !/Geolocation/.test(e)).slice(0, 4)));
  await ctx.close();
} catch (e) { log('D1 CRASH ' + e.message); }

// ============ D2: first-visit stacking (tour + first-run strip present) ============
try {
  log('\n===== D2 first-visit stacking @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350', { dismiss: false });
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
  await page.waitForTimeout(1500);
  const z = await page.evaluate(() => {
    const t = document.querySelector('[data-testid="onboarding-tour"]');
    const s = document.querySelector('[data-testid="mobile-site-sheet"]');
    const tr = t ? t.getBoundingClientRect() : null;
    const sr = s ? s.getBoundingClientRect() : null;
    const overlap = tr && sr ? Math.max(0, Math.min(tr.bottom, sr.bottom) - Math.max(tr.top, sr.top)) : 0;
    const atY = sr ? Math.round(sr.top + 30) : null;
    const top = atY ? document.elementFromPoint(Math.round(innerWidth / 2), atY) : null;
    return { tour: tr ? [Math.round(tr.top), Math.round(tr.bottom)] : null, sheet: sr ? [Math.round(sr.top), Math.round(sr.bottom)] : null, overlapPx: Math.round(overlap), whoPaints: top ? (top.closest('[data-testid="mobile-site-sheet"]') ? 'sheet (z-82)' : top.closest('[data-testid="onboarding-tour"]') ? 'tour (z-75)' : top.tagName) : null };
  });
  log('tour vs sheet: ' + JSON.stringify(z));
  await page.screenshot({ path: `shots/${W}-D2-first-visit.png` });
  // what a first-time visitor can tap: the sheet's ✕ under the tour?
  const closeBox = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; const top = document.elementFromPoint(cx, cy); return { box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], reachable: !!(top && (top === b || b.contains(top))), topEl: top ? top.tagName + '.' + String(top.className).slice(0, 30) : null }; });
  log('sheet ✕ reachable on first visit: ' + JSON.stringify(closeBox));
  await ctx.close();
} catch (e) { log('D2 CRASH ' + e.message); }

// ============ D3: text sizes (visible DOM text) ============
try {
  log('\n===== D3 visible text sizes @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350');
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
  await page.waitForTimeout(2500);
  const t = await page.evaluate(() => {
    const buckets = {}; const samples = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
      const n = walker.currentNode; const s = (n.textContent || '').trim();
      if (s.length < 3) continue;
      const p = n.parentElement; if (!p) continue;
      const cs = getComputedStyle(p);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) continue;
      const r = p.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
      if (p.closest('canvas')) continue;
      const fs = Math.round(parseFloat(cs.fontSize) * 10) / 10;
      buckets[fs] = (buckets[fs] || 0) + 1;
      const key = fs + '|' + String(p.className).slice(0, 40);
      if (fs <= 12 && !seen.has(key)) { seen.add(key); samples.push({ fs, cls: String(p.className).slice(0, 46), text: s.slice(0, 40) }); }
    }
    return { buckets, samples: samples.slice(0, 22) };
  });
  log('font-size histogram of visible text nodes: ' + JSON.stringify(t.buckets));
  log('samples at ≤12px:'); t.samples.forEach(s => log('   ' + s.fs + 'px  «' + s.text + '»  .' + s.cls));
  await ctx.close();
} catch (e) { log('D3 CRASH ' + e.message); }

// ============ D4: narrowest width (360) chrome squeeze ============
try {
  log('\n===== D4 360px chrome squeeze =====');
  const { ctx, page } = await fresh(BASE + '/map/', { dismiss: true, w: 360 });
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 });
  await page.waitForTimeout(9000);
  const d = await page.evaluate(() => {
    const info = el => { const r = el.getBoundingClientRect(); return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], scrollW: el.scrollWidth, clientW: el.clientWidth, clipped: el.scrollWidth > el.clientWidth + 1 }; };
    const q = s => { const el = document.querySelector(s); return el ? info(el) : null; };
    // any text inside the top stack that overflows its box?
    const overflows = [...document.querySelectorAll('.map-top-stack *, .map-status-bar *, .map-footer-bar *, .map-toolbar-pill *')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0).slice(0, 8).map(e => ({ cls: String(e.className).slice(0, 44), text: (e.innerText || '').replace(/\s+/g, ' ').slice(0, 40), scrollW: e.scrollWidth, clientW: e.clientWidth }));
    return { hud: q('.map-top-hud__inner'), toolbar: q('.map-toolbar-pill'), status: q('.map-status-bar__inner'), footer: q('.map-footer-bar'), layerStack: q('.map-layer-stack'), clippedText: overflows };
  });
  log(JSON.stringify(d, null, 1));
  await page.screenshot({ path: 'shots/360-D4-chrome.png' });
  await ctx.close();
} catch (e) { log('D4 CRASH ' + e.message); }

// ============ D5: routes the map leads into ============
try {
  log('\n===== D5 entry routes @' + W + ' =====');
  for (const route of ['/sites/', '/open-data/', '/dashboard/']) {
    const { ctx, page } = await fresh(BASE + route);
    await page.waitForTimeout(6500);
    const r = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const small = [...document.querySelectorAll('a, button, [role=button], input, select')].filter(e => { const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return b.width > 0 && b.height > 0 && cs.display !== 'none'; })
        .map(e => { const b = e.getBoundingClientRect(); const anc = e.closest('a,button,label,[role=button]') || e; const ar = anc.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 22), w: Math.round(ar.width), h: Math.round(ar.height) }; })
        .filter(x => x.h < 44 || x.w < 44);
      const fixed = [...document.querySelectorAll('body *')].filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && e.getBoundingClientRect().height > 20 && parseInt(getComputedStyle(e).zIndex || '0', 10) > 20).map(e => { const b = e.getBoundingClientRect(); return { cls: String(e.className).slice(0, 34), rect: [Math.round(b.top), Math.round(b.height)], z: getComputedStyle(e).zIndex }; });
      let covered = 0, total = 0;
      for (let y = 70; y < innerHeight - 40; y += 24) for (let x = 8; x < innerWidth - 8; x += 40) { total++; const el = document.elementFromPoint(x, y); if (el && ['fixed', 'sticky'].includes(getComputedStyle(el).position) && parseInt(getComputedStyle(el).zIndex || '0', 10) > 20) covered++; }
      return { h1: h1 ? h1.innerText.slice(0, 40) : null, docScrollW: document.documentElement.scrollWidth, innerW: innerWidth, hScroll: document.documentElement.scrollWidth > innerWidth + 1, smallTargets: small.length, smallSample: small.slice(0, 6), fixedBars: fixed, fixedCoveragePct: Math.round(100 * covered / total) };
    });
    log(route + ' → ' + JSON.stringify(r));
    await page.screenshot({ path: `shots/${W}-D5-${route.replace(/\W/g, '_')}.png` });
    await ctx.close();
  }
} catch (e) { log('D5 CRASH ' + e.message); }

fs.writeFileSync(`out/suiteD-${W}.log`, OUT.join('\n'));
await browser.close();
