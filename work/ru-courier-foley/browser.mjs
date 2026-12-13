import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { browser } from '../qa/browser.mjs'

const bundle=await build({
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

const engine=await browser()
try {
  const page=await engine.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(async ()=>{
    const rate=48000
    const Native=window.AudioContext
    const stats={clips:0,peak:0,tail:0,silenced:0,ratio:Infinity}
    async function check(id,ms,playing,pan,run){
      const end=Math.round(ms*rate/1000)
      const ctx=new OfflineAudioContext(2,end+.2*rate,rate)
      window.AudioContext=function(){return ctx}
      const foley=new stage.Foley()
      foley.configure(true,1)
      foley.unlock()
      run(foley)
      const buffer=await ctx.startRendering()
      foley.dispose()
      const energy=[0,0]
      let peak=0,tail=0
      for(const i of [0,1]){
        const data=buffer.getChannelData(i)
        for(let j=0;j<data.length;j++){
          const x=Math.abs(data[j])
          energy[i]+=x*x
          peak=Math.max(peak,x)
          if(j>=end)tail=Math.max(tail,x)
        }
      }
      if(playing&&!(peak>.006&&tail<.001))throw Error([id,peak,tail].join(' '))
      if(!playing) stats.silenced=Math.max(peak,stats.silenced)
      if(playing&&pan)stats.ratio=Math.min(stats.ratio,pan<0?energy[0]/energy[1]:energy[1]/energy[0])
      stats.peak=Math.max(peak,stats.peak)
      stats.tail=Math.max(tail,stats.tail)
      stats.clips++
    }
    try {
      const board=stage.shows(42,'board')
      for(const [idx,{id,ms,key,row,pair,beats}] of stage.shows().entries()) {
        const scene=stage.liveSequence(key,row)
        const last=beats[1].start/ms
        const seed=42+idx
        for(const [speed,from,voices,on] of [[1,0,true,true],[2,0,false,true],[1.5,last,true,true],[1,last,true,false],[1,1,true,true]]){
          await check(id,ms*(1-from)/speed,on&&from<1,0,foley=>{
            const score=stage.storySound(scene,seed,pair,voices)
            if(score.hits.some(h=>stage.isVoice(h.sound))!==voices)throw Error(id+' voices')
            if(!on)foley.configure(false,1)
            foley.preview(score,pair[0].role,ms,seed,from,speed)
          })
        }
        const {score,beats:lines}=stage.prepareExchange({key,row,cast:pair},42,p=>p)
        if(JSON.stringify(score.hits)!==JSON.stringify(board[idx].mix().hits))throw Error(id+' clock')
        for(const [i,{start,duration}] of lines.entries()){
          const pan=i?1:-1
          await check(id,duration,true,pan,foley=>foley.line(stage.excerpt(score,start,duration,-.55),pan))
        }
        await check(id,board[idx].ms,false,0,foley=>{
          foley.configure(true,1,{antics:false})
          foley.line(score,0)
        })
      }
    }finally{
      window.AudioContext=Native
    }
    return stats
  })
  console.log(process.env.RUCKUS_BROWSER||'chromium',engine.version(),result)
  assert.equal(result.silenced,0)
  assert.equal(result.clips,8*104)
  assert.ok(result.peak<.3 && result.ratio>1.1)
}finally{
  await engine.close()
}
