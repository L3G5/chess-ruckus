import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { browser } from '../qa/browser.mjs'

const bundle = await build({
  stdin: {
    contents: `
      export { Foley } from '../foley'
      export { reactionDuration } from '../choreography'
      export { ensembleTakes } from '../ru-ensemble'
      export { scoreEnsemble } from './index'
    `,
    resolveDir:fileURLToPath(new URL('.', import.meta.url)), loader:'ts',
  },
  bundle:true, format:'iife', write:false, globalName:'stage', minify:true,
})

const engine = await browser()
try {
  const page = await engine.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const report = await page.evaluate(async () => {
    const hz = 48000
    const Native = window.AudioContext
    const stats = {renders:0, loudest:0, tail:0, muted:0, difference:0, minPan:Infinity}
    try {
      for (const [take, {id,cues}] of stage.ensembleTakes.entries()) for (const mate of [false,true]) {
        const seed = 42 + take
        const base = stage.reactionDuration(mate ? 'mate' : 'check')
        async function play(mode, speed = 1, from = 0, pan = 0) {
          const ms = mode === 'fast' ? .71 * base : base
          const length = Math.round(hz * ms * (1 - from) / (speed * 1000))
          const ctx = new OfflineAudioContext(2, length + .32 * hz, hz)
          window.AudioContext = function () { return ctx }
          const f = new stage.Foley()
          f.configure(true, 1, {antics:mode !== 'quiet'})
          f.unlock()
          if (mode === 'mute') f.configure(false, 1)
          const score = stage.scoreEnsemble(take, mate, seed, ms)
          if (mode === 'preview' || mode === 'mute') f.preview(score, 'k', ms, seed, from, speed)
          else f.line(score, pan)
          const clip = await ctx.startRendering()
          f.dispose()
          const channels = [clip.getChannelData(0), clip.getChannelData(1)]
          const energy = [0,0]
          let peak = 0
          for (const [side,data] of channels.entries()) {
            for (let i = 0; i < data.length; i++) {
              const x = Math.abs(data[i])
              peak = Math.max(peak,x)
              if (i >= length) stats.tail = Math.max(stats.tail,x)
              energy[side] += x * x
            }
          }
          if (mode === 'quiet' || mode === 'mute' || from === 1) stats.muted = Math.max(stats.muted,peak)
          else if (!(peak > .018)) throw Error([id,mode,speed,from,peak].join(' '))
          if (pan) stats.minPan = Math.min(stats.minPan, pan > 0 ? energy[1]/energy[0] : energy[0]/energy[1])
          stats.loudest = Math.max(stats.loudest,peak)
          stats.renders++
          return channels
        }
        const board = await play('live')
        const preview = await play('preview')
        for (const [side,data] of board.entries()) {
          for (let i = 0; i < data.length; i++)
            stats.difference = Math.max(stats.difference,Math.abs(data[i] - preview[side][i]))
        }
        await play('fast',1,0,-.72)
        await play('fast',1,0,.72)
        await play('preview',.25)
        await play('preview',.5,cues[1] - .03)
        await play('preview',1.5,cues[2] - .09)
        await play('preview',2)
        await play('preview',1,1)
        await play('quiet')
        await play('mute')
      }
    } finally {
      window.AudioContext = Native
    }
    return stats
  })
  console.log(process.env.RUCKUS_BROWSER || 'chromium',engine.version(),report)
  assert.equal(report.renders,110)
  assert.equal(report.muted,0)
  assert.ok(report.loudest < .25 && report.tail < .01 && report.minPan > 1.1)
  assert.ok(report.difference < .0001)
} finally {
  await engine.close()
}
