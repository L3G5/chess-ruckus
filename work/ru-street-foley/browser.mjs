import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
const drivers = await import(process.env.FOLEY_DRIVER || '@playwright/test')

const directory = fileURLToPath(new URL('.',import.meta.url))
const program = await build({
  stdin:{contents:`
    export {Foley} from '../foley'
    export {scoreStreet} from './index'
    export {street} from '../ru-street'
  `,resolveDir:directory,loader:'ts'},
  bundle:true,format:'iife',globalName:'yard',minify:true,write:false,
})
const engine = drivers[process.argv[2] || 'chromium']
const browser = await engine.launch({executablePath:process.env.FOLEY_BROWSER})
try {
  const page = await browser.newPage()
  await page.addScriptTag({content:program.outputFiles[0].text})
  const result = await page.evaluate(async () => {
    const sampleRate=48000
    const scenes=[...yard.street.slap,...yard.street.mock]
    const Native=window.AudioContext
    let count=0, peak=0, tail=0, strongest=''
    try {
      async function rehearse(id,seed,voices,rate,from=0,active=1,enabled=true) {
        const end=Math.round((1-from)*3.6*sampleRate/rate)
        const ctx=new OfflineAudioContext(2,end+.5*sampleRate,sampleRate)
        window.AudioContext=function(){ return ctx }
        const player=new yard.Foley()
        player.configure(true,1)
        player.unlock()
        const partner=yard.street.slap.some(s=>s.id===id) ? {role:'p',name:'Nell'} : {role:'q',name:'Velvet'}
        const cast=[{role:'p',name:'Pip'},partner]
        const score=yard.scoreStreet(id,seed,3600,cast,voices)
        if(!enabled)player.configure(false,1)
        if(active===1)player.preview(score,'p',3600,seed,from,rate)
        else for(let i=0;i<active;i++)player.line(score,0)
        const output=await ctx.startRendering()
        count++
        player.dispose()
        let high=0, after=0, left=0, right=0
        for(let channel=0;channel<2;channel++){
          const data=output.getChannelData(channel)
          for(let i=0;i<data.length;i++){
            const v=Math.abs(data[i])
            high=Math.max(high,v)
            if(i>=end) after=Math.max(after,v)
            if(channel===0)left+=v*v
            else right+=v*v
          }
        }
        return {high,after,left,right}
      }
      for(const [i,scene] of scenes.entries()) for(const [voices,rate,from] of [
        [true,1,0],[false,1.5,0],[true,.5,.5],[true,.25,.6],
      ]) {
        const {high,after}=await rehearse(scene.id,i+42,voices,rate,from)
        if(!(high>.008 && after<.012))throw Error(scene.id+' '+rate+' '+from+' peak '+high+' tail '+after)
        if(high>peak)strongest=scene.id
        peak=Math.max(high,peak)
        tail=Math.max(after,tail)
      }
      const stress=await rehearse('drum',44,true,1,0,6)
      const muted=await rehearse('puppet',64,true,1,0,1,false)
      return {count,peak,strongest,tail,stress:stress.high,muted:muted.high}
    } finally {
      window.AudioContext=Native
    }
  })
  console.log(engine.name(),browser.version(),result)
  assert.ok(result.peak<.34 && result.stress>.55 && result.stress<.76)
  assert.equal(result.muted,0)
} finally {
  await browser.close()
}
