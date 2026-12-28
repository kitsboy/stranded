// recon.mjs — structural reconnaissance of the live Stranded map at mobile widths
import { chromium } from 'playwright';

const URL = 'https://stranded.giveabit.io/map/?site=G12350';
const WIDTHS = [360, 390, 430];

const browser = await chromium.launch();

for (const w of WIDTHS) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 800 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await ctx.newPage();
  const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push('ERR ' + m.text().slice(0, 200)); });
  page.on('pageerror', e => log.push('PAGEERR ' + String(e).slice(0, 200)));
  page.on('response', r => { if (r.status() >= 400) log.push('HTTP ' + r.status() + ' ' + r.url()); });

  await page.goto(URL, { waitUntil: 'load', timeout: 30000 }).catch(e => log.push('goto: ' + e.message));
  await page.waitForTimeout(5000);

  const info = await page.evaluate(() => {
    const out = { innerWidth: innerWidth, innerHeight: innerHeight, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, title: document.title };
    // top-level structure: direct children of body and of the main wrapper
    const desc = (el, depth) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        cls: (el.className && typeof el.className === 'string') ? el.className.slice(0, 120) : '',
        id: el.id || '',
        rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        pos: cs.position,
        z: cs.zIndex,
        overflowX: cs.overflowX,
        text: (el.innerText || '').trim().slice(0, 80).replace(/\n/g, ' | '),
      };
    };
    out.bodyChildren = [...document.body.children].map(e => desc(e, 1));
    // fixed / sticky elements anywhere
    out.fixedSticky = [...document.querySelectorAll('*')].filter(e => {
      const p = getComputedStyle(e).position;
      return (p === 'fixed' || p === 'sticky') && e.getBoundingClientRect().width > 0;
    }).slice(0, 40).map(e => desc(e, 2));
    // interactive elements
    const sels = 'a,button,input,select,textarea,[role=button],[role=link],[tabindex]:not([tabindex="-1"]),label';
    out.interactive = [...document.querySelectorAll(sels)].map(e => {
      const r = e.getBoundingClientRect();
      return { ...desc(e, 3), w: Math.round(r.width), h: Math.round(r.height), visible: r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' };
    }).filter(e => e.visible).slice(0, 200);
    out.interactiveCount = out.interactive.length;
    return out;
  });

  console.log('\n===== VIEWPORT ' + w + ' =====');
  console.log(JSON.stringify(info, null, 1));
  console.log('LOG:', log.slice(0, 20));
  await page.screenshot({ path: `shots/recon-${w}-top.png` });
  await ctx.close();
}
await browser.close();
