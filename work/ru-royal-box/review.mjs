import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-royal-box')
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
  await p.route(url+'royal-box',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'royal-box')
  await p.evaluate(async live=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play}=await import('/work/chess/index.ts')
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
    const clip=catalogue().find(c=>c.id==='rxq')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    function position(shot,black){
      if(shot.includes('crowd')){
        const line=black?'g1h3 d7d5 b2b3 c8h3 g2h3 f7f5 c2c4 d5c4 b1c3 c4b3 d1b3 a7a6 a1b1 d8d2 e1d2 c7c5 b3g8 h8g8':
          'e2e4 g8h6 d2d4 b7b6 c1h6 g7h6 f2f4 c7c5 d4c5 b8c6 c5b6 d8b6 a2a3 a8b8 d1d7 e8d7 c2c4 b6g1 h1g1'
        const moves=line.split(' ')
        let before=initial[0]
        const sq=name=>name.charCodeAt(0)-97+8*(+name[1]-1)
        for(const code of moves){
          const m=legalMoves(before).find(m=>m.from===sq(code)&&m.to===sq(code.slice(2)))
          if(!m)throw Error('Illegal move '+code)
          const result=play(before,m)
          if(result.captured?.role==='q'&&result.piece.role==='r')return {before,result}
          before=result.position
        }
      }
      const fen=shot.includes('rank')?'7k/8/3prp2/R3qP2/3PPP2/8/8/1K6 w - - 0 1':
        '7k/8/3prp2/3Pqp2/3PRP2/8/8/1K6 w - - 0 1'
      const before=fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='r'&&before.board[m.to]?.role==='q')
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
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
          if(!piece||!['r','q'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='q'?'#b8dcff':'#eed4aa'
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
      const times=marks?marks.split(' ').map(Number):[.203,.278,.389,.443,.493,.53,.565,.591,.633,.691,.746,.795]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,minor=Infinity
      const frames=[],video=[]
      let visible=1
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
        const chair=stage.props.root.getObjectByName('Royal box')
        if(chair?.visible&&t>=.24&&t<=.71) {
          const seat=stage.props.root.getObjectByName('Tip-up seat')
          const v=matrix.multiplyMatrices(projection,seat.matrixWorld).elements
          minor=Math.min(minor,Math.hypot(v[0]*w,v[1]*h)*.469/(2*v[15]))
        }
        if(live&&!movie&&t>=.24&&t<=.71){
          const silhouette=measure()
          if(!silhouette.own[8])throw Error('Missing seat')
          visible=Math.min(visible,silhouette.all[8]/silhouette.own[8])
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
        const chair=stage.props.root.visible&&stage.props.root.getObjectByName('Royal box')?.visible
        if(t>=.19&&t<=.746&&!chair)throw Error('Missing chair '+t)
        if(t>=.795&&chair)throw Error('Chair still visible at '+t)
        ctx.drawImage(live?board:canvas,x,y,w,h)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      }
      if(live){
        show.tick(duration+1)
        const actor=show.stage.actors.get(turn.result.piece.id)
        if(actor?.square!==turn.result.move.to||show.stage.actors.has(turn.result.captured.id))throw Error('Incorrect landing')
        if(actor.model.piece.role!==(turn.result.move.promotion??'r'))throw Error('Incorrect role')
      }
      if(min<0)throw Error('Frame clipped in '+shot+' '+style+' '+JSON.stringify(frames))
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,minor,visible,spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,JSON.stringify(data.spec),data.color,data.san??'',data.video.length,data.minor.toFixed(2),data.visible.toFixed(3),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
