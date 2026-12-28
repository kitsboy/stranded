#!/usr/bin/env node
// _qa-home.mjs — targeted home-only layout check at 390/1440.
import { chromium } from 'playwright'
const BASE = 'http://localhost:3011'
const browser = await chromium.launch()
let fails = 0
for (const width of [390, 1440]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width <= 430, hasTouch: width <= 430 })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 140)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 140)) })
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 })
  await page.waitForSelector('[data-testid="home-kpi-strip"]', { timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(2500)
  const m = await page.evaluate(() => {
    const overflow = document.documentElement.scrollWidth - window.innerWidth
    let tiny = 0, sample = ''
    const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 }
    for (const el of document.querySelectorAll('p,span,div,li,button,a')) {
      if (!el.childNodes.length || !vis(el)) continue
      const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1)
      if (!hasText) continue
      const fs = parseFloat(getComputedStyle(el).fontSize)
      if (fs && fs < 10) { tiny++; if (!sample) sample = `${fs}px "${el.textContent.trim().slice(0, 30)}"` }
    }
    const ladder = document.querySelector('[data-testid="pilot-ladder"]')
    const ladderSteps = [];
    return { overflow, tiny, sample, ladderHasDots: !!ladder, ladderSteps: ladderSteps.length }
  })
  const parts = []
  if (m.overflow > 1) { parts.push(`overflow +${m.overflow}px`); fails++ }
  if (m.tiny > 3) { parts.push(`${m.tiny} tiny text (${m.sample})`); fails++ }
  if (errors.length) { parts.push(errors.length + ' console errs'); fails++ }
  console.log(`[${width}px] ${parts.length ? 'FAIL ' + parts.join(' | ') : 'ok'}  (overflow=${m.overflow}px, tiny=${m.tiny})`)
  await ctx.close()
}
await browser.close()
console.log(fails ? `\n${fails} failing width(s)` : '\nPASS home 390/1440')
process.exit(fails ? 1 : 0)
