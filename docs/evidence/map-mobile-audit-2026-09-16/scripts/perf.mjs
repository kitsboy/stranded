// perf.mjs — throttled phone measurement (Slow 4G + 4x CPU): FCP/LCP/CLS, time-to-pin, first paint states
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = 390, H = 844;
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const OUT = [];
const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); OUT.push(s); console.log(s); fs.writeFileSync('out/perf.log', OUT.join('\n')); };
const browser = await chromium.launch();

async function run(label, { cpu = 4, net = { download: 1.6 * 1024 * 1024 / 8, upload: 750 * 1024 / 8, latency: 150 }, url = BASE + '/map/?site=G12350', shots = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, userAgent: UA });
  await ctx.addInitScript(() => {
    try { ['stranded-onboarding-dismissed', 'stranded-map-firstrun-dismissed'].forEach(k => localStorage.setItem(k, '1')); } catch {}
    window.__vitals = { cls: 0, shifts: [], lcp: 0, fcp: 0, longTasks: 0, longTaskMs: 0 };
    try {
      new PerformanceObserver(l => { for (const e of l.getEntries()) { if (!e.hadRecentInput) { window.__vitals.cls += e.value; window.__vitals.shifts.push({ t: Math.round(e.startTime), v: Math.round(e.value * 1000) / 1000 }); } } }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { const es = l.getEntries(); const last = es[es.length - 1]; if (last) window.__vitals.lcp = Math.round(last.startTime); }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__vitals.fcp = Math.round(e.startTime); }).observe({ type: 'paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) { window.__vitals.longTasks++; window.__vitals.longTaskMs += Math.round(e.duration); } }).observe({ type: 'longtask', buffered: true });
    } catch {}
  });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpu });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: net.latency, downloadThroughput: Math.round(net.download), uploadThroughput: Math.round(net.upload) });
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'load', timeout: 120000 }).catch(e => log(label + ' goto: ' + e.message.slice(0, 80)));
  const tLoad = Date.now() - t0;
  const marks = {};
  // capture progressive states
  for (const ms of [3000, 8000, 15000, 25000]) {
    const elapsed = Date.now() - t0;
    if (elapsed < ms) await page.waitForTimeout(ms - elapsed);
    marks['t' + (ms / 1000) + 's'] = await page.evaluate(() => ({
      canvas: !!document.querySelector('.maplibregl-canvas'),
      hudCount: (document.body.innerText.match(/([\d,]+) \/ ([\d,]+) visible/) || [null, null])[0],
      chip: !!document.querySelector('[data-testid="map-deeplink-loading"]'),
      sheet: !!document.querySelector('[data-testid="mobile-site-sheet"]'),
      siteName: document.querySelector('[data-testid="mobile-site-sheet"] h2') ? document.querySelector('[data-testid="mobile-site-sheet"] h2').innerText : null,
    }));
    if (shots && ms === 3000) await page.screenshot({ path: `shots/${W}-perf-3s.png` });
    if (shots && ms === 15000) await page.screenshot({ path: `shots/${W}-perf-15s.png` });
  }
  let sheetMs = null;
  try { await page.waitForSelector('[data-testid="mobile-site-sheet"]', { timeout: 60000 }); sheetMs = Date.now() - t0; } catch {}
  const v = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const bytes = res.reduce((a, r) => a + (r.transferSize || 0), 0);
    return { ...window.__vitals, dcl: Math.round(nav.domContentLoadedEventEnd), loadEnd: Math.round(nav.loadEventEnd), requests: res.length, transferredKB: Math.round(bytes / 1024) };
  });
  log('\n### ' + label + ' (cpu ' + cpu + 'x, ' + Math.round(net.download * 8 / 1024) + ' kbps down / ' + net.latency + 'ms rtt)');
  log('load event: ' + tLoad + 'ms   DCL: ' + v.dcl + 'ms   FCP: ' + v.fcp + 'ms   LCP: ' + v.lcp + 'ms   CLS: ' + Math.round(v.cls * 1000) / 1000);
  log('long tasks: ' + v.longTasks + '  total ' + v.longTaskMs + 'ms   requests: ' + v.requests + '  transferred: ' + v.transferredKB + ' KB');
  log('CLS shifts: ' + JSON.stringify(v.shifts.slice(0, 8)));
  log('site sheet (the deep link) appeared at: ' + (sheetMs === null ? 'NEVER within 60s' : sheetMs + 'ms'));
  log('progress: ' + JSON.stringify(marks, null, 1));
  await ctx.close();
  return { sheetMs, v };
}

await run('phone-profile: Slow 4G + 4x CPU', { cpu: 4 });
await run('fast-connection control: 4x CPU, no throttle', { cpu: 4, net: { download: 10 * 1024 * 1024 / 8, upload: 2 * 1024 * 1024 / 8, latency: 20 }, shots: false });
await run('phone-profile: plain /map/ (no deep link)', { cpu: 4, url: BASE + '/map/', shots: false });
fs.writeFileSync('out/perf.log', OUT.join('\n'));
await browser.close();
