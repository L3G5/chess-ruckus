import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { mkdirSync,writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const root=resolve('work/ru-carriage')
process.env.TMPDIR=root+'/.cache'
mkdirSync(process.env.TMPDIR,{recursive:true})
mkdirSync(root+'/screens',{recursive:true})

export async function run(fn,phone=true) {
  const srv=await createServer({configFile:false,cacheDir:root+'/vite-probe',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
  let b
  try{
    await srv.listen()
    const url=srv.resolvedUrls.local[0]
    b=await browser(['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:840},locale:'en-US',isMobile:phone,hasTouch:phone,deviceScaleFactor:1})
    p.setDefaultTimeout(40000)
    p.on('pageerror',e=>console.log('error',e.stack))
    p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,240))})
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?lang=en')
    await p.waitForFunction(()=>window.game?.time>100)
    await p.evaluate(async phone=>{
      await document.fonts.ready
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      window.lab=await import('/work/critic-cuts/study.js')
      const {Theatre}=await import('/src/library/theatre.ts')
      const {availableClips}=await import('/src/library/catalogue.ts')
      window.timing=await import('/work/choreography/timing.ts')
      window.measure=await import('/work/critic-cuts/clearance.js')
      window.motion=await import('/work/choreography/motion.ts')
      window.clip=availableClips(game.options).find(c=>c.id==='nxq')
      const c=document.createElement('canvas')
      c.style.cssText='position:fixed;top:0;left:0;background:#44281d;z-index:9999999;'+(phone?'width:340px;height:201px':'width:632px;height:326px')
      document.body.append(c)
      window.reel=new Theatre(c,'court',game.match.initial,new Map())
      reel.stage.resize()
    },phone)
    await fn(p)
  }finally{
    await b?.close()
    await srv.close()
  }
}

export async function reelFrames(p,style,seed,tag,marks,{zoom=false,crowded=false,reverse=false}={}){
  const prefix=root+'/screens/'+tag+'-'+style
  const frames=await p.evaluate(async({style,seed,marks,zoom,crowded,reverse})=>{
    reel.load(clip,style,seed)
    if(reel.spec.photo)await new Promise(resolve=>setTimeout(resolve,100))
    reel.spec.crowded=crowded
    if(reverse){
      reel.spec.cameraSide=1
      reel.facing+=Math.PI
      reel.angle=reel.facing
      reel.stage.poseView.yaw=reel.facing
    }
    if(zoom)reel.enlarge(true)
    else reel.enlarge(false)
    const matchSeed=[0,1,2,3,4,5,6,7].find(s=>motion.mirror(s)===reel.spec.cameraSide)
    const frames=marks.map(t=>{
      reel.draw(timing.clockTime(t,true))
      const st=reel.stage
      st.sharpen()
      st.scene.updateMatrixWorld(true)
      const gap=t>.32&&t<.46?measure.gap(st,matchSeed,reel.cast):{}
      const img=st.renderer.domElement.toDataURL()
      return {img,t,gap}
    })
    return frames
  },{style,seed,marks,zoom,crowded,reverse})
  for(let i=0;i<frames.length;i++)writeFileSync(prefix+'-'+i+'.png',Buffer.from(frames[i].img.split(',')[1],'base64'))
  const across=marks.length%3===0?3:4
  execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',prefix+'-%d.png','-vf','scale=400:-1,tile='+across+'x'+(Math.ceil(marks.length/across))+':padding=2:margin=1','-frames:v','1',prefix+'.png'])
  console.log(tag,style,frames.filter(f=>f.gap.all!==undefined).map(f=>[f.t,f.gap.all,f.gap.palm]))
}

if(process.argv[1].endsWith('/review.mjs'))await run(async p=>{
  const marks=process.env.MARKS?.split(" ").map(Number)??[.15,.26,.33,.36,.413,.45,.487,.505,.54,.58,.612,.65,.7,.749,.82,.904]
  for(const set of process.argv.slice(2))await reelFrames(p,set,41,process.env.TAG||'rough',marks,{zoom:!!process.env.ZOOM,crowded:!!process.env.CROWD,reverse:!!process.env.REVERSE})
},!process.env.DESKTOP)
