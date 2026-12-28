// measure.mjs — static geometry audit at 360/390/430 (touch emulated)
import { chromium } from 'playwright';
import fs from 'fs';

const URL = 'https://stranded.giveabit.io/map/?site=G12350';
const WIDTHS = [360, 390, 430];
fs.mkdirSync('out', { recursive: true });
const browser = await chromium.launch();
const report = {};

for (const w of WIDTHS) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 800 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2,
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  });
  const page = await ctx.newPage();
  const log = [];
  page.on('console', m => { if (m.type() === 'error') log.push('ERR ' + m.text().slice(0, 160)); });
  page.on('pageerror', e => log.push('PAGEERR ' + String(e).slice(0, 160)));
  page.on('response', r => { if (r.status() >= 400) log.push('HTTP ' + r.status() + ' ' + r.url().slice(0, 110)); });
  await page.goto(URL, { waitUntil: 'load', timeout: 30000 }).catch(e => log.push('goto: ' + e.message));
  await page.waitForTimeout(7000);

  const data = await page.evaluate(() => {
    const vis = el => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.opacity !== '0' && cs.display !== 'none'; };
    const label = el => (el.getAttribute('aria-label') || el.innerText || el.getAttribute('title') || el.tagName).trim().slice(0, 60).replace(/\s+/g, ' ');
    const sel = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.getAttribute('data-testid') ? '[data-testid=' + el.getAttribute('data-testid') + ']' : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).slice(0, 3).join('.') : '');

    const out = {};
    out.innerWidth = innerWidth; out.innerHeight = innerHeight;
    out.docScrollWidth = document.documentElement.scrollWidth;
    out.hScroll = document.documentElement.scrollWidth > innerWidth + 1;

    // horizontal overflow offenders
    out.overflowers = [...document.querySelectorAll('body *')].filter(el => {
      if (!vis(el)) return false;
      const r = el.getBoundingClientRect();
      return r.right > innerWidth + 1 || r.left < -1;
    }).slice(0, 25).map(el => { const r = el.getBoundingClientRect(); return { sel: sel(el), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], text: label(el) }; });

    // fixed/sticky chrome
    const chrome = [...document.querySelectorAll('*')].filter(el => ['fixed', 'sticky'].includes(getComputedStyle(el).position) && vis(el));
    out.chrome = chrome.map(el => { const r = el.getBoundingClientRect(); return { sel: sel(el), rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], z: getComputedStyle(el).zIndex, pointerEvents: getComputedStyle(el).pointerEvents, text: label(el).slice(0, 45) }; });

    // map viewport occlusion: sample the map stage column centre at 20px steps, count what is not the map
    const stage = document.querySelector('[data-testid="map-stage"]');
    const sr = stage ? stage.getBoundingClientRect() : null;
    if (sr) {
      let covered = 0, total = 0; const who = {};
      for (let y = Math.round(sr.top) + 4; y < sr.bottom - 2; y += 12) {
        total++;
        const el = document.elementFromPoint(innerWidth / 2, y);
        const insideCanvas = el && (el.tagName === 'CANVAS' || el.closest('[data-testid="map-stage"]') === stage);
        if (!insideCanvas) { covered++; const k = el ? sel(el) : 'null'; who[k] = (who[k] || 0) + 1; }
      }
      out.mapStage = { rect: [Math.round(sr.x), Math.round(sr.y), Math.round(sr.width), Math.round(sr.height)], centreColumnCoveredPct: Math.round(100 * covered / total), blockers: Object.entries(who).sort((a, b) => b[1] - a[1]).slice(0, 6) };
    }

    // tap targets: nearest clickable ancestor
    const CLICK = 'a,button,label,select,textarea,input,[role=button],[role=link],[role=tab]';
    const cands = [...document.querySelectorAll(CLICK)].filter(vis);
    const small = [];
    const inlineProse = [];
    for (const el of cands) {
      const anc = el.closest(CLICK) || el;
      const r = anc.getBoundingClientRect();
      const isInlineProse = anc.tagName === 'A' && getComputedStyle(anc).display.startsWith('inline') && anc.closest('p,li,span.prose,article');
      if (r.height >= 44 && r.width >= 44) continue;
      const rec = { sel: sel(anc), rect: [Math.round(r.width), Math.round(r.height)], text: label(anc), inProse: !!isInlineProse };
      (isInlineProse ? inlineProse : small).push(rec);
    }
    out.smallTargets = small;
    out.inlineProseLinks = inlineProse;

    // small text (<11px visible, not in map canvas)
    const texts = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const seen = new Set();
    while (walker.nextNode()) {
      const t = walker.currentNode; const s = (t.textContent || '').trim();
      if (!s || s.length < 2) continue;
      const p = t.parentElement; if (!p || !vis(p)) continue;
      if (p.closest('canvas') || p.tagName === 'SCRIPT' || p.tagName === 'STYLE') continue;
      const fs = parseFloat(getComputedStyle(p).fontSize);
      if (fs >= 11) continue;
      const k = sel(p) + '|' + fs;
      if (seen.has(k)) continue; seen.add(k);
      texts.push({ sel: sel(p), fontSize: fs, text: s.slice(0, 45), count: 1 });
    }
    out.smallText = texts.slice(0, 40);
    out.smallTextKinds = texts.length;

    // sheet presence
    const sheet = document.querySelector('[data-testid="mobile-site-sheet"]');
    if (sheet) { const r = sheet.getBoundingClientRect(); out.sheet = { rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], text: (sheet.innerText || '').slice(0, 150).replace(/\n/g, ' | ') }; }
    out.loadingText = (document.body.innerText.match(/Loading site[^\n]*/) || [null])[0];
    out.bodyStart = (document.body.innerText || '').slice(0, 400).replace(/\n/g, ' | ');
    return out;
  });

  report[w] = { data, log: log.slice(0, 12) };
  console.log('\n########## ' + w + ' ##########');
  console.log('hScroll:', data.hScroll, 'docScrollW:', data.docScrollWidth, 'innerW:', data.innerWidth);
  console.log('loadingText:', data.loadingText);
  console.log('sheet:', JSON.stringify(data.sheet));
  console.log('mapStage:', JSON.stringify(data.mapStage));
  console.log('chrome:'); data.chrome.forEach(c => console.log('   ', JSON.stringify(c)));
  console.log('smallTargets (' + data.smallTargets.length + '):'); data.smallTargets.slice(0, 30).forEach(c => console.log('   ', JSON.stringify(c)));
  console.log('inlineProseLinks (' + data.inlineProseLinks.length + ')');
  console.log('smallText kinds (' + data.smallTextKinds + '):'); data.smallText.slice(0, 25).forEach(c => console.log('   ', JSON.stringify(c)));
  console.log('log:', data === null ? '' : '');
  report[w].log.forEach(l => console.log('   ', l));
  await page.screenshot({ path: `shots/measure-${w}.png`, fullPage: false });
  await ctx.close();
}
fs.writeFileSync('out/measure.json', JSON.stringify(report, null, 1));
await browser.close();
