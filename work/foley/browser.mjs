// Run from the project root with node work/foley/browser.mjs.
// Uses the project's Playwright and the esbuild already installed by Vite.
import assert from 'node:assert/strict'
import { build } from 'esbuild'

const drivers = await import(process.env.FOLEY_DRIVER || '@playwright/test')
const browserName = process.argv[2] || 'chromium'
const bundle = await build({
  entryPoints: ['work/foley/index.ts'], bundle: true, format: 'iife',
  globalName: 'sound', minify: true, write: false,
})

const browser = await drivers[browserName].launch({ executablePath: process.env.FOLEY_BROWSER })
try {
  const tab = await browser.newPage()
  const errors = []
  tab.on('pageerror', error => errors.push(error.message))
  await tab.setContent('<button>Play</button>')
  await tab.addScriptTag({ content: bundle.outputFiles[0].text })
  const levels = await tab.evaluate(async () => {
    const Native = window.AudioContext
    const result = {}
    for (const run of ['full','half','overlap','stress','stop','muted']) {
      // Use a real native Web Audio graph without needing an output device.
      const ctx = new OfflineAudioContext(2, 2 * 48000, 48000)
      window.AudioContext = function () { return ctx }
      const f = new sound.Foley()
      f.configure(true, run === 'half' ? .5 : 1)
      f.unlock()
      if (run === 'muted') f.configure(false, 1)
      const rook = { role:'r', seed:7481, variant:2, distance:3 }
      f.move(rook, 856, -.9)
      if (run === 'stress') for (let i = 0; i < 5; i++) f.move(rook, 856, -.9)
      if (run === 'overlap') {
        f.move({ role:'n', captured:'n', seed:867, distance:2.23 }, 963, .65)
        f.cue('parcel', 'n', .6)
        f.cue('talk', 'b', -.8)
        f.cue('check', 'k', .35)
      }
      if (run === 'stop') {
        f.cue('place', 'r')
        f.stop()
      }
      const clip = await ctx.startRendering()
      const peak = data => data.reduce((x, y) => Math.max(x, Math.abs(y)), 0)
      const left = clip.getChannelData(0), right = clip.getChannelData(1)
      result[run] = {
        peak: Math.max(peak(left), peak(right)),
        after20ms: Math.max(peak(left.subarray(960)), peak(right.subarray(960))),
        ratio: run === 'full' ? peak(left) / peak(right) : null,
      }
      f.dispose()
    }
    window.AudioContext = Native
    return result
  })
  console.log(browserName, browser.version(), levels)
  assert.ok(levels.full.ratio > 2 && levels.full.peak > .15)
  assert.ok(Math.abs(levels.half.peak / levels.full.peak - .5) < .02)
  assert.ok(levels.stress.peak > .63 && levels.stress.peak < .76)
  assert.ok(levels.overlap.peak > .12 && levels.overlap.peak < .76)
  assert.equal(levels.muted.peak, 0)
  assert.equal(levels.stop.after20ms, 0)

  // Exercise real gesture resumption after the page loses output.
  await tab.evaluate(() => {
    const Native = window.AudioContext
    window.created = 0
    window.AudioContext = function () {
      window.created++
      return window.ctx = new Native()
    }
    const f = window.gameAudio = new sound.Foley()
    f.cue('ui')
    document.querySelector('button').onclick = () => {
      f.unlock()
      f.cue('select', 'q')
    }
  })
  assert.equal(await tab.evaluate(() => window.created), 0)
  await tab.click('button')
  await tab.waitForFunction(() => window.ctx.state === 'running')
  await tab.evaluate(() => window.ctx.suspend())
  await tab.click('button')
  await tab.waitForFunction(() => window.ctx.state === 'running')
  await tab.evaluate(() => window.gameAudio.dispose())
  await tab.waitForFunction(() => window.ctx.state === 'closed')
  await tab.click('button')
  assert.equal(await tab.evaluate(() => window.created), 1)
  assert.deepEqual(errors, [])
  console.log('Gesture, resume, volume, stop, mute, polyphony and disposal passed')
} finally {
  await browser.close()
}
