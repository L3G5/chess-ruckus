// Gallery stills and elapsed-time films use the same camera and clock as Replay.
import { execFileSync } from 'node:child_process'
import { insert } from './insert.mjs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-perfume')
process.env.TMPDIR=process.env.XDG_CACHE_HOME=process.env.XDG_CONFIG_HOME=folder+'/.cache'
for(const dir of ['screens','.cache'])mkdirSync(folder+'/'+dir,{recursive:true})
const v=await createServer({plugins:[insert()],configFile:false,cacheDir:folder+'/vite-webgl',optimizeDeps:{entries:['index.html']},server:{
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
  await p.route(url+'perfume',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><canvas></canvas>'}))
  await p.goto(url+'perfume')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition}=await import('/work/chess/index.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const canvas=document.querySelector('canvas')
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='qxn-encore')
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,baseline})=>{
      const {reel,clip,canvas,clockTime,actionTime,photos,initial}=window
      const large=/large|detail/.test(shot)
      const [w,h]=shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      if(shot.includes('photo')){
        for(const piece of initial[0].board){
          if(!piece||!['q','n'].includes(piece.role))continue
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
      reel.enlarge(large)
      await new Promise(r=>setTimeout(r,100))
      const movie=shot.includes('movie')
      const sheet=document.createElement('canvas')
      const times=shot.includes('chase')?[.499,.521,.538,.562,.58,.6,.618,.635,.655,.671,.706,.726]:[.155,.255,.333,.393,.437,.476,.5,.535,.57,.622,.683,.844]
      const cols=large?3:4
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,edge=''
      const video=[]
      function margins(t){
        const projection=new Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
        const matrix=new Matrix4()
        let vial=false,pump=false
        const check=m=>{
          if(!m.isMesh)return
          if(m.name==='Bottle')vial=true
          if(m.name==='Bulb')pump=true
          const v=matrix.multiplyMatrices(projection,m.matrixWorld).elements
          const p=m.geometry.attributes.position.array
          for(let i=0;i<p.length;i+=3){
            const x=p[i],y=p[i+1],z=p[i+2]
            const clipX=v[0]*x+v[4]*y+v[8]*z+v[12]
            const clipY=v[1]*x+v[5]*y+v[9]*z+v[13]
            const w=v[3]*x+v[7]*y+v[11]*z+v[15]
            const margin=(1-Math.max(Math.abs(clipX),Math.abs(clipY))/w)/2
            if(margin<min){
              min=margin
              edge=[m.name||m.parent?.name||'actor',t,+(clipX/w).toFixed(3),+(clipY/w).toFixed(3)].join(' ')
            }
          }
        }
        for(const actor of [reel.cast.lead,reel.cast.partner])stage.actors.get(actor.id)?.model.root.traverseVisible(check)
        stage.props.root.traverseVisible(check)
        if(!baseline&&t>=.24&&t<=.62&&!(vial&&pump))throw Error('Missing prop at '+t)
        if(t>=.735&&(vial||pump))throw Error('Late prop at '+t)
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
      if(!(min>0))throw Error('Frame clipped in '+shot+' '+style+' at '+min+' '+edge)
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,min,edge}
    },{style,shot,seed,baseline:!!process.env.BASELINE})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    console.log(path,data.video.length||12,data.min.toFixed(5),data.edge)
  }
}finally{
  await b?.close()
  await v.close()
}
