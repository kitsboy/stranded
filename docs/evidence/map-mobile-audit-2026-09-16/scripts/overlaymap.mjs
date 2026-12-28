// overlaymap.mjs — who owns each row of the phone screen; per-viewport overlay inventory
import { chromium } from 'playwright';
import fs from 'fs';
const BASE = 'https://stranded.giveabit.io';
const WIDTHS = (process.env.WS || '360,390,430').split(',').map(Number);
const H = 844;
const browser = await chromium.launch();
const all = {};
for (const W of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' });
  await ctx.addInitScript(() => { try { localStorage.setItem('stranded-onboarding-dismissed', '1'); } catch {} });
  const page = await ctx.newPage();
  await page.goto(BASE + '/map/', { waitUntil: 'load', timeout: 40000 }).catch(() => {});
  await page.waitForSelector('.maplibregl-canvas', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(9000);
  const data = await page.evaluate(() => {
    const tag = el => el.tagName.toLowerCase() + (el.getAttribute('data-testid') ? '[' + el.getAttribute('data-testid') + ']' : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/)[0] : '');
    // inventory of every overlay: fixed/absolute with text or controls, above the map canvas
    const inv = [];
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (!['fixed', 'absolute', 'sticky'].includes(cs.position)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 20) continue;
      if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const z = parseInt(cs.zIndex || '0', 10);
      if (!z) continue;
      const txt = (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 55);
      inv.push({ tag: tag(el), z, y: Math.round(r.top), h: Math.round(r.height), x: Math.round(r.left), w: Math.round(r.width), pe: cs.pointerEvents, txt });
    }
    inv.sort((a, b) => b.z - a.z || a.y - b.y);
    // row ownership at the horizontal centre and at x = 75% (where the layer panel lives)
    const owner = (x, y) => { const el = document.elementFromPoint(x, y); return el ? tag(el) : 'none'; };
    const rows = [];
    for (let y = 62; y < innerHeight - 2; y += 14) rows.push({ y, centre: owner(Math.round(innerWidth / 2), y), right: owner(Math.round(innerWidth * 0.78), y) });
    // how much of the stage is bare map: grid
    let mapPts = 0, total = 0;
    for (let y = 60; y < innerHeight - 60; y += 8) for (let x = 6; x < innerWidth - 6; x += 12) { total++; const el = document.elementFromPoint(x, y); if (el && (el.tagName === 'CANVAS' || el.closest('.maplibregl-map'))) mapPts++; }
    return { inv: inv.slice(0, 40), rows, bareMapPct: Math.round(100 * mapPts / total), h: innerHeight };
  });
  all[W] = data;
  console.log('\n########## ' + W + ' ########## bareMap=' + data.bareMapPct + '%');
  console.log('overlay inventory (z desc):');
  data.inv.forEach(i => console.log('  z' + String(i.z).padStart(3) + ' y' + String(i.y).padStart(4) + ' h' + String(i.h).padStart(4) + ' x' + String(i.x).padStart(3) + ' w' + String(i.w).padStart(3) + ' ' + i.pe.padEnd(6) + ' ' + i.tag.slice(0, 46) + '  «' + i.txt.slice(0, 30) + '»'));
  console.log('row ownership (centre | x78%):');
  data.rows.forEach(r => console.log('  y' + String(r.y).padStart(4) + '  ' + r.centre.slice(0, 40).padEnd(42) + ' ' + r.right.slice(0, 40)));
  await page.screenshot({ path: `shots/${W}-overlaymap.png` });
  await ctx.close();
}
fs.writeFileSync('out/overlaymap.json', JSON.stringify(all, null, 1));
await browser.close();
