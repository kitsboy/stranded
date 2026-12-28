// suiteB.mjs — deep-link timing, pin hit-testing, sheet, filters, nav (touch, live site)
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390), H = 844;
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); };
const browser = await chromium.launch();

async function fresh({ url, dismiss = ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'] }) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  await ctx.addInitScript(keys => { try { keys.forEach(k => localStorage.setItem(k, '1')); } catch {} }, dismiss);
  const page = await ctx.newPage();
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push('ERR ' + m.text().slice(0, 120)); });
  page.on('pageerror', e => errs.push('PAGEERR ' + String(e).slice(0, 120)));
  page.on('response', r => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 90)); });
  return { ctx, page, errs };
}
const sheetOpen = p => p.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]'));
const toastText = p => p.evaluate(() => { const t = document.querySelector('li[data-sonner-toast], [data-sonner-toast]'); return t ? t.innerText.replace(/\s+/g, ' ').slice(0, 70) : null; });

// ================= B2: deep-link timing =================
try {
  log('\n===== B2 deep-link ?site=G12350 timing @' + W + ' =====');
  const timings = [];
  for (let i = 0; i < 3; i++) {
    const { ctx, page, errs } = await fresh({ url: BASE + '/map/?site=G12350' });
    const t0 = Date.now();
    await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
    const tLoad = Date.now() - t0;
    let tSheet = null;
    try { await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 30000 }); tSheet = Date.now() - t0; } catch {}
    const data = await page.evaluate(() => {
      const rs = performance.getEntriesByType('resource').map(r => ({ n: r.name.split('/').pop().slice(0, 34), kb: Math.round((r.transferSize || 0) / 1024), ms: Math.round(r.duration) })).filter(r => r.ms > 250 || r.kb > 200).sort((a, b) => b.ms - a.ms).slice(0, 8);
      const nav = performance.getEntriesByType('navigation')[0];
      return { resources: rs, domContentLoaded: Math.round(nav.domContentLoadedEventEnd), loadEnd: Math.round(nav.loadEventEnd), chip: !!document.querySelector('[data-testid="map-deeplink-loading"]') };
    });
    timings.push({ run: i + 1, loadMs: tLoad, sheetMs: tSheet, ...data });
    log('run ' + (i + 1) + ': load=' + tLoad + 'ms  sheetVisible=' + (tSheet === null ? 'NEVER (30s)' : tSheet + 'ms') + '  DCL=' + data.domContentLoaded + 'ms  chipStillShowing=' + data.chip);
    log('   slowest resources: ' + JSON.stringify(data.resources));
    if (errs.length) log('   errors: ' + JSON.stringify(errs.slice(0, 4)));
    await ctx.close();
  }
} catch (e) { log('B2 CRASH ' + e.message); }

// ================= B3: pin hit-testing =================
try {
  log('\n===== B3 pin tap target @' + W + ' =====');
  const { ctx, page, errs } = await fresh({ url: BASE + '/map/?site=G12350' });
  await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 40000 });
  await page.waitForTimeout(3500); // let the camera settle on the deep-linked site
  // close the sheet so the map is the top layer again
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '').match(/close/i) || x.innerText.trim() === '✕'); if (b) b.click(); });
  await page.waitForTimeout(1200);
  const stage = await page.evaluate(() => { const s = document.querySelector('[data-testid="map-stage"]'); const r = s.getBoundingClientRect(); return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2) }; });
  log('stage centre = ' + JSON.stringify(stage) + '  sheetClosed=' + !(await sheetOpen(page)));
  const results = [];
  for (const [dx, dy] of [[0, 0], [3, 0], [-3, 0], [6, 0], [-6, 0], [9, 0], [-9, 0], [13, 0], [-13, 0], [18, 0], [-18, 0], [0, 6], [0, -6], [0, 10], [0, -10], [0, 16], [0, -16], [0, 22], [0, -22]]) {
    await page.touchscreen.tap(stage.cx + dx, stage.cy + dy);
    await page.waitForTimeout(650);
    const open = await sheetOpen(page);
    const toast = await toastText(page);
    results.push({ dx, dy, opened: open, toast });
    if (open) { await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '').match(/close/i) || x.innerText.trim() === '✕'); if (b) b.click(); }); await page.waitForTimeout(500); }
  }
  log('tap grid around the deep-linked pin (dx,dy → sheet opened? / toast):');
  results.forEach(r => log('   (' + r.dx + ',' + r.dy + ') → ' + (r.opened ? 'SITE OPENED' : 'miss') + (r.toast ? '  toast="' + r.toast + '"' : '')));
  const hitDx = results.filter(r => r.dx !== 0 && r.dy === 0 && r.opened).map(r => Math.abs(r.dx));
  const hitDy = results.filter(r => r.dy !== 0 && r.dx === 0 && r.opened).map(r => Math.abs(r.dy));
  log('max horizontal offset that still hit: ' + (hitDx.length ? Math.max(...hitDx) : 0) + 'px → hit width ≈ ' + (2 * (hitDx.length ? Math.max(...hitDx) : 0) + 6) + 'px');
  log('max vertical offset that still hit: ' + (hitDy.length ? Math.max(...hitDy) : 0) + 'px → hit height ≈ ' + (2 * (hitDy.length ? Math.max(...hitDy) : 0) + 6) + 'px');
  log('miss taps that copied coordinates (toast): ' + results.filter(r => !r.opened && r.toast).length + '/' + results.filter(r => !r.opened).length);
  await page.screenshot({ path: `shots/${W}-pin-test.png` });
  if (errs.length) log('errors: ' + JSON.stringify(errs.slice(0, 4)));
  await ctx.close();
} catch (e) { log('B3 CRASH ' + e.message); }

// ================= B4: bottom sheet =================
try {
  log('\n===== B4 bottom sheet behaviour @' + W + ' =====');
  const { ctx, page } = await fresh({ url: BASE + '/map/?site=G12350' });
  await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 40000 });
  await page.waitForTimeout(2500);
  const sheetRect = () => page.evaluate(() => { const s = document.querySelector('[data-testid="mobile-site-sheet"]'); if (!s) return null; const r = s.getBoundingClientRect(); return { y: Math.round(r.top), h: Math.round(r.height) }; });
  log('peek: ' + JSON.stringify(await sheetRect()));
  // (a) swipe up INSIDE the panel body — scroll or drag?
  const scrollProbe = await page.evaluate(() => {
    const panel = document.querySelector('[data-testid="mobile-site-peek"]');
    if (!panel) return null;
    const r = panel.getBoundingClientRect();
    return { cx: Math.round(r.left + r.width / 2), cy: Math.round(r.top + r.height / 2), scrollTop: panel.scrollTop || 0 };
  });
  const cdp = await ctx.newCDPSession(page);
  if (scrollProbe) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: scrollProbe.cx, y: scrollProbe.cy }] });
    for (const d of [12, 30, 50]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: scrollProbe.cx, y: scrollProbe.cy - d }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(900);
    log('swipe-up inside the peek body → sheet now ' + JSON.stringify(await sheetRect()) + ' (a scroll would leave the sheet at 226px)');
  }
  // (b) tap the “View full details” expand button
  await page.locator('[data-testid="mobile-site-expand"]').tap({ timeout: 4000 }).catch(e => log('expand tap failed: ' + e.message.slice(0, 60)));
  await page.waitForTimeout(1200);
  log('after tapping “View full details ↑”: ' + JSON.stringify(await sheetRect()));
  const tabs = await page.evaluate(() => [...document.querySelectorAll('.site-section-tab')].map(t => { const r = t.getBoundingClientRect(); return { text: t.innerText.trim().slice(0, 18), w: Math.round(r.width), h: Math.round(r.height) }; }));
  log('section tabs: ' + JSON.stringify(tabs));
  const scroller = await page.evaluate(() => { const s = document.querySelector('[data-testid="site-details-panel"]'); return s ? { clientH: s.clientHeight, scrollH: s.scrollHeight, visible: (() => { const r = s.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom)]; })() } : null; });
  log('expanded panel scrollport: ' + JSON.stringify(scroller));
  // (c) scroll the expanded sheet by touch
  if (scroller) {
    const c = await page.evaluate(() => { const s = document.querySelector('[data-testid="site-details-panel"]'); const r = s.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.7), top: s.scrollTop }; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
    for (const d of [20, 60, 110, 170]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c.x, y: c.y - d }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(1000);
    const after = await page.evaluate(() => { const s = document.querySelector('[data-testid="site-details-panel"]'); return { scrollTop: s.scrollTop, sheet: (() => { const r = document.querySelector('[data-testid="mobile-site-sheet"]').getBoundingClientRect(); return { y: Math.round(r.top), h: Math.round(r.height) }; })() }; });
    log('after a 170px upward swipe inside the expanded panel: scrollTop ' + c.top + ' → ' + after.scrollTop + ' (sheet pos ' + JSON.stringify(after.sheet) + ')');
  }
  // (d) tab switch works?
  if (tabs.length) {
    await page.locator('.site-section-tab').nth(1).tap({ timeout: 4000 }).catch(e => log('tab tap failed: ' + e.message.slice(0, 60)));
    await page.waitForTimeout(900);
    const shown = await page.evaluate(() => [...document.querySelectorAll('[data-site-section]')].map(s => ({ sec: s.getAttribute('data-site-section'), off: s.classList.contains('site-section-off'), h: Math.round(s.getBoundingClientRect().height) })));
    log('section visibility after tapping tab 2: ' + JSON.stringify(shown));
  }
  // (e) swipe down to dismiss
  const before = await sheetRect();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: Math.round(W / 2), y: before.y + 12 }] });
  for (const d of [20, 60, 110, 160]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(W / 2), y: before.y + 12 + d }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1200);
  log('swipe-down 160px from the sheet top → sheet present: ' + await sheetOpen(page));
  // (f) keyboard/back path: select again then history.back
  await page.touchscreen.tap(Math.round(W / 2), 560).catch(() => {});
  await page.waitForTimeout(900);
  await page.goBack({ timeout: 8000 }).catch(e => log('goBack: ' + e.message.slice(0, 60)));
  await page.waitForTimeout(1500);
  log('after history.back(): url=' + page.url() + '  sheetPresent=' + await sheetOpen(page));
  await page.screenshot({ path: `shots/${W}-sheet-after.png` });
  await ctx.close();
} catch (e) { log('B4 CRASH ' + e.message); }

// ================= B5: filters drawer =================
try {
  log('\n===== B5 filters drawer @' + W + ' =====');
  const { ctx, page } = await fresh({ url: BASE + '/map/' });
  await page.goto(BASE + '/map/', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(9000);
  await page.locator('[data-testid="mobile-filters-btn"]').tap({ timeout: 5000 });
  await page.waitForTimeout(1200);
  const f = await page.evaluate(() => {
    const d = document.querySelector('[data-testid="mobile-filters-drawer"]');
    const sc = d.querySelector('.map-filter-scroll');
    const panel = sc.closest('div[class*="w-"]') || sc.parentElement;
    const pr = panel.getBoundingClientRect();
    const inputs = [...d.querySelectorAll('input')].map(i => { const r = i.getBoundingClientRect(); const cs = getComputedStyle(i); return { type: i.type, ph: i.placeholder || i.getAttribute('aria-label') || '', w: Math.round(r.width), h: Math.round(r.height), font: cs.fontSize }; });
    const small = [...d.querySelectorAll('button, a, [role=button]')].filter(e => { const r = e.getBoundingClientRect(); return r.height > 0 && (r.height < 44 || r.width < 44); }).map(e => { const r = e.getBoundingClientRect(); return { t: (e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 24), w: Math.round(r.width), h: Math.round(r.height) }; });
    return { panelRect: [Math.round(pr.left), Math.round(pr.top), Math.round(pr.width), Math.round(pr.height)], scroll: { clientH: sc.clientHeight, scrollH: sc.scrollHeight }, inputs, smallTargets: small, panelWidthPct: Math.round(100 * pr.width / innerWidth), backdropWidth: Math.round(d.querySelector('button.absolute.inset-0').getBoundingClientRect().width) };
  });
  log(JSON.stringify(f, null, 1));
  // scroll the drawer to the bottom by touch
  const cdp = await ctx.newCDPSession(page);
  const c = await page.evaluate(() => { const sc = document.querySelector('.map-filter-scroll'); const r = sc.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height * 0.75), top: sc.scrollTop }; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: c.x, y: c.y }] });
  for (const d of [30, 80, 150, 240, 340]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: c.x, y: c.y - d }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(1000);
  log('drawer scrolled: ' + c.top + ' → ' + (await page.evaluate(() => document.querySelector('.map-filter-scroll').scrollTop)));
  // close by tapping the visible backdrop strip (right of the 320px panel)
  await page.touchscreen.tap(W - 20, 400);
  await page.waitForTimeout(900);
  log('closed by tapping the backdrop: ' + ((await page.locator('[data-testid="mobile-filters-drawer"]').count()) === 0));
  await page.screenshot({ path: `shots/${W}-filters-after.png` });
  await ctx.close();
} catch (e) { log('B5 CRASH ' + e.message); }

// ================= B6: nav drawer =================
try {
  log('\n===== B6 nav drawer @' + W + ' =====');
  const { ctx, page } = await fresh({ url: BASE + '/map/' });
  await page.goto(BASE + '/map/', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(7000);
  await page.locator('nav button[aria-label="Open menu"]').tap({ timeout: 5000 });
  await page.waitForTimeout(900);
  const n = await page.evaluate(() => {
    const d = document.querySelector('.mobile-nav-drawer');
    const r = d.getBoundingClientRect();
    const links = [...d.querySelectorAll('a')].map(a => { const b = a.getBoundingClientRect(); return { t: a.innerText.trim().slice(0, 18), w: Math.round(b.width), h: Math.round(b.height), inView: b.top >= 0 && b.bottom <= innerHeight }; });
    const overlaps = [];
    const cx = Math.round(innerWidth / 2);
    for (let y = Math.round(r.top); y < Math.round(r.bottom); y += 20) { const el = document.elementFromPoint(cx, y); const inside = el && el.closest('.mobile-nav-drawer'); overlaps.push(inside ? 'nav' : (el ? el.tagName + '.' + String(el.className).slice(0, 22) : 'none')); }
    return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], links: links.length, minH: Math.min(...links.map(l => l.h)), offFold: links.filter(l => !l.inView).length, scroll: { clientH: d.clientHeight, scrollH: d.scrollHeight }, blockers: [...new Set(overlaps)].slice(0, 6) };
  });
  log(JSON.stringify(n, null, 1));
  const target = page.locator('.mobile-nav-drawer a', { hasText: 'All Sites' }).first();
  await target.tap({ timeout: 5000 }).catch(e => log('tap All Sites failed: ' + e.message.slice(0, 70)));
  await page.waitForTimeout(2500);
  log('after tapping “All Sites”: url=' + page.url() + '  h1=' + (await page.locator('h1').first().textContent().catch(() => null)));
  await ctx.close();
} catch (e) { log('B6 CRASH ' + e.message); }

fs.writeFileSync(`out/suiteB-${W}.log`, OUT.join('\n'));
await browser.close();
