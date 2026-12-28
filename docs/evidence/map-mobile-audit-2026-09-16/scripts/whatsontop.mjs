// whatsontop.mjs — what element owns a tap at the map centre (and does the tap reach the map?)
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 45000 }).catch(() => {});
await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 });
await page.waitForTimeout(4000);
const closeBox = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-testid="mobile-site-sheet"] button')].find(x => (x.getAttribute('aria-label') || '') === 'Close site details'); const r = b.getBoundingClientRect(); return [Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2)]; });
await page.touchscreen.tap(closeBox[0], closeBox[1]);
await page.waitForTimeout(3000);

const info = await page.evaluate(() => {
  const chain = (x, y) => {
    const out = []; let el = document.elementFromPoint(x, y);
    while (el && out.length < 8) { const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      out.push({ tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 46), tid: el.getAttribute('data-testid') || '', z: cs.zIndex, pos: cs.position, pe: cs.pointerEvents, rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], inlinePe: el.style.pointerEvents || '' });
      el = el.parentElement; }
    return out;
  };
  const pts = [[195, 394], [195, 430], [100, 500], [195, 560], [300, 620]];
  return pts.map(([x, y]) => ({ pt: [x, y], chain: chain(x, y) }));
});
console.log(JSON.stringify(info, null, 1));

// instrument: does a tap generate a maplibre click at the pin?
const pin = await page.evaluate(() => { const m = window.__auditMap; if (!m) return null; const p = m.project([-122.33839, 49.22849]); return [Math.round(p.x), Math.round(p.y)]; });
console.log('pin screen position:', JSON.stringify(pin));
await page.evaluate(() => {
  window.__audit = { mapClicks: 0, canvasTouch: 0, docClick: 0, docTouch: 0 };
  const m = window.__auditMap;
  if (m) { m.on('click', () => { window.__audit.mapClicks++; }); }
  document.addEventListener('click', e => { window.__audit.docClick++; window.__audit.lastClickTarget = (e.target.tagName || '') + '.' + String(e.target.className).slice(0, 40); }, true);
  document.addEventListener('touchstart', e => { window.__audit.docTouch++; window.__audit.lastTouchTarget = (e.target.tagName || '') + '.' + String(e.target.className).slice(0, 40); }, true);
  const c = document.querySelector('.maplibregl-canvas'); if (c) c.addEventListener('touchstart', () => { window.__audit.canvasTouch++; }, true);
  if (c) c.addEventListener('click', () => { window.__audit.canvasClick = (window.__audit.canvasClick || 0) + 1; }, true);
});
if (pin) {
  await page.touchscreen.tap(pin[0], pin[1]);
  await page.waitForTimeout(1600);
}
const audit = await page.evaluate(() => window.__audit);
console.log('tap at the pin →', JSON.stringify(audit), ' sheetOpen=', await page.evaluate(() => !!document.querySelector('[data-testid="mobile-site-sheet"]')));
await page.screenshot({ path: `shots/${W}-whatsontop.png` });
await browser.close();
