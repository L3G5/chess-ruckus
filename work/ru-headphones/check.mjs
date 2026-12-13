// Compare both views at actual playing size, plus one enlarged exchange in the library.
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const root=resolve('work/ru-headphones'),label=process.argv[2]||'current'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const out=root+'/screens/'+engine+'-'+label
mkdirSync(out,{recursive:true})
const server=await createServer({configFile:false,cacheDir:root+'/vite-'+engine,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const errors=[]
let session
try{
  await server.listen()
  session=await browser()
  const p=await session.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'ru-RU'})
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|shader error/i.test(m.text()))errors.push(m.text())})
  p.setDefaultTimeout(60000)
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>window.game?.time>100)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all(['skyline','woods'].map(name=>{
      const img=new Image()
      img.src='/art/'+name+'.webp'
      return img.decode()
    }))
    game.begin({...game.options,players:'local',side:'w',style:'modern',variant:'standard',
       turnBoard:false,sound:false,speed:'reduced',frequency:'off'},new Map())
  })
  for(const [width,height] of [[390,844],[320,625],[1366,808]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(220)
    for(const seat of ['w','b']){
      await p.evaluate(seat=>{
        const s=game.main.stage
        s.orient(seat==='w'?0:Math.PI)
        game.main.invalidate()
      },seat)
      await p.waitForFunction(()=>!game.main.dirty)
      const marks=await p.evaluate(()=>{
        const s=game.main.stage, c=s.renderer.domElement, crop=document.createElement('canvas')
        const ctx=crop.getContext('2d',{willReadFrequently:true})
        crop.width=s.width; crop.height=s.height
        ctx.drawImage(c,0,0,s.width,s.height)
        const size=5
        const samples=[]
        for(const {model} of s.actors.values())if(model.piece.role==='b'){
          // Sample the projected seam on the top section of the band. The dark hair
          // immediately in front provides a local reference in the same lighting.
          const point=(x,y,z)=>s.project(model.head.localToWorld(s.camera.position.clone().set(x,y,z)))
          const line=(y,z)=>Array.from({length:size*2+1},(_,i)=>{
            const a=(i-size)*.16
            const v=point(.174*Math.sin(a),.009+y*Math.cos(a),z)
            const [r,g,b]=ctx.getImageData(Math.floor(v.x),Math.floor(v.y),1,1).data
            return .213*r+.715*g+.072*b
          })
          const mean=arr=>Math.round(arr.reduce((a,b)=>a+b)/arr.length)
          const band=mean(line(.224,-.029)),hair=mean(line(.175,.066))
          samples.push({id:model.piece.id,band,hair,delta:band-hair})
        }
        if(s.renderer.getContext().getError()!==0)throw Error('Unexpected WebGL error')
        return {samples,calls:s.renderer.info.render.calls,triangles:s.renderer.info.render.triangles}
      })
      assert.equal(marks.samples.length,4)
      if(label!=='original')for(const sample of marks.samples){
        const threshold=sample.id.endsWith('8')?38:18
        assert.ok(sample.delta>=threshold, `${sample.id} at ${width} from ${seat} lost the band against the hair (${sample.delta})`)
      }
      console.log(width,seat,marks.calls,marks.triangles,marks.samples.map(m=>m.id+' '+m.band+'/'+m.hair+' ('+m.delta+')').join('  '))
      await p.screenshot({path:out+'/'+width+'-'+seat+'.png'})
    }
  }
  await p.keyboard.press('l')
  await p.locator('#preview').waitFor()
  await p.evaluate(()=>{window.v=game.menu.library;v.pause();v.enlarge(true)})
  for(const [clip,t,yaw,tilt,amt] of [['bxb',.46,.04,-.09,1.32],['b3',.68,.74,-.19,1.4],['bxb',.5,2.8,.13,1.45]]){
    await p.evaluate(({clip,t,yaw,tilt,amt})=>{
      v.style='modern'
      document.querySelector('#try-style').value='modern'
      v.load(v.clips.find(c=>c.id===clip),undefined,42)
      v.pause()
      v.seek(t)
      v.theatre.orbit(yaw,tilt,amt)
    },{clip,t,yaw,tilt,amt})
    await p.waitForTimeout(260)
    await p.screenshot({path:out+'/'+clip+'-'+yaw+'.png',clip:{x:164,y:103,width:1040,height:455}})
  }
  assert.deepEqual(errors,[])
}finally{await session?.close();await server.close()}
