import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { browser } from '../qa/browser.mjs'

const bundle=await build({
  stdin:{contents:`
    export { storySound } from '../../src/library/stories'
    export { prepareExchange } from '../../src/game/exchange'
    export { personalSequence } from '../russian-comedy/personal'
    export { Foley } from '../foley'
    export { excerpt } from '../foley/score'
    export { isVoice } from '../foley/instruments'
    export { shows } from './rehearsal'
  `,resolveDir:fileURLToPath(new URL('.',import.meta.url)),loader:'ts'},
  define:{'import.meta.env.BASE_URL':'"/"'},
  bundle:true,format:'iife',globalName:'stage',minify:true,write:false,
})
const driver=await browser()
try{
  const page=await driver.newPage()
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(async()=>{
    const Native=window.AudioContext
    const rate=48000, seed=42
    const stats={count:0,peak:0,tail:0,muted:0}
    async function listen(id,ms,play,on=true){
      const frames=Math.round(ms*rate/1000)
      const ctx=new OfflineAudioContext(2,frames+Math.round(.12*rate),rate)
      window.AudioContext=function(){return ctx}
      const f=new stage.Foley()
      f.configure(true,1)
      f.unlock()
      play(f)
      const data=await ctx.startRendering()
      f.dispose()
      let peak=0,tail=0
      for(const side of [0,1]){
        const samples=data.getChannelData(side)
        for(let i=0;i<samples.length;i++){
          const x=Math.abs(samples[i])
          peak=Math.max(x,peak)
          if(i>=frames)tail=Math.max(x,tail)
        }
      }
      if(on&&!(peak>.005&&tail<.00001))throw Error([id,peak,tail].join(' '))
      if(!on)stats.muted=Math.max(peak,stats.muted)
      stats.peak=Math.max(stats.peak,peak)
      stats.tail=Math.max(stats.tail,tail)
      stats.count++
    }
    try{
      for(const show of stage.shows(seed,'board')){
        const {name,era,cast,id,ms}=show
        const act={name,era,cast,seed,returning:false}
        const start=stage.prepareExchange(act,seed+2,p=>p)
        const end=stage.prepareExchange({...act,returning:true},seed+17,p=>p)
        const saved=stage.personalSequence(name,era,false)
        const program=stage.personalSequence(name,era)
        const cut=stage.storySound(saved,seed,cast,true)
        const full=stage.storySound(program,seed,cast,true)
        const mime=stage.storySound(program,seed,cast,false)
        const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
        if(!same(start.score.hits,full.hits)||!same(end.score.hits,full.hits))throw Error(id+' seed')
        if(!same(mime.hits,full.hits.filter(h=>!stage.isVoice(h.sound))))throw Error(id+' mime')
        if(!same(cut.hits,stage.excerpt(full,0,saved.duration).hits))throw Error(id+' cut')
        if(start.duration!==saved.duration||end.duration+start.duration!==ms)throw Error(id+' clock')
        for(const [i,b] of start.beats.entries()){
          const score=stage.excerpt(i===2?end.score:start.score,b.start,b.duration,-.53)
          await listen(id,b.duration,f=>f.line(score,i===1?1:-1))
        }
        await listen(id,saved.duration/1.5,f=>f.preview(cut,cast[0].role,saved.duration,seed,0,1.5))
        await listen(id,end.duration/1.5,f=>f.preview(full,cast[0].role,ms,seed,start.duration/ms,1.5))
        await listen(id,ms/1.5,f=>f.preview(mime,cast[0].role,ms,seed,0,1.5))
        await listen(id,60,f=>f.preview(show.mix(),cast[0].role,ms,seed,1,1),false)
        await listen(id,ms,f=>{f.configure(false,1);f.line(show.mix(),0)},false)
      }
    }finally{
      window.AudioContext=Native
    }
    return stats
  })
  console.log(process.env.RUCKUS_BROWSER||'chromium',driver.version(),result)
  assert.equal(result.count,8*192)
  assert.equal(result.muted,0)
  assert.ok(result.peak<.32&&result.tail<.00001)
}finally{
  await driver.close()
}
