import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root=resolve('work/ru-unfold'), out=root+'/screens'
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root
const server=await createServer({configFile:false,cacheDir:root+'/vite',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const jobs=process.argv.slice(2), prefix=process.env.LABEL??'sample'
let b
try {
  await server.listen()
  b=await browser()
  const page=await b.newPage({viewport:{width:1440,height:900},hasTouch:true,locale:'en-US'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await page.goto(server.resolvedUrls.local[0]+'?lang=en')
  await page.waitForFunction(()=>window.game?.time>100)
  if(jobs.includes('photo')){
    await page.keyboard.press('c')
    for(const seat of [0,1,2,5,6,7]){
      await page.locator('[data-seat="'+seat+'"]').tap()
      await page.locator('#photo').setInputFiles('public/art/rivals.webp')
      await page.locator('[data-do=crop]').tap()
    }
    await page.locator('[data-do=apply]').tap()
    console.log('photos',await page.evaluate(()=>[...game.photos.keys()]))
  }
  await page.keyboard.press('l')
  await page.locator('#preview').waitFor()
  await page.evaluate(()=>{window.v=game.menu.library;v.pause()})
  await page.keyboard.press('f')
  const scene=async(style,id,t,seed=42,orbit)=>{
    const models=await page.evaluate(({id,t,style,seed,orbit})=>{
      const clip=v.clips.find(c=>c.id===id)
      v.style=style
      document.querySelector('#try-style').value=style
      v.load(clip,undefined,seed)
      v.pause()
      v.seek(t)
      if(orbit)v.theatre.orbit(...orbit)
      return [...v.theatre.stage.actors.values()].map(({model:m})=>{
        const pos=s=>m.handAnchor(s).position.clone().setFromMatrixPosition(m.handAnchor(s).matrixWorld)
        return [m.piece.id,m.piece.role,!!m.photo,m.dress?.body.children.slice(1).map(o=>+o.scale.y.toFixed(3)),+pos(-1).distanceTo(pos(1)).toFixed(4)]
      })
    },{id,t,style,seed,orbit})
    await page.waitForTimeout(245)
    const tag=[prefix,page.viewportSize().width,style,id,Math.round(t*1000),seed].join('-')
    await page.screenshot({path:out+'/'+tag+'.png'})
    console.log(tag,JSON.stringify(models))
    if(jobs.includes('photo') && id==='b3')assert.ok(models[0][2])
    if(id==='b3' && models[0][3])assert.ok(Math.max(...models[0][3])<1.5)
  }
  if(jobs.includes('scan')){
    for(const style of ['modern','medieval']){
      const result=await page.evaluate(async({style,seed})=>{
        const {sequenceFor}=await import('/src/library/stories.ts')
        const t=v.theatre, s=t.stage, render=s.renderArranged, large=t.large
        const poses=[]
        // Skip rendering only for the geometric sweep, then restore the normal camera.
        t.large=false
        s.renderArranged=()=>{}
        try{
          for(const clip of v.clips){
            t.load(clip,style,seed,undefined,sequenceFor(clip,{...game.options,style},seed,undefined,seed))
            for(let i=1;i<40;i++){
              t.draw(i/40)
              for(const {model:m} of s.actors.values()){
                if(m.piece.role!=='r'||!m.root.visible||m.shell.scale.x<.48)continue
                m.root.updateMatrixWorld(true)
                const palm=side=>m.handAnchor(side).getWorldPosition(m.root.position.clone())
                poses.push([clip.id,i/40,m.piece.id,palm(-1).distanceTo(palm(1))])
              }
            }
          }
        }finally{s.renderArranged=render;t.large=large}
        return poses
      },{style,seed:42})
      writeFileSync(out+'/'+prefix+'-'+style+'.log',JSON.stringify(result))
      const close=result.filter(r=>r[3]<.075)
      console.log(style,result.length,'rook samples',close.length,'under .075',Math.min(...result.map(r=>r[3])))
      assert.ok(result.length>0)
      assert.deepEqual(close,[])
    }
  }
  if(jobs.includes('frames')){
    for(const style of ['modern','medieval','court','festival']){
      await scene(style,'b3',.525)
      await scene(style,'b3',.30,44)
      if(style!=='court'&&style!=='festival')await scene(style,'rival-brick-julep',.75,42,[.1,-.16,1.36])
    }
  }
  if(jobs.includes('mimes'))for(const style of ['modern','medieval','court','festival']){
    await scene(style,'f-mate-n',.425)
    await scene(style,'f-castle',.775)
    await scene(style,'f-castle',.6)
  }
  if(jobs.includes('phone')){
    await page.setViewportSize({width:390,height:844})
    for(const style of ['modern','medieval','court','festival']){
      await scene(style,'b3',.525)
      await scene(style,'b3',.30,44)
      if(style!=='court'&&style!=='festival')await scene(style,'rival-brick-julep',.75)
    }
  }
  for(const job of jobs.filter(j=>j.includes(','))){
    const [style,id,t,seed,dx,dy,zoom]=job.split(',')
    await scene(style,id,+t,+seed||42,dx?[+dx,+dy,+zoom]:undefined)
  }
  if(errors.length)throw Error(errors.join('\n'))
}finally{
  await b?.close()
  await server.close()
}
