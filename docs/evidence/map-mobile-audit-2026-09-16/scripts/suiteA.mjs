// suiteA.mjs — clean-map chrome audit + pin hit-testing (touch), live site
import { chromium } from 'playwright';
import fs from 'fs';

const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390);
const H = 844;
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); };

const browser = await chromium.launch();

async function freshPage({ url, dismissTour = true, saveData = false }) {
  const ctx = await browser.newContext({
    viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  if (dismissTour) await ctx.addInitScript(() => { try { localStorage.setItem('stranded-onboarding-dismissed', '1'); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('ERR ' + m.text().slice(0, 140)); });
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 140)));
  page.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 100)); });
  await page.goto(url, { waitUntil: 'load', timeout: 40000 }).catch(e => errs.push('goto ' + e.message));
  return { ctx, page, errs };
}

// ============ S2: clean map chrome ============
{
  const { ctx, page, errs } = await freshPage({ url: BASE + '/map/' });
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(6000);
  log('\n===== S2 clean map chrome @' + W + ' =====');

  const chrome = await page.evaluate(() => {
    const sel = el => el.tagName.toLowerCase() + (el.getAttribute('data-testid') ? '[' + el.getAttribute('data-testid') + ']' : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
    const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const rects = {};
    const grab = (key, q) => { const el = document.querySelector(q); if (!el) return; const r = el.getBoundingClientRect(); rects[key] = { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], z: getComputedStyle(el).zIndex, pe: getComputedStyle(el).pointerEvents }; };
    grab('nav', 'nav.nav-root');
    grab('topStack', '[data-testid="map-top-stack"]');
    grab('hud', '.map-top-hud__inner');
    grab('toolbarPill', '.map-toolbar-pill');
    grab('filtersBtn', '[data-testid="mobile-filters-btn"]');
    grab('layerStack', '.map-layer-stack');
    grab('legend', '.map-command-center .map-layer-stack > *');
    grab('statusBar', '.map-status-bar');
    grab('footerBar', '.map-footer-bar');
    grab('fab', '[data-testid="quick-actions-fab"]');
    grab('ctrlTopRight', '.maplibregl-ctrl-top-right');
    grab('minimap', '.map-minimap');
    grab('compass', '.map-compass');
    grab('coordReadout', '.map-coord-readout');
    // coverage: fraction of the map stage that is NOT map, sampled on a grid
    const stage = document.querySelector('[data-testid="map-stage"]');
    const sr = stage.getBoundingClientRect();
    let covered = 0, total = 0; const who = {};
    for (let y = Math.round(sr.top) + 6; y < sr.bottom - 4; y += 10) {
      for (let x = 10; x < innerWidth - 10; x += 20) {
        total++;
        const el = document.elementFromPoint(x, y);
        const isMap = el && (el.tagName === 'CANVAS' || el.closest('[data-testid="map-stage"]') === stage || (el.closest('.maplibregl-map')));
        if (!isMap) { covered++; const k = el ? sel(el) : 'null'; who[k] = (who[k] || 0) + 1; }
      }
    }
    // also: usable vertical band per column
    const column = x => { let first = null, last = null; for (let y = Math.round(sr.top); y < sr.bottom; y += 4) { const el = document.elementFromPoint(x, y); const isMap = el && (el.tagName === 'CANVAS' || el.closest('.maplibregl-map')); if (isMap) { if (first === null) first = y; last = y; } } return first === null ? null : [first, last, last - first]; };
    return { rects, coverage: { pct: Math.round(100 * covered / total), blockers: Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 8) },
      columns: { left: column(30), centre: column(Math.round(innerWidth / 2)), right: column(innerWidth - 30) },
      innerH: innerHeight };
  });
  log(JSON.stringify(chrome, null, 1));

  // layer stack controls: size + occlusion + reachability
  const layerCtrls = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('.map-layer-stack button, .map-layer-stack [role=button], .map-layer-stack label, .map-layer-stack input, .map-layer-stack .map-mission-ring-toggle')) {
      const r = el.getBoundingClientRect(); if (r.width < 1) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const top = document.elementFromPoint(cx, cy);
      out.push({ text: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 30).replace(/\s+/g, ' '), w: Math.round(r.width), h: Math.round(r.height), rect: [Math.round(r.x), Math.round(r.y)], occluded: !!(top && top !== el && !el.contains(top) && !top.contains(el)), topEl: top ? top.tagName + '.' + String(top.className).slice(0, 30) : null });
    }
    return out;
  });
  log('layer-stack controls:', JSON.stringify(layerCtrls, null, 1));

  // tap each visible chrome control once, confirm it is the hit target
  for (const q of ['[data-testid="mobile-filters-btn"]', '[data-testid="quick-actions-fab"]', '[data-testid="mission-ring-toggle"]']) {
    const el = page.locator(q).first();
    const n = await el.count();
    if (!n) { log('tap ' + q + ': NOT FOUND'); continue; }
    const r = await el.boundingBox();
    if (!r) { log('tap ' + q + ': hidden/zero-size'); continue; }
    await el.tap({ timeout: 4000 }).catch(e => log('tap ' + q + ' FAILED: ' + e.message.slice(0, 90)));
    await page.waitForTimeout(700);
    log('tap ' + q + ' ok (box ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' at ' + Math.round(r.x) + ',' + Math.round(r.y) + ')');
    await page.keyboard.press('Escape').catch(() => {});
    await page.waitForTimeout(400);
  }
  log('errors: ' + JSON.stringify(errs.slice(0, 8)));
  await ctx.close();
}

// ============ S3: pin tap target + empty-map tap ============
{
  const { ctx, page, errs } = await freshPage({ url: BASE + '/map/' });
  await page.waitForFunction(() => document.querySelector('.maplibregl-canvas'), null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(8000);
  log('\n===== S3 pin hit-testing @' + W + ' =====');

  // find a projected site position using the app's own dataset + map instance
  const pin = await page.evaluate(() => {
    // read the rendered unclustered features from the map canvas via maplibre internals
    const canvas = document.querySelector('.maplibregl-canvas');
    const mapEl = canvas.closest('.maplibregl-map');
    // maplibre stores the map instance on the container element (non-public API)
    const keys = Object.keys(mapEl).filter(k => k.startsWith('__'));
    return { keys, w: canvas.width, h: canvas.height };
  });
  log('maplibre container keys:', JSON.stringify(pin));

  // empirical: zoom in and tap-scan for a pin that selects a site
  const zoomIn = page.locator('.maplibregl-ctrl-zoom-in');
  for (let i = 0; i < 6; i++) { await zoomIn.tap({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(900); }
  await page.waitForTimeout(3000);
  const scan = await page.evaluate(() => {
    const canvas = document.querySelector('.maplibregl-canvas');
    const ctx2 = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const dpr = w / canvas.clientWidth;
    // find bright orange/teal dots (unclustered pins) in the canvas bitmap
    const img = ctx2.getImageData(0, 0, w, h).data;
    const hits = [];
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
      const i = (y * w + x) * 4, r = img[i], g = img[i + 1], b = img[i + 2], a = img[i + 3];
      if (a > 200 && ((r > 200 && g > 90 && g < 190 && b < 90) || (r < 130 && g > 160 && b > 160))) hits.push([Math.round(x / dpr), Math.round(y / dpr)]);
    }
    return { count: hits.length, sample: hits.slice(0, 5), canvasCss: [canvas.clientWidth, canvas.clientHeight] };
  });
  log('canvas pin-pixel scan:', JSON.stringify(scan));

  // tap the first pin pixel cluster centre and see whether a site gets selected
  if (scan.sample.length) {
    const [px, py] = scan.sample[0];
    await page.touchscreen.tap(px, py);
    await page.waitForTimeout(1500);
    const sel = await page.evaluate(() => {
      const s = document.querySelector('[data-testid="mobile-site-sheet"]');
      const toast = document.querySelector('[data-sonner-toast], li[data-sonner-toast]');
      return { sheet: !!s, sheetText: s ? s.innerText.slice(0, 80).replace(/\n/g, ' | ') : null, toast: toast ? toast.innerText.slice(0, 60) : null };
    });
    log('tap at pin pixel ' + px + ',' + py + ' →', JSON.stringify(sel));
  }
  // tap empty map area (top-left corner of the map, below the nav)
  await page.touchscreen.tap(30, H - 120);
  await page.waitForTimeout(1200);
  const emptyTap = await page.evaluate(() => {
    const toast = document.querySelector('li[data-sonner-toast], [data-sonner-toast]');
    return { toast: toast ? toast.innerText.replace(/\n/g, ' ').slice(0, 80) : null, readout: document.querySelector('.map-coord-readout') ? document.querySelector('.map-coord-readout').innerText.replace(/\s+/g, ' ').slice(0, 50) : null };
  });
  log('tap on empty map →', JSON.stringify(emptyTap));

  // touch pan (no overlays in the middle band)
  const readout = () => page.evaluate(() => { const e = document.querySelector('.map-coord-readout'); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 60) : null; });
  const before = await readout();
  const cdp = await ctx.newCDPSession(page);
  const cx = Math.round(W / 2), cy = Math.round(H * 0.55);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
  for (const d of [15, 40, 70, 100]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx - d, y: cy }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1500);
  log('touch pan: before=' + before + ' after=' + await readout());
  await page.screenshot({ path: `shots/${W}-map-clean.png` });
  log('errors: ' + JSON.stringify(errs.slice(0, 8)));
  await ctx.close();
}

fs.writeFileSync(`out/suiteA-${W}.log`, OUT.join('\n'));
await browser.close();
