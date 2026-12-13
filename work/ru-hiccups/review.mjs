import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { mkdirSync,writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

export const root=resolve('work/ru-hiccups')
process.env.TMPDIR=root+'/.cache'
process.env.XDG_CACHE_HOME=process.env.TMPDIR
mkdirSync(process.env.TMPDIR,{recursive:true})
mkdirSync(root+'/screens',{recursive:true})

export async function run(fn,phone=true) {
  const srv=await createServer({configFile:false,cacheDir:root+'/vite-probe',optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
  let b
  try{
    await srv.listen()
    const url=srv.resolvedUrls.local[0]
    b=await browser(['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
    const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1280,height:840},locale:'ru-RU',isMobile:phone,hasTouch:phone,deviceScaleFactor:1})
    p.setDefaultTimeout(40000)
    p.on('pageerror',e=>console.log('error',e.stack))
    p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,240))})
    await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
    await p.goto(url+'?lang=ru')
    await p.waitForFunction(()=>window.game?.time>100)
    await p.evaluate(async phone=>{
      await document.fonts.ready
      Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
      window.lab=await import('/work/critic-cuts/study.js')
      const {Theatre}=await import('/src/library/theatre.ts')
      const {availableClips}=await import('/src/library/catalogue.ts')
      window.timing=await import('/work/choreography/timing.ts')
      window.clip=availableClips(game.options).find(c=>c.id==='bxn')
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
export function sheet(prefix,count,width=362,across=4){
  execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',prefix+'-%d.png','-vf','scale='+width+':-1,tile='+across+'x'+(Math.ceil(count/across))+':padding=2:margin=1','-frames:v','1',prefix+'.png'])
}
export async function frames(p,style,seed,tag,marks,{zoom=false,crowded=false,reverse=false,photo=false}={}){
  const prefix=root+'/screens/'+tag+'-'+style
  const images=await p.evaluate(async({style,seed,marks,zoom,crowded,reverse,photo})=>{
    if(photo){
      const {mockPhotos}=await import('/work/ru-hiccups/photos.js')
      reel.photos=mockPhotos(game.match.initial[0])
    }
    reel.load(clip,style,seed)
    if(reel.spec.photo)await new Promise(resolve=>setTimeout(resolve,100))
    reel.spec.crowded=crowded
    if(reverse){
      reel.spec.cameraSide=1
      reel.facing+=Math.PI
      reel.angle=reel.facing
      reel.stage.poseView.yaw=reel.facing
    }
    reel.enlarge(zoom)
    return marks.map(t=>{
      reel.draw(timing.clockTime(t,true))
      reel.stage.sharpen()
      return reel.stage.renderer.domElement.toDataURL()
    })
  },{style,seed,marks,zoom,crowded,reverse,photo})
  for(let i=0;i<images.length;i++)writeFileSync(prefix+'-'+i+'.png',Buffer.from(images[i].split(',')[1],'base64'))
  sheet(prefix,marks.length)
  console.log(tag,style)
}
if(process.argv[1].endsWith('/review.mjs'))await run(async p=>{
  const marks=process.env.MARKS?.split(" ").map(Number)??[.15,.222,.33,.412,.454,.5,.555,.58,.615,.647,.695,.749,.799,.839,.875,.921]
  for(const set of process.argv.slice(2))await frames(p,set,Number(process.env.TAKE||42),process.env.TAG||'rough',marks,{zoom:!!process.env.ZOOM,crowded:!!process.env.CROWD,reverse:!!process.env.REVERSE,photo:!!process.env.PHOTO})
},!process.env.DESKTOP)
