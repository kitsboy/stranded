// recon2.mjs — compact structural recon, writes JSON per viewport
import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'https://stranded.giveabit.io/map/?site=G12350';
const WIDTHS = [360, 390, 430];
fs.mkdirSync('out', { recursive: true });
const browser = await chromium.launch();

for (const w of WIDTHS) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await ctx.newPage();
  const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push('ERR ' + m.text().slice(0, 200)); });
  page.on('pageerror', e => log.push('PAGEERR ' + String(e).slice(0, 200)));
  page.on('response', r => { if (r.status() >= 400) log.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 120)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 30000 }).catch(e => log.push('goto: ' + e.message));
  await page.waitForTimeout(6000);

  const info = await page.evaluate(() => {
    const pick = el => {
      const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      return { tag: el.tagName.toLowerCase(), cls: (typeof el.className === 'string' ? el.className : '').slice(0, 100), id: el.id || '',
        rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
        pos: cs.position, z: cs.zIndex, ovf: cs.overflowX + '/' + cs.overflowY,
        text: (el.innerText || '').trim().slice(0, 70).replace(/\n/g, ' | ') };
    };
    return {
      innerWidth, innerHeight,
      scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth,
      mainChildren: [...document.querySelectorAll('#main-content > *')].map(pick),
      fixed: [...document.querySelectorAll('*')].filter(e => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && e.getBoundingClientRect().width > 0)
        .map(pick).slice(0, 30),
      textSnippet: (document.querySelector('#main-content')?.innerText || '').slice(0, 1200),
    };
  });
  fs.writeFileSync(`out/recon-${w}.json`, JSON.stringify({ info, log }, null, 1));
  console.log('=== ' + w + ' ===  scrollW=' + info.scrollWidth + ' innerW=' + info.innerWidth);
  console.log('mainChildren:'); info.mainChildren.forEach(c => console.log('  ', JSON.stringify(c)));
  console.log('fixed/sticky:'); info.fixed.forEach(c => console.log('  ', JSON.stringify(c)));
  console.log('log:', log.slice(0, 15));
  await page.screenshot({ path: `shots/recon-${w}.png` });
  await ctx.close();
}
await browser.close();
