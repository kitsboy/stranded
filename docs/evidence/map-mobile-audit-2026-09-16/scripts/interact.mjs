// interact.mjs — touch interaction audit on the live Stranded map (mobile)
import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'https://stranded.giveabit.io/map/?site=G12350';
const W = Number(process.env.W || 390);
fs.mkdirSync('shots', { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: W, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
});
const page = await ctx.newPage();
const R = [];
const step = (name, obj) => { R.push({ step: name, ...obj }); console.log('\n--- ' + name + ' ---'); console.log(JSON.stringify(obj, null, 1).slice(0, 2000)); };

const rectOf = sel => page.evaluate(s => {
  const el = document.querySelector(s); if (!el) return null;
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], z: cs.zIndex, pos: cs.position, pe: cs.pointerEvents, text: (el.innerText || '').slice(0, 120).replace(/\n/g, ' | ') };
}, sel);

// ---------- 1. deep-link load timing ----------
const t0 = Date.now();
await page.goto(URL, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
let sheetMs = null;
try { await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 15000 }); sheetMs = Date.now() - t0; } catch { sheetMs = null; }
step('deep-link ?site=G12350 → sheet', { sheetAppearedAfterMs: sheetMs, stillLoadingText: await page.evaluate(() => !!document.body.innerText.match(/Loading site/)), title: await page.title() });
await page.screenshot({ path: `shots/${W}-01-deeplink.png` });

// ---------- 2. first-run tour ----------
const tour = await rectOf('[data-testid="onboarding-tour"]');
step('onboarding tour present', tour || { present: false });
const dismissTarget = await page.evaluate(() => {
  const b = document.querySelector('[data-testid="onboarding-dismiss"]'); if (!b) return null;
  const r = b.getBoundingClientRect();
  // resolved hit target: the button itself plus its padding box
  return { w: Math.round(r.width), h: Math.round(r.height), aria: b.getAttribute('aria-label') };
});
step('tour dismiss control', dismissTarget || { present: false });
const gotIt = await page.evaluate(() => {
  const b = [...document.querySelectorAll('[data-testid="onboarding-tour"] button')].pop(); if (!b) return null;
  const r = b.getBoundingClientRect();
  return { w: Math.round(r.width), h: Math.round(r.height), text: b.innerText };
});
step('tour primary button (“Got it”)', gotIt || { present: false });

// does the tour block the map centre? (elementFromPoint under the tour)
const underTour = await page.evaluate(() => {
  const t = document.querySelector('[data-testid="onboarding-tour"]'); if (!t) return null;
  const r = t.getBoundingClientRect();
  const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return { tourRect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], topElement: el ? el.tagName + '.' + String(el.className).slice(0, 50) : null };
});
step('tour occlusion at map centre', underTour || {});

// tap-dismiss the tour with a real touch tap
let dismissed = null;
if (tour) {
  await page.locator('[data-testid="onboarding-dismiss"]').tap({ timeout: 5000 }).catch(e => { dismissed = 'tap failed: ' + e.message.slice(0, 80); });
  await page.waitForTimeout(600);
  dismissed = dismissed || !(await page.locator('[data-testid="onboarding-tour"]').count());
  step('tour dismissed by tap on ✕', { dismissed });
  await page.screenshot({ path: `shots/${W}-02-tour-dismissed.png` });
}

// ---------- 3. bottom sheet (peek) ----------
const sheetPeek = await rectOf('[data-testid="mobile-site-sheet"]');
step('sheet peek', sheetPeek);
const sheetCoverage = await page.evaluate(() => {
  const s = document.querySelector('[data-testid="mobile-site-sheet"]'); if (!s) return null;
  const r = s.getBoundingClientRect();
  return { coversPctOfViewportHeight: Math.round(100 * r.height / innerHeight), topY: Math.round(r.top) };
});
step('sheet peek footprint', sheetCoverage || {});
// expand via the expand affordance
const expandBtns = await page.evaluate(() => [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button, [data-testid="mobile-site-sheet"] a')].map(b => {
  const r = b.getBoundingClientRect();
  return { tag: b.tagName, testid: b.getAttribute('data-testid') || '', text: (b.innerText || '').trim().slice(0, 40).replace(/\n/g, ' '), w: Math.round(r.width), h: Math.round(r.height) };
}));
step('controls inside the peek sheet', { count: expandBtns.length, controls: expandBtns });
await page.screenshot({ path: `shots/${W}-03-sheet-peek.png` });

// section tabs
const tabs = await page.evaluate(() => [...document.querySelectorAll('.site-section-tab')].map(b => { const r = b.getBoundingClientRect(); return { text: b.innerText.trim().slice(0, 20), w: Math.round(r.width), h: Math.round(r.height), visible: r.height > 0 }; }));
step('sheet section tabs', { tabs });

// expand the sheet: drag the handle upward
const handle = await page.evaluate(() => { const h = document.querySelector('[data-testid="mobile-site-sheet"] div[aria-hidden]'); if (!h) return null; const r = h.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: Math.round(r.width), h: Math.round(r.height) }; });
step('sheet grab handle', handle || { present: false });
if (handle) {
  await page.touchscreen.tap(handle.cx, handle.cy).catch(() => {});
  await page.waitForTimeout(700);
  const afterTap = await rectOf('[data-testid="mobile-site-sheet"]');
  // now try a touch drag upward
  await page.evaluate(([x, y]) => {}, [handle.cx, handle.cy]);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: handle.cx, y: handle.cy }] });
  for (const dy of [10, 30, 60, 90]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: handle.cx, y: handle.cy - dy }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(900);
  const afterDrag = await rectOf('[data-testid="mobile-site-sheet"]');
  step('sheet after tap-on-handle / after swipe-up', { afterTap, afterDrag });
  await page.screenshot({ path: `shots/${W}-04-sheet-expanded.png` });
}

// inner scroll of the sheet
const scrollInfo = await page.evaluate(() => {
  const s = document.querySelector('[data-testid="mobile-site-sheet"]'); if (!s) return null;
  const scrollers = [...s.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 4 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY));
  return scrollers.slice(0, 4).map(e => ({ cls: String(e.className).slice(0, 60), clientH: e.clientHeight, scrollH: e.scrollHeight, testid: e.getAttribute('data-testid') || '', tabindex: e.getAttribute('tabindex') }));
});
step('sheet internal scrollports', { scrollInfo });

// ---------- 4. full-details route from the sheet ----------
const linkHref = await page.evaluate(() => { const a = document.querySelector('[data-testid="mobile-site-sheet"] a[href*="sites"]'); return a ? a.getAttribute('href') : null; });
step('“View full details” href', { linkHref });

// ---------- 5. filters drawer ----------
await page.locator('[data-testid="mobile-filters-btn"]').tap({ timeout: 5000 }).catch(() => {});
await page.waitForTimeout(900);
const drawer = await rectOf('[data-testid="mobile-filters-drawer"]');
const drawerInner = await page.evaluate(() => {
  const d = document.querySelector('[data-testid="mobile-filters-drawer"]'); if (!d) return null;
  const panel = d.querySelector('div.absolute.inset-y-0, div[class*="min(320px"]') || d.firstElementChild.nextElementSibling;
  const r = panel ? panel.getBoundingClientRect() : null;
  const scroller = d.querySelector('.map-filter-scroll');
  return { panelRect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null, scroller: scroller ? { clientH: scroller.clientHeight, scrollH: scroller.scrollHeight } : null };
});
step('filters drawer', { drawer, drawerInner });
const drawerTargets = await page.evaluate(() => {
  const d = document.querySelector('[data-testid="mobile-filters-drawer"]'); if (!d) return [];
  return [...d.querySelectorAll('button, a, input, [role=button], label')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map(e => { const r = e.getBoundingClientRect(); return { tag: e.tagName, text: (e.innerText || e.getAttribute('aria-label') || e.type || '').trim().slice(0, 28).replace(/\n/g, ' '), w: Math.round(r.width), h: Math.round(r.height) }; })
    .filter(e => e.h < 44 || e.w < 44);
});
step('filters drawer sub-44px targets', { count: drawerTargets.length, targets: drawerTargets.slice(0, 20) });
await page.screenshot({ path: `shots/${W}-05-filters.png` });
await page.keyboard.press('Escape').catch(() => {});
await page.waitForTimeout(600);
step('filters drawer closed via Escape', { stillOpen: await page.locator('[data-testid="mobile-filters-drawer"]').count() });

// ---------- 6. nav drawer ----------
await page.locator('nav button[aria-label="Open menu"]').tap({ timeout: 5000 }).catch(e => console.log('nav tap:', e.message.slice(0, 60)));
await page.waitForTimeout(800);
const navDrawer = await rectOf('.mobile-nav-drawer');
const navLinks = await page.evaluate(() => {
  const d = document.querySelector('.mobile-nav-drawer'); if (!d) return null;
  const links = [...d.querySelectorAll('a')].map(a => { const r = a.getBoundingClientRect(); return { text: a.innerText.trim().slice(0, 22), w: Math.round(r.width), h: Math.round(r.height), visible: r.top < innerHeight && r.bottom > 0 }; });
  return { total: links.length, belowFold: links.filter(l => !l.visible).length, smallestH: Math.min(...links.map(l => l.h)), scroller: { clientH: d.clientHeight, scrollH: d.scrollHeight } };
});
step('mobile nav drawer', { navDrawer, navLinks });
await page.screenshot({ path: `shots/${W}-06-nav.png` });
await page.keyboard.press('Escape').catch(() => {});
await page.waitForTimeout(500);

// ---------- 7. map controls + touch pan ----------
const mapCtrls = await page.evaluate(() => {
  const sels = ['.maplibregl-ctrl-zoom-in', '.maplibregl-ctrl-zoom-out', '.maplibregl-ctrl-compass', '.maplibregl-ctrl-geolocate', '.map-minimap', '.map-compass', '.map-toolbar-pill__btn', '[data-testid="quick-actions-fab"]', '[data-testid="mission-ring-toggle"]', '.map-mission-ring-toggle'];
  const out = [];
  for (const s of sels) for (const el of document.querySelectorAll(s)) {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width === 0 || r.height === 0) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const top = document.elementFromPoint(cx, cy);
    out.push({ sel: s, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], display: cs.display, occluded: !!(top && top !== el && !el.contains(top) && !top.contains(el)), topEl: top ? top.tagName + '.' + String(top.className).slice(0, 40) : null });
  }
  return out;
});
step('map controls (size + occlusion)', { mapCtrls });
const readout = () => page.evaluate(() => { const e = document.querySelector('.map-coord-readout, [class*="coord"]'); return e ? e.innerText.replace(/\s+/g, ' ').slice(0, 60) : null; });
const before = await readout();
const cdp = await ctx.newCDPSession(page);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: W / 2, y: 300 }] });
for (const d of [20, 50, 80, 110]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: W / 2 - d, y: 300 - d / 2 }] });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
await page.waitForTimeout(1200);
step('map touch pan (drag 110px)', { before, after: await readout() });

fs.writeFileSync(`out/interact-${W}.json`, JSON.stringify(R, null, 1));
await browser.close();
