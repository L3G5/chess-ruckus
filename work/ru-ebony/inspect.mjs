import {execFileSync} from 'node:child_process'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {detail} from './detail.mjs'

const root=resolve('work/ru-ebony')
process.env.TMPDIR=root
const [edition='current',...jobs]=process.argv.slice(2)
if(!['current','original'].includes(edition))throw Error('Choose current or original')
const output=root+'/screens/'+edition
mkdirSync(output,{recursive:true})
const baseline=new Map()
if(edition==='original')for(const path of ['src/art/turning.ts','src/art/sculpt.ts']){
  baseline.set(resolve(path),execFileSync('git',['show','dd086243:'+path],{encoding:'utf8'}))
}
const server=await createServer({configFile:false,cacheDir:root+'/vite-'+edition+'-'+jobs[0],
  plugins:[{name:'comparison',enforce:'pre',load:id=>baseline.get(id)}],
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false},logLevel:'error'})
let b
try{
  await server.listen()
  b=await browser()
  const view=async (width,height,dpr=1)=>{
    const page=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:true,locale:'en-US'})
    page.on('pageerror',e=>{console.error('pageerror',e.message);process.exitCode=1})
    await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
    await page.goto(server.resolvedUrls.local[0]+'?lang=en')
    await page.waitForFunction(()=>window.game?.time>100&&!game.main.dirty)
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(async()=>(await import('/src/art/finish.ts')).woodMap().image.complete)
    const snap=async key=>{
      const name=width+'x'+dpr+'-'+key
      await page.screenshot({path:output+'/'+name+'.png'})
      console.log(name)
    }
    const begin=async (side='w',index=518,speed='reduced')=>{
      await page.evaluate(({side,index,speed})=>{
        const options={...game.options,players:'local',side,style:'court',index,
          variant:index===518?'standard':'chess960',turnBoard:false,sound:false,
          speed,frequency:'off',antics:speed!=='reduced'}
        game.begin(options)
        if(Math.abs(stage.yaw-(side==='w'?0:Math.PI))>1e-6)throw Error('seat mismatch')
      },{side,index,speed})
      await page.waitForFunction(()=>!game.main.dirty&&!game.main.busy)
    }

    if(jobs.includes('draw'))for(const side of ['w','b']){
      await begin(side)
      const stats=await page.evaluate(async()=>{
        const {canvas,renderer,scene,camera}=stage
        renderer.render(scene,camera)
        const {calls,triangles}=renderer.info.render
        const surface=document.createElement('canvas')
        surface.width=canvas.width
        surface.height=canvas.height
        const ctx=surface.getContext('2d',{willReadFrequently:true})
        ctx.drawImage(canvas,0,0)
        const ratio=renderer.getPixelRatio()
        // Sample the centers of the other 26 pieces to detect unintended changes.
        const samples=[]
        for(const {model} of stage.actors.values()){
          if(['q','b'].includes(model.piece.role))continue
          const {x,y}=stage.project(model.head.getWorldPosition(model.root.position.clone()))
          const p=ctx.getImageData(Math.round(x*ratio)-5,Math.round(y*ratio)-5,10,10)
          samples.push(...p.data)
        }
        const bytes=await crypto.subtle.digest('SHA-256',new Uint8Array(samples))
        return {calls,triangles,pixels:samples.length/4,digest:btoa(String.fromCharCode(...new Uint8Array(bytes)))}
      })
      console.log(JSON.stringify({width,dpr,side,...stats}))
    }

    if(jobs.includes('board')||jobs.includes('sweep')||jobs.includes('quick')){
      // The queen visits all eight files. The bishops cover both wings and the center.
      const indexes=jobs.includes('sweep')?[518,0,393,289,435,959,834,958]:jobs.includes('quick')?[518]:[518,0,959]
      for(const index of indexes)for(const seat of ['w','b']){
        await begin(seat,index)
        await snap('board-'+index+'-'+seat)
        const scores=await page.evaluate(detail)
        console.log(JSON.stringify({width,height,dpr,index,seat,scores}))
      }
    }

    if(jobs.includes('profiles')&&width>1000){
      await begin()
      for(const square of [2,3,58,59])for(const [yaw,angle] of [[0,.95],[.34,.35],[1.25,.22]]){
        await page.evaluate(({square,yaw,angle})=>{
          const {model}=Array.from(stage.actors.values()).find(a=>a.square===square)
          const spot=model.head.localToWorld(model.root.position.clone().set(0,.06,0))
          // Hold the carving still while inspecting the real WebGL stage.
          stage.closeup(spot,.79,angle,yaw)
          stage.renderer.render(stage.scene,stage.camera)
        },{square,yaw,angle})
        await snap('detail-'+square+'-'+yaw)
      }
      await page.evaluate(()=>stage.wide())
    }
    if(jobs.includes('play'))await (await import('./play.mjs')).play(page,begin,snap)
    await page.close()
  }
  if(!jobs.length)jobs.push('quick')
  if(!jobs.includes('desktop'))await view(390,844)
  if(!jobs.includes('phone'))await view(1366,768)
  if(jobs.includes('dpr'))await view(390,844,2)
}finally{
  await b?.close()
  await server.close()
}
