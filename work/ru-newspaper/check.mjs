import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { browser } from '../qa/browser.mjs'

const folder=resolve('work/ru-newspaper')
const screens=folder+'/screens'
mkdirSync(screens,{recursive:true})
process.env.TMPDIR=folder
const server=await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
const styles=(process.env.STYLES||'modern,medieval,court,festival').split(',')
const widths=(process.env.WIDTHS||'1440,390').split(',').map(Number)
const times=(process.env.FRAMES||'3.18,3.44,0.612,4.5,5.45,0.975').split(',').map(Number)
const seed=Number(process.env.SEED||42)
const steps=Number(process.env.STEPS??100)
const photo=!!process.env.PHOTO
const profile=!!process.env.PROFILE
let b
try{
  await server.listen()
  b=await browser()
  const p=await b.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  p.setDefaultTimeout(30000)
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(server.resolvedUrls.local[0]+'?lang=en')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.keyboard.press('l')
  await p.locator('#preview').waitFor()
  await p.evaluate(async()=>{
    window.v=game.menu.library
    v.pause()
    window.clip=v.clips.find(c=>c.id==='v-postcard-bishop')
    window.atLine=(await import('/work/russian-comedy/stories.ts')).atLine
  })
  await p.keyboard.press('f')
  for(const width of widths){
    await p.setViewportSize({width,height:width<500?844:900})
    await p.waitForTimeout(250)
    for(const style of styles){
      await p.evaluate(({style,seed,photo})=>{
        v.style=style
        document.querySelector('#try-style').value=style
        v.load(clip,undefined,seed)
        v.pause()
        for(const {model} of v.theatre.stage.actors.values()){
          if(photo&&model.piece.role==='b')model.setPhoto('/art/rivals.webp')
        }
      },{style,seed,photo})
      if(steps){
        const summary=await p.evaluate(async steps=>{
          const {measure}=await import('/work/ru-newspaper/measure.mjs')
          const {frame,result}=measure()
          const {stage,sequence}=v.theatre
          const models=[...stage.actors.values()].map(actor=>actor.model)
          const bishop=models.find(m=>m.piece.role==='b'),king=models.find(m=>m.piece.role==='k')
          const render=stage.renderArranged
          stage.renderArranged=()=>{}
          try{
            for(let i=0;i<=steps*6;i++){
              v.theatre.draw(atLine(sequence,i/steps))
              frame(i/steps,bishop,king,v.theatre.stories.special.root)
            }
          }finally{stage.renderArranged=render}
          return result()
        },steps)
        console.log(width,style,seed,JSON.stringify(summary))
        if(Object.keys(summary.problems).length)process.exitCode=1
      }
      if(process.env.MEASURE_ONLY)continue
      if(profile)await p.evaluate(()=>v.theatre.orbit(-.84,-.16,1.18))
      for(const t of times){
        await p.evaluate(t=>{
          v.seek(t<1?t:atLine(v.theatre.sequence,t))
        },t)
        await p.waitForTimeout(220)
        const tag=[photo&&'photo',profile&&'profile',width,style,seed,t].filter(v=>v!==false).join('-')
        await p.screenshot({path:screens+'/'+tag+'.png'})
        console.log(tag)
      }
    }
  }
}finally{await b?.close();await server.close()}
