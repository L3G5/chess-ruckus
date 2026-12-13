import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-pickles')
process.env.TMPDIR=process.env.XDG_CACHE_HOME=process.env.XDG_CONFIG_HOME=folder+'/.cache'
for(const dir of ['screens','.cache'])mkdirSync(folder+'/'+dir,{recursive:true})
const v=await createServer({configFile:false,cacheDir:folder+'/vite-probe',server:{
  host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'warn'})
await v.listen()
let b
try{
  b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
  const mobile=!process.env.DESKTOP
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:840},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1})
  p.on('pageerror',e=>console.log(e))
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  const url=v.resolvedUrls.local[0]
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.route(url+'pickles',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'pickles')
  await p.evaluate(async live=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const {measure}=await import('/work/critic-sight/masks.js')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    const bubble=document.createElement('div')
    bubble.id='bubble'
    bubble.hidden=true
    document.body.replaceChildren(canvas,bubble)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=live?null:new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='kxb')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    function position(shot,black){
      // The queen has just been taken on her own square. Kxd2
      // is the congested diagonal from the original sightline review.
      const line=shot.includes('rank')?(black?'d2d4 e7e6 c1g5 d7d6 g5d8 e8d8':'e2e3 d7d5 d2d3 c8g4 h2h3 g4d1 e1d1'):
        black?'e2e4 e7e5 f1b5 c7c6 b5d3 a7a6 d3a6 d7d6 a6b7 c8g4 b7c6 b8d7 c6d7 e8d7':
        'b1a3 b7b5 a3b5 e7e5 g1f3 d8h4 a2a4 f8a3 b5c7 e8f8 c7a8 h4f2 e1f2 a3b4 f2e3 b4d2 e3d2'
      let before=initial[0]
      const sq=name=>name.charCodeAt(0)-97+8*(+name[1]-1)
      for(const code of line.split(' ')){
        const m=legalMoves(before).find(m=>m.from===sq(code)&&m.to===sq(code.slice(2)))
        if(!m)throw Error('Illegal move '+code)
        const result=play(before,m)
        if(result.captured?.role==='b'&&result.piece.role==='k')return {before,result}
        before=result.position
      }
      throw Error('Missing king capture')
    }
    const show=live?new Show(board,{move(){}}):null
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,measure,board,show,position,defaults,photos,initial})
  },/rank|live|wide|crowd/.test(process.argv[2]))
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,measure,board,show,position,defaults,photos,initial}=window
      const live=/rank|live|wide|crowd/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[board.clientWidth,board.clientHeight]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live?position(shot,black):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(!piece||!['k','b'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='b'?'#b8dcff':'#eed4aa'
          g.fillRect(0,0,128,128)
          g.fillStyle='#241b35'
          g.font='112px sans-serif'
          g.fillText('☺',6,101)
          photos.set(piece.id,sample.toDataURL())
        }
      }
      let duration
      if(live){
        show.clear(turn.before,{...defaults(),players:'local',style,autoZoom:!shot.includes('wide'),slowCaptures:!shot.includes('quick')},photos)
        show.stage.orient(reverse?Math.PI:0)
        duration=show.move({...turn,board:0,seed:+seed},null,0)
      }else{
        canvas.style.cssText='width:'+w+'px;height:'+h+'px'
        reel.stage.resize()
        reel.load(clip,style,+seed)
        if(reverse){
          reel.spec.cameraSide=1
          reel.facing+=Math.PI
          reel.angle=reel.facing
          reel.stage.poseView.yaw=reel.facing
        }
        reel.spec.slow=!shot.includes('quick')
        reel.enlarge(large)
        duration=reel.duration
      }
      const spec=live?show.motion.spec:reel.spec
      await new Promise(r=>setTimeout(r,100))
      const movie=shot.includes('movie')
      const sheet=document.createElement('canvas')
      const times=marks?marks.split(' ').map(Number):[.19,.252,.358,.42,.457,.475,.512,.545,.581,.622,.668,.795]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,minor=Infinity
      const frames=[],video=[]
      let visible=1,answer=1
      if(live)Object.assign(window,{stage,game:{main:show}})
      function margins(t){
        let limit=1
        const projection=new Matrix4().multiplyMatrices(stage.camera.projectionMatrix,stage.camera.matrixWorldInverse)
        const target=live?turn.result.piece:reel.cast.lead
        const matrix=new Matrix4()
        const check=m=>{
          if(!m.isMesh)return
          const v=matrix.multiplyMatrices(projection,m.matrixWorld).elements
          const p=m.geometry.attributes.position.array
          for(let i=0;i<p.length;i+=3){
            const x=p[i],y=p[i+1],z=p[i+2]
            const clipX=v[0]*x+v[4]*y+v[8]*z+v[12]
            const clipY=v[1]*x+v[5]*y+v[9]*z+v[13]
            const w=v[3]*x+v[7]*y+v[11]*z+v[15]
            limit=Math.min(limit,(1-Math.max(Math.abs(clipX),Math.abs(clipY))/w)/2)
          }
        }
        stage.actors.get(target.id).model.root.traverseVisible(check)
        const partner=live?turn.result.captured:reel.cast.partner
        stage.actors.get(partner.id)?.model.root.traverseVisible(check)
        stage.props.root.traverseVisible(check)
        const jar=stage.props.root.getObjectByName('Preserving jar')
        if(jar?.visible&&t>=.25&&t<=.67) {
          // Use the widest horizontal span of the projected glass.
          const glass=stage.props.root.getObjectByName('Green glass')
          const v=matrix.multiplyMatrices(projection,glass.matrixWorld).elements
          const pts=glass.geometry.attributes.position.array
          let left=1,right=-1
          for(let i=0;i<pts.length;i+=3){
            const x=pts[i],y=pts[i+1],z=pts[i+2]
            const proj=(v[0]*x+v[4]*y+v[8]*z+v[12])/(v[3]*x+v[7]*y+v[11]*z+v[15])
            left=Math.min(left,proj)
            right=Math.max(right,proj)
          }
          minor=Math.min(minor,(right-left)*w/2)
        }
        if(live&&!movie&&t>=.25&&t<=.67){
          const silhouette=measure()
          if(!silhouette.own[8]||!silhouette.all[8])throw Error('Hidden jar at '+t)
          const seen=silhouette.all[8]/silhouette.own[8]
          visible=Math.min(visible,seen)
          if(t>=.475&&t<=.622)answer=Math.min(answer,seen)
        }
        min=Math.min(min,limit)
        if(limit<.02)frames.push([t,+limit.toFixed(4)])
      }
      ctx.fillStyle='#132332'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='white'
      ctx.font='15px monospace'
      if(movie){
        const count=Math.ceil(duration*.03)
        for(let i=0;i<=count;i++){
          const elapsed=i/count
          if(live)show.tick(elapsed*duration)
          else reel.draw(elapsed)
          margins(actionTime(elapsed,spec.slow))
          video.push((live?board:canvas).toDataURL().split(',')[1])
        }
      }else for(const [i,t] of times.entries()){
        const x=(i%cols)*(w+1),y=Math.floor(i/cols)*(h+1)
        const elapsed=clockTime(t,spec.slow)
        if(live)show.tick(elapsed*duration)
        else reel.draw(elapsed)
        stage.sharpen()
        margins(t)
        const jar=stage.props.root.visible&&stage.props.root.getObjectByName('Preserving jar')?.visible
        if(t>=.19&&t<=.716&&!jar)throw Error('Missing jar '+t)
        if(t>=.795&&jar)throw Error('Jar still visible at '+t)
        ctx.drawImage(live?board:canvas,x,y,w,h)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      }
      if(live){
        show.tick(duration+1)
        const actor=show.stage.actors.get(turn.result.piece.id)
        if(actor?.square!==turn.result.move.to||show.stage.actors.has(turn.result.captured.id))throw Error('Incorrect landing')
        if(actor.model.piece.role!==(turn.result.move.promotion??'k'))throw Error('Incorrect role')
      }
      if(min<0)throw Error('Frame clipped in '+shot+' '+style+' '+JSON.stringify(frames))
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,minor,visible,answer,spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,JSON.stringify(data.spec),data.color,data.san??'',data.video.length,data.minor.toFixed(2),data.visible.toFixed(3),data.answer.toFixed(3),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
