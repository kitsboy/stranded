// swcheck.mjs — does the service worker change the phone experience (cold vs warm), and does it serve stale data?
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/swcheck.log', OUT.join('\n')); };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
await ctx.addInitScript(() => { try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {} });
const page = await ctx.newPage();
const timeLoad = async (label) => {
  const t0 = Date.now();
  await page.goto(BASE + '/map/?site=G12350', { waitUntil: 'load', timeout: 60000 }).catch(() => {});
  let sheetMs = null;
  try { await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 45000 }); sheetMs = Date.now() - t0; } catch {}
  const st = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    const names = await caches.keys();
    let entries = 0; for (const n of names) { const c = await caches.open(n); entries += (await c.keys()).length; }
    return { controller: !!navigator.serviceWorker.controller, sw: !!reg, active: reg && reg.active ? reg.active.state : null, caches: names, entries };
  });
  log(label + ': sheet in ' + (sheetMs === null ? 'NEVER' : sheetMs + 'ms') + '  ' + JSON.stringify(st));
  return sheetMs;
};
await timeLoad('cold (fresh context, no SW yet)');
await page.waitForTimeout(2500);
await timeLoad('warm reload #1 (SW installed)');
await page.waitForTimeout(1500);
await timeLoad('warm reload #2');
// is the data fresh on a warm load?
const freshness = await page.evaluate(async () => {
  const r = await fetch('/data/stranded-sites.geojson', { cache: 'no-store' });
  const j = await r.json();
  const c = await caches.keys();
  let cached = null;
  for (const n of c) { const cc = await caches.open(n); const k = (await cc.keys()).find(req => req.url.includes('stranded-sites.geojson')); if (k) { const res = await cc.match(k); const cj = await res.json(); cached = { generated: cj.metadata && cj.metadata.generated, total: cj.metadata && cj.metadata.total_features }; } }
  return { network: { generated: j.metadata.generated, total: j.metadata.total_features }, cached };
});
log('data freshness (network vs SW cache): ' + JSON.stringify(freshness));
fs.writeFileSync('out/swcheck.log', OUT.join('\n'));
await browser.close();
