// Gallery stills and elapsed-time films use the same camera and clock as Replay.
import { execFileSync } from 'node:child_process'
import { insert } from './insert.mjs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-splash-zone')
process.env.TMPDIR=process.env.XDG_CACHE_HOME=process.env.XDG_CONFIG_HOME=folder+'/.cache'
for(const dir of ['screens','clips','.cache'])mkdirSync(folder+'/'+dir,{recursive:true})
const v=await createServer({plugins:[insert()],configFile:false,cacheDir:folder+'/vite-probe',server:{
  host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
await v.listen()
let b
try{
  b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
  const mobile=!process.env.DESKTOP
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:840},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1})
  p.on('pageerror',e=>console.error(e.stack))
  const url=v.resolvedUrls.local[0]
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.route(url+'splash-zone',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><canvas></canvas>'}))
  await p.goto(url+'splash-zone')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition}=await import('/work/chess/index.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const canvas=document.querySelector('canvas')
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='nxb-encore')
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,baseline,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,photos,initial}=window
      const large=/large|detail/.test(shot)
      const [w,h]=shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      if(shot.includes('photo')){
        for(const piece of initial[0].board){
          if(piece?.role!=='n'&&piece?.role!=='b')continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.color==='b'?'#b8dcff':'#eed4aa'
          g.fillRect(0,0,128,128)
          g.fillStyle='#241b35'
          g.font='112px sans-serif'
          g.fillText('☺',6,101)
          photos.set(piece.id,sample.toDataURL())
        }
      }
      canvas.style.cssText='width:'+w+'px;height:'+h+'px'
      reel.stage.resize()
      reel.load(clip,style,+seed)
      if(shot.includes('reverse')){
        reel.spec.cameraSide=1
        reel.facing+=Math.PI
        reel.angle=reel.facing
        reel.stage.poseView.yaw=reel.facing
      }
      reel.spec.slow=!shot.includes('quick')
      reel.lens=undefined
      reel.enlarge(large)
      await new Promise(r=>setTimeout(r,100))
      const movie=shot.includes('movie')
      const sheet=document.createElement('canvas')
      const times=marks??[.216,.267,.326,.393,.45,.51,.575,.621,.647,.749,.797,.847]
      const cols=large?3:4
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1
      const video=[]
      function margins(t){
        const projection=new Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
        const matrix=new Matrix4()
        let hat=false,cube=false,refill=false
        const check=m=>{
          if(!m.isMesh)return
          if(m.name==='Opera hat')hat=true
          if(m.name==='One ice cube')cube=true
          if(m.name==='One for the road')refill=true
          const v=matrix.multiplyMatrices(projection,m.matrixWorld).elements
          const p=m.geometry.attributes.position.array
          for(let i=0;i<p.length;i+=3){
            const x=p[i],y=p[i+1],z=p[i+2]
            const clipX=v[0]*x+v[4]*y+v[8]*z+v[12]
            const clipY=v[1]*x+v[5]*y+v[9]*z+v[13]
            const w=v[3]*x+v[7]*y+v[11]*z+v[15]
            min=Math.min(min,(1-Math.max(Math.abs(clipX),Math.abs(clipY))/w)/2)
          }
        }
        for(const actor of [reel.cast.lead,reel.cast.partner])stage.actors.get(actor.id)?.model.root.traverseVisible(check)
        stage.props.root.traverseVisible(check)
        if(!baseline&&t>=.19&&t<=.61&&!hat)throw Error('Missing hat at '+t)
        if(!baseline&&t>=.49&&t<=.61&&!cube)throw Error('Missing cube at '+t)
        if(t>=.749&&(hat||cube))throw Error('Late prop at '+t)
        if(!baseline&&t>=.81&&t<=.91&&!refill)throw Error('Missing small cube at '+t)
        if(t>=.96&&refill)throw Error('Late refill at '+t)
      }
      ctx.fillStyle='#132332'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='white'
      ctx.font='15px monospace'
      if(movie){
        const count=Math.ceil(reel.duration*.03)
        for(let i=0;i<=count;i++){
          const elapsed=i/count
          reel.draw(elapsed)
          margins(actionTime(elapsed,reel.spec.slow))
          video.push(canvas.toDataURL().split(',')[1])
        }
      }else for(const [i,t] of times.entries()){
        const x=(i%cols)*(w+1),y=Math.floor(i/cols)*(h+1)
        reel.draw(clockTime(t,reel.spec.slow))
        stage.sharpen()
        margins(t)
        ctx.drawImage(canvas,x,y,w,h)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      }
      if(!(min>0))throw Error('Frame clipped in '+shot+' '+style+' at '+min)
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,min}
    },{style,shot,seed,baseline:!!process.env.BASELINE,marks:process.env.MARKS?.split(',').map(Number)})
    const path=folder+(data.img?'/screens/':'/clips/')+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    console.log(path,data.video.length||12,data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
