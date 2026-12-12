/** Headless contact sheets. Start Vite first, or set REVIEW_URL. */
import { chromium } from '@playwright/test'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const options = process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}
const root = new URL('frames/', import.meta.url)
if (!existsSync(root)) mkdirSync(root, {recursive: true})
const browser = await chromium.launch({ headless: true, ...options })
try {
  const page = await browser.newPage({viewport:{width:1612,height:1050}})
  page.on('pageerror', error => console.error(error))
  const groups = process.argv.slice(2)
  if (!groups.length) groups.push('reactions', 'specials', 'ensemble')
  for (const group of groups) {
    const url = new URL('/work/choreography/review/', process.env.REVIEW_URL || 'http://127.0.0.1:5173')
    const [set, el = '54', dir = '90', seed = '43', style = 'court'] = group.split(',')
    url.search = new URLSearchParams({ set, el, dir, seed, style }).toString()
    await page.goto(url.href)
    await page.waitForSelector('body[data-ready=yes]', {timeout: 18000})
    const name = group.replace(/[^a-zA-Z0-9-]/g, '_') + '.png'
    const path = fileURLToPath(new URL(name, root))
    await page.screenshot({path, fullPage:true})
    console.log(path)
  }
} finally {
  await browser.close()
}
