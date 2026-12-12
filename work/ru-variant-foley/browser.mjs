import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { browser } from '../qa/browser.mjs'

// Exercise the native Web Audio path, including the library's scene dispatch,
// variable playback rate and position. Render into memory for measurement.
const bundle = await build({
  stdin:{contents:`
    export { storySound } from '../../src/library/stories'
    export { Foley } from '../foley'
    export { isVoice } from '../foley/instruments'
    export { variantSequence } from '../russian-comedy/variants'
    export { shows } from './rehearsal'
  `, resolveDir:fileURLToPath(new URL('.',import.meta.url)),loader:'ts'},
  define:{'import.meta.env.BASE_URL':'"/"'},
  bundle:true,format:'iife',globalName:'stage',minify:true,write:false,
})
const driver = await browser()
try {
  const page = await driver.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const results = await page.evaluate(async ()=>{
    const Native = window.AudioContext
    const rate = 48000
    const stats = {count:0,peak:0,tail:0,muted:0,after:0}
    try {
      for(const [i,show] of stage.shows(42).entries()) {
        const {id,pair,ms}=show
        const schedule=stage.variantSequence(id)
        const last=schedule.beats.at(-1).start/ms
        for(const [pace,from,voices,on] of [
          [1,0,true,true],[1.5,0,false,true],[.5,last,true,true],[.25,last,false,true],
          [1,last,true,false],[1,1,true,true],
        ]){
          const seed=42+i
          const end=Math.round(ms/1000*rate*(1-from)/pace)
          const ctx=new OfflineAudioContext(2,end+.25*rate,rate)
          window.AudioContext=function(){return ctx}
          const foley=new stage.Foley()
          foley.configure(true,1)
          foley.unlock()
          const score=stage.storySound(schedule,seed,pair,voices)
          if(score.hits.some(h=>stage.isVoice(h.sound))!==voices)throw Error(id+' chatter')
          if(!on)foley.configure(false,1)
          foley.preview(score,pair[0].role,ms,seed,from,pace)
          const buffer=await ctx.startRendering()
          foley.dispose()
          let peak=0,tail=0
          for(const channel of [0,1]) {
            const data=buffer.getChannelData(channel)
            for(let j=0;j<data.length;j++) {
              const level=Math.abs(data[j])
              peak=Math.max(peak,level)
              if(j>=end)tail=Math.max(tail,level)
            }
          }
          if(on&&from<1&&!(peak>.008&&tail<.01))throw Error([id,pace,from,peak,tail].join(' '))
          if(!on)stats.muted=Math.max(peak,stats.muted)
          if(from===1)stats.after=Math.max(peak,stats.after)
          stats.peak=Math.max(peak,stats.peak)
          stats.tail=Math.max(tail,stats.tail)
          stats.count++
        }
      }
    }finally{
      window.AudioContext=Native
    }
    return stats
  })
  console.log(process.env.RUCKUS_BROWSER || 'chromium',driver.version(),results)
  assert.equal(results.muted,0)
  assert.equal(results.after,0)
  assert.equal(results.count,72)
  assert.ok(results.peak<.3)
}finally{
  await driver.close()
}
