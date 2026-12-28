// suiteC.mjs — refined interaction tests: deep-link stickiness, pin discovery + hit radius,
// sheet close/handle/dismiss, tab switching, filters drawer
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); };
const browser = await chromium.launch();

async function fresh(url, dismiss = true) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  if (dismiss) await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('ERR ' + m.text().slice(0, 110)); });
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 110)));
  await page.goto(url, { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  return { ctx, page, errs };
}
const sheetOpen = p => p.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
const toast = p => p.evaluate(() => { const t = document.querySelector('li[data-sonner-toast], [data-sonner-toast]'); return t ? t.innerText.replace(/\s+/g, ' ').slice(0, 60) : null; });
const closeSheet = async p => { await p.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); if (b) b.click(); }); await p.waitForTimeout(900); };

// ============ C1: is the deep-linked panel closable? ============
try {
  log('\n===== C1 deep-link panel stickiness @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350');
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
  await page.waitForTimeout(2000);
  log('sheet open after deep link: true  url=' + page.url());
  await closeSheet(page);
  log('after tapping ✕: sheet present = ' + await sheetOpen(page) + '   url=' + page.url());
  await page.waitForTimeout(3000);
  log('3s later: sheet present = ' + await sheetOpen(page) + ' (re-opened by URL state?)');
  const chip = await page.evaluate(() => !!document.querySelector('[data-testid="map-deeplink-loading"]'));
  log('deep-link loading chip visible again: ' + chip);
  await page.screenshot({ path: `shots/${W}-C1-close-attempt.png` });
  await ctx.close();
} catch (e) { log('C1 CRASH ' + e.message); }

// ============ C2: pin discovery + hit radius ============
try {
  log('\n===== C2 pin hit radius (discovered by tapping) @' + W + ' =====');
  const { ctx, page, errs } = await fresh(BASE + '/map/');
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 });
  await page.waitForTimeout(9000);
  // zoom in a few times so unclustered pins exist
  for (let i = 0; i < 7; i++) { await page.locator('.maplibregl-ctrl-zoom-in').tap({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(700); }
  await page.waitForTimeout(3500);
  let found = null, copies = 0, taps = 0;
  outer:
  for (let y = 200; y < H - 260; y += 36) {
    for (let x = 40; x < W - 40; x += 36) {
      taps++;
      await page.touchscreen.tap(x, y);
      await page.waitForTimeout(420);
      if (await sheetOpen(page)) { found = { x, y }; break outer; }
      if (await toast(page)) copies++;
    }
  }
  log('pin discovery: ' + taps + ' taps, found=' + JSON.stringify(found) + ', coordinate-copy toasts=' + copies);
  if (found) {
    await page.screenshot({ path: `shots/${W}-C2-pin-found.png` });
    await closeSheet(page);
    // measure the hit radius on the horizontal and vertical axes through the found pin
    const probe = async (dx, dy) => {
      await page.touchscreen.tap(found.x + dx, found.y + dy);
      await page.waitForTimeout(450);
      const open = await sheetOpen(page);
      const t = await toast(page);
      if (open) await closeSheet(page);
      return { open, t };
    };
    const rows = [];
    for (const d of [0, 2, 4, 6, 8, 10, 13, 16, 20, 25, 32, 40]) {
      const h = await probe(d, 0); if (d) await probe(-d, 0);
      const v = await probe(0, d); if (d) await probe(0, -d);
      rows.push({ d, h: h.open, v: v.open, toast: h.t || v.t });
    }
    log('distance from pin centre → still hits? (anchor ' + found.x + ',' + found.y + ')');
    rows.forEach(r => log('   ±' + String(r.d).padStart(2) + 'px  horizontal=' + (r.h ? 'HIT' : 'miss') + '  vertical=' + (r.v ? 'HIT' : 'miss') + (r.toast ? '  toast="' + r.toast + '"' : '')));
    const maxH = Math.max(0, ...rows.filter(r => r.h).map(r => r.d));
    const maxV = Math.max(0, ...rows.filter(r => r.v).map(r => r.d));
    log('=> measured hit box ≈ ' + (2 * maxH + 2) + 'px wide × ' + (2 * maxV + 2) + 'px tall (anchor centre +/-)');
  }
  if (errs.length) log('errors: ' + JSON.stringify(errs.slice(0, 4)));
  await ctx.close();
} catch (e) { log('C2 CRASH ' + e.message); }

// ============ C3: sheet close / handle tap / swipe-down dismiss ============
try {
  log('\n===== C3 sheet dismissal paths @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/');
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 });
  await page.waitForTimeout(9000);
  // open a site by tapping a pin discovered in a coarse scan
  let opened = false;
  for (let y = 260; y < H - 300 && !opened; y += 30) for (let x = 30; x < W - 30 && !opened; x += 30) {
    await page.touchscreen.tap(x, y); await page.waitForTimeout(320);
    if (await sheetOpen(page)) opened = true;
  }
  log('opened a site by pin tap: ' + opened);
  if (!opened) { await ctx.close(); } else {
    const rect = () => page.evaluate(() => { const s = document.querySelector('[data-testid="mobile-site-sheet"]'); const r = s.getBoundingClientRect(); return { y: Math.round(r.top), h: Math.round(r.height) }; });
    const cdp = await ctx.newCDPSession(page);
    const swipe = async (sx, sy, dy, steps = 4) => {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy }] });
      for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: sx, y: sy + (dy * i) / steps }] });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForTimeout(1300);
    };
    // (a) tap the grab handle — does it expand?
    const handle = await page.evaluate(() => { const s = document.querySelector('[data-testid="mobile-site-sheet"]'); const h = s.querySelector('div[aria-hidden]'); const r = h.getBoundingClientRect(); return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), w: Math.round(r.width), h: Math.round(r.height) }; });
    log('grab handle box: ' + JSON.stringify(handle) + '  peek: ' + JSON.stringify(await rect()));
    await page.touchscreen.tap(handle.cx, handle.cy); await page.waitForTimeout(900);
    log('after tapping the handle: ' + JSON.stringify(await rect()));
    // (b) swipe down from the handle
    await swipe(handle.cx, handle.cy, 150);
    log('after swiping down 150px from the handle: sheet present=' + await sheetOpen(page));
    // (c) if still open, expand then swipe down from the handle
    if (await sheetOpen(page)) {
      await page.locator('[data-testid="mobile-site-expand"]').tap({ timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(900);
      const h2 = await page.evaluate(() => { const s = document.querySelector('[data-testid="mobile-site-sheet"]'); const h = s.querySelector('div[aria-hidden]'); const r = h.getBoundingClientRect(); return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2) }; });
      log('expanded: ' + JSON.stringify(await rect()) + ' handle at ' + JSON.stringify(h2));
      await swipe(h2.cx, h2.cy, 170);
      log('after swiping down 170px from the handle (expanded): sheet present=' + await sheetOpen(page));
    }
    // (d) tap the ✕
    if (await sheetOpen(page)) { await closeSheet(page); log('after tapping ✕ (map-opened site, no ?site= in URL): sheet present=' + await sheetOpen(page) + '  url=' + page.url()); }
    await page.screenshot({ path: `shots/${W}-C3-close.png` });
    await ctx.close();
  }
} catch (e) { log('C3 CRASH ' + e.message); }

// ============ C4: do the sheet's section tabs switch content? ============
try {
  log('\n===== C4 sheet section tabs @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/?site=G12350');
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
  await page.waitForTimeout(1500);
  await page.locator('[data-testid="mobile-site-expand"]').tap({ timeout: 4000 });
  await page.waitForTimeout(1200);
  const state = () => page.evaluate(() => {
    const panel = document.querySelector('[data-testid="site-details-panel"]');
    const secs = [...panel.querySelectorAll('[class*="site-section-"]')].filter(e => /\bsite-section-(overview|build|financials|evidence)\b/.test(e.className));
    return { scrollH: panel.scrollHeight, sections: secs.map(s => ({ cls: String(s.className).match(/site-section-\w+/)[0], hidden: s.classList.contains('site-section-off'), h: Math.round(s.getBoundingClientRect().height) })), firstText: (panel.innerText || '').replace(/\s+/g, ' ').slice(0, 70) };
  });
  log('state before: ' + JSON.stringify(await state()));
  for (const i of [1, 2, 3]) {
    await page.locator('.site-section-tab').nth(i).tap({ timeout: 4000 }).catch(e => log('tab ' + i + ' tap failed'));
    await page.waitForTimeout(900);
    log('after tapping tab ' + i + ': ' + JSON.stringify(await state()));
  }
  await page.screenshot({ path: `shots/${W}-C4-tab3.png` });
  await ctx.close();
} catch (e) { log('C4 CRASH ' + e.message); }

// ============ C5: filters drawer (retry) ============
try {
  log('\n===== C5 filters drawer @' + W + ' =====');
  const { ctx, page } = await fresh(BASE + '/map/');
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 });
  await page.waitForTimeout(10000);
  const btn = await page.evaluate(() => { const b = document.querySelector('[data-testid="mobile-filters-btn"]'); const r = b.getBoundingClientRect(); const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2); const top = document.elementFromPoint(cx, cy); return { cx, cy, hitIsBtn: !!(top && (top === b || b.contains(top))), topEl: top ? top.tagName + '.' + String(top.className).slice(0, 40) : null }; });
  log('filters button hit test: ' + JSON.stringify(btn));
  await page.touchscreen.tap(btn.cx, btn.cy);
  await page.waitForTimeout(1400);
  const open = (await page.locator('[data-testid="mobile-filters-drawer"]').count()) > 0;
  log('drawer open after touch tap: ' + open);
  if (open) {
    const f = await page.evaluate(() => {
      const d = document.querySelector('[data-testid="mobile-filters-drawer"]');
      const sc = d.querySelector('.map-filter-scroll');
      const pr = sc.parentElement.getBoundingClientRect();
      const inputs = [...d.querySelectorAll('input')].map(i => { const r = i.getBoundingClientRect(); return { type: i.type, name: i.name || i.getAttribute('aria-label') || i.placeholder || '', w: Math.round(r.width), h: Math.round(r.height), font: getComputedStyle(i).fontSize }; });
      const small = [...d.querySelectorAll('button, a, [role=button]')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && (r.height < 44 || r.width < 44); }).map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 22), w: Math.round(r.width), h: Math.round(r.height) }; });
      const backdrop = d.querySelector('button.absolute.inset-0');
      return { panelW: Math.round(pr.width), panelWpct: Math.round(100 * pr.width / innerWidth), scroll: { clientH: sc.clientHeight, scrollH: sc.scrollHeight }, inputs: inputs.slice(0, 10), smallTargets: small, backdropW: backdrop ? Math.round(backdrop.getBoundingClientRect().width) : null };
    });
    log(JSON.stringify(f, null, 1));
    await page.screenshot({ path: `shots/${W}-C5-filters.png` });
    // close via the visible backdrop strip
    await page.touchscreen.tap(W - 15, 400);
    await page.waitForTimeout(1100);
    log('closed by tapping the exposed strip: ' + ((await page.locator('[data-testid="mobile-filters-drawer"]').count()) === 0));
  }
  await ctx.close();
} catch (e) { log('C5 CRASH ' + e.message); }

fs.writeFileSync(`out/suiteC-${W}.log`, OUT.join('\n'));
await browser.close();
