#!/usr/bin/env node
// capture.mjs <baseUrl> <outDir> <label> — full-page + section screenshots at 390 and 1440.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const BASE = process.argv[2] || 'https://stranded.giveabit.io'
const OUT = process.argv[3] || 'docs/qa'
const LABEL = process.argv[4] || 'before'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
for (const width of [390, 1440]) {
  const ctx = await browser.newContext({
    viewport: { width, height: 900 },
    deviceScaleFactor: 1,
    isMobile: width <= 430,
    hasTouch: width <= 430,
  })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', e => errors.push('PAGEERROR ' + String(e).slice(0, 160)))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 160)) })
  await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {})
  // Wait for live data (KPI strip populates once live-stats.json loads).
  await page.waitForSelector('[data-testid="home-kpi-strip"]', { timeout: 30000 }).catch(() => {})
  await page.waitForTimeout(4000)
  await page.screenshot({ path: `${OUT}/${LABEL}-${width}-home.png`, fullPage: true })
  // Capture the PilotLadder section alone.
  const ladder = page.locator('[data-testid="pilot-ladder"]')
  if (await ladder.count()) {
    await ladder.scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(600)
    await ladder.screenshot({ path: `${OUT}/${LABEL}-${width}-piloladder.png` })
  }
  const capture = page.locator('[data-testid="methane-capture"]')
  if (await capture.count()) {
    await capture.scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(600)
    await capture.screenshot({ path: `${OUT}/${LABEL}-${width}-methane.png` })
  }
  console.log(`[${width}px] saved screenshots; errors: ${errors.length ? errors.join(' | ') : 0}`)
  await ctx.close()
}
await browser.close()
