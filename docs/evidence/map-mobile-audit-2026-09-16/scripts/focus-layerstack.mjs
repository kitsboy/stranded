// focus-layerstack.mjs — verify the layer stack geometry (scroll state, clipping, reachability)
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const W = Number(process.env.W || 390); const H = 844;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
await ctx.addInitScript(() => { try { localStorage.setItem('stranded-onboarding-dismissed', '1'); } catch {} });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 120)); });
await page.goto(BASE + '/map/', { waitUntil: 'load', timeout: 40000 }).catch(() => {});
await page.waitForTimeout(9000);
const out = await page.evaluate(() => {
  const stack = document.querySelector('.map-layer-stack');
  const r = stack.getBoundingClientRect();
  const cs = getComputedStyle(stack);
  const legend = stack.firstElementChild;
  const panel = stack.querySelector('.map-layer-panel-unified');
  const rect = el => { const b = el.getBoundingClientRect(); return { y: Math.round(b.y), h: Math.round(b.height), bottom: Math.round(b.bottom), w: Math.round(b.width) }; };
  // reachability of every control: centre hit + top-of-row hit
  const ctrls = [...stack.querySelectorAll('button, label, input, summary')].map(el => {
    const b = el.getBoundingClientRect();
    const cx = Math.min(Math.max(b.left + b.width / 2, 2), innerWidth - 2);
    const cy = b.top + b.height / 2;
    const inView = b.top >= 0 && b.bottom <= innerHeight;
    const top = inView ? document.elementFromPoint(cx, cy) : null;
    const reachable = inView && top && (top === el || el.contains(top) || top.contains(el));
    return { text: (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 26).replace(/\s+/g, ' '), y: Math.round(b.top), h: Math.round(b.height), inView, reachable, topEl: top ? top.tagName + '.' + String(top.className).slice(0, 26) : 'off-screen' };
  });
  return {
    scrollY: window.scrollY, docScrollH: document.documentElement.scrollHeight, innerH: innerHeight,
    stack: { ...rect(stack), top: Math.round(r.top), css: { bottom: cs.bottom, top: cs.top, position: cs.position, overflowY: cs.overflowY, maxHeight: cs.maxHeight } },
    legend: legend ? rect(legend) : null, panel: panel ? rect(panel) : null,
    controls: { total: ctrls.length, offScreen: ctrls.filter(c => !c.inView).length, unreachableInView: ctrls.filter(c => c.inView && !c.reachable).length },
    detail: ctrls,
  };
});
console.log(JSON.stringify(out, null, 1));
console.log('errors:', errs.slice(0, 6));
fs.writeFileSync(`out/layerstack-${W}.json`, JSON.stringify(out, null, 1));
await page.screenshot({ path: `shots/${W}-layerstack.png` });
await browser.close();
