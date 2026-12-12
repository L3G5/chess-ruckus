import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { browser } from '../qa/browser.mjs'

// Keep the real mixer, preview seek and line dispatch. Substitute a native
// offline context so the exact same levels can be measured in three engines.
const bundle = await build({
  stdin:{contents:`
    export { storySound } from '../../src/library/stories'
    export { prepareExchange } from '../../src/game/exchange'
    export { liveSequence } from '../russian-comedy/stories'
    export { Foley } from '../foley'
    export { excerpt } from '../foley/score'
    export { isVoice } from '../foley/instruments'
    export { shows } from './rehearsal'
  `,resolveDir:fileURLToPath(new URL('.',import.meta.url)),loader:'ts'},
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
    const stats = {count:0,peak:0,tail:0,muted:0,ratio:Infinity,carryMs:0}
    async function render(id,ms,on,pan,play) {
      const end = Math.round(ms*rate/1000)
      const ctx = new OfflineAudioContext(2,end+.25*rate,rate)
      window.AudioContext = function(){return ctx}
      const foley = new stage.Foley()
      foley.configure(true,1)
      foley.unlock()
      play(foley)
      const buffer = await ctx.startRendering()
      foley.dispose()
      let peak = 0, tail = 0
      const energy = [0,0]
      for(const channel of [0,1]) {
        const data = buffer.getChannelData(channel)
        for(let j=0;j<data.length;j++) {
          const level = Math.abs(data[j])
          peak = Math.max(peak,level)
          energy[channel] += level*level
          if(j>=end){
            if(level>.001)stats.carryMs = Math.max(stats.carryMs,(j-end)*1000/rate)
            // A first-line footfall can ring into the reply, exactly as
            // in the full scene. The second line has to finish in silence.
            if(pan!==-1||j>=end+.15*rate)tail = Math.max(tail,level)
          }
        }
      }
      if(on&&!(peak>.006&&tail<.001))throw Error([id,peak,tail].join(' '))
      if(!on)stats.muted = Math.max(peak,stats.muted)
      if(on&&pan)stats.ratio = Math.min(stats.ratio,pan<0?energy[0]/energy[1]:energy[1]/energy[0])
      stats.peak = Math.max(peak,stats.peak)
      stats.tail = Math.max(tail,stats.tail)
      stats.count++
    }
    try {
      const board = stage.shows(42,'board')
      for(const [i,show] of stage.shows().entries()) {
        const {id,key,row,pair,ms,beats} = show
        const scene = stage.liveSequence(key,row)
        const last = beats[1].start/ms
        for(const [speed,from,voices,on] of [
          [1,0,true,true],[1.5,0,false,true],[.75,last,true,true],
          [1,last,true,false],[1,1,true,true],
        ]){
          const seed = 42+i
          await render(id,ms*(1-from)/speed,on&&from<1,0,foley=>{
            const score = stage.storySound(scene,seed,pair,voices)
            if(score.hits.some(h=>stage.isVoice(h.sound))!==voices)throw Error(id+' chatter')
            if(!on)foley.configure(false,1)
            foley.preview(score,pair[0].role,ms,seed,from,speed)
          })
        }
        const {score,beats:turns} = stage.prepareExchange({key,row,cast:pair},42,p=>p)
        if(JSON.stringify(score.hits)!==JSON.stringify(board[i].mix().hits))throw Error(id+' clock')
        for(const [line,{start,duration}] of turns.entries()) {
          const pan = line?1:-1
          await render(id,duration,true,pan,foley=>foley.line(stage.excerpt(score,start,duration,-.55),pan))
        }
        await render(id,board[i].ms,false,0,foley=>{
          foley.configure(true,1,{antics:false})
          foley.line(score,0)
        })
      }
    }finally{
      window.AudioContext = Native
    }
    return stats
  })
  console.log(process.env.RUCKUS_BROWSER||'chromium',driver.version(),results)
  assert.equal(results.muted,0)
  assert.equal(results.count,8*72)
  assert.ok(results.peak<.3 && results.ratio>1.12 && results.carryMs<150)
}finally{
  await driver.close()
}
