import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-handhold')
process.env.TMPDIR=folder+'/.cache'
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
  await p.route(url+'handhold',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'handhold')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play,parseSquare}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {bar,crown,strap}=await import('/work/ru-handhold/marks.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    document.body.replaceChildren(canvas)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='nxp')
    const board=document.createElement('canvas')
    board.style.cssText='width:390px;height:390px'
    document.body.append(board)
    function position(black,busy,promoted,edge,opening) {
      if(opening){
        const line=black?['e2e4','g8f6','a2a3','f6e4']:['g1f3','e7e5','f3e5']
        let before=createPosition('standard')
        for(const step of line){
          const m=legalMoves(before).find(m=>m.from===parseSquare(step.slice(0,2))&&m.to===parseSquare(step.slice(2)))
          if(!m)throw Error(step)
          const result=play(before,m)
          if(step===line.at(-1))return {before,result}
          before=result.position
        }
      }
      const fen=edge ? black?'4k3/8/8/8/8/5n2/K6P/8 b - - 0 1':'7k/p7/2N5/8/8/8/8/4K3 w - - 0 1'
        :busy ? black?'4k3/8/8/2nPPQ2/3PPP2/3BPK2/8/8 b - - 0 1'
        :'8/8/3bpk2/3ppp2/2Nppq2/8/8/4K3 w - - 0 1'
        :black?'4k3/8/8/2n5/4P3/8/8/4K3 b - - 0 1':'4k3/8/8/4p3/2N5/8/8/4K3 w - - 0 1'
      const before=promoted?fromFen(fen.replace(/[Nn]/g,piece=>piece+'~'),'bughouse'):fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='n'&&before.board[m.to]?.role==='p')
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,bar,crown,strap,board,show,position,defaults,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,bar,crown,strap,board,show,position,defaults,photos,initial}=window
      const live=/live|wide|crowd|edge|opening/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[390,390]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live?position(black,shot.includes('crowd'),shot.includes('promoted'),shot.includes('edge'),shot.includes('opening')):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(!piece||!['n','p'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='p'?'#b8dcff':'#eed4aa'
          g.fillRect(0,0,128,128)
          g.fillStyle='#241b35'
          g.font='112px sans-serif'
          g.fillText('☺',6,101)
          photos.set(piece.id,sample.toDataURL())
        }
      }
      let duration
      if(live){
        show.clear(turn.before,{...defaults(),players:'local',style,sound:false,slowCaptures:!shot.includes('quick'),autoZoom:!shot.includes('wide')},photos)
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
        reel.enlarge(large)
        reel.spec.slow=!shot.includes('quick')
        duration=reel.duration
      }
      const spec=live?show.motion.spec:reel.spec
      await new Promise(r=>setTimeout(r,100))
      const sheet=document.createElement('canvas')
      const movie=shot.includes('movie')
      const times=marks?marks.split(' ').map(Number):[.12,.19,.236,.275,.303,.337,.365,.393,.43,.47,.492,.512,.533,.56,.583,.602,.64,.675,.692,.708,.731,.749,.82,.91]
      const frames=[]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,grip=0,joint=0,separation=0,inspected=0
      const pixels=(x,y)=>{
        x.project(stage.camera)
        y.project(stage.camera)
        return Math.hypot((x.x-y.x)*w,(x.y-y.y)*h)/2
      }
      function margins(t){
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
            min=Math.min(min,(1-Math.max(Math.abs(clipX),Math.abs(clipY))/w)/2)
          }
        }
        stage.actors.get(target.id).model.root.traverseVisible(check)
        stage.actors.get((live?turn.result.captured:reel.cast.partner).id)?.model.root.traverseVisible(check)
        stage.props.root.traverseVisible(check)
        if(t>.338&&t<.676){
          const pawn=stage.actors.get((live?turn.result.captured:reel.cast.partner).id).model
          const vector=pawn.root.position.constructor
          const rail=stage.props.root.getObjectByName('Passenger handle')
          const belt=stage.props.root.getObjectByName('Leather strap')
          const human=style==='medieval'||style==='modern'
          for(const side of [-1,1]){
            const hand=new vector(0,human?.042:style==='festival'?.028:.022,human?.047:style==='festival'?.06:.046)
            hand.applyMatrix4(pawn.handAnchor(side).matrixWorld)
            const barEnd=new vector(side*bar,0,0).applyMatrix4(rail.matrixWorld)
            grip=Math.max(grip,pixels(hand,barEnd))
          }
          const top=new vector(0,crown,0).applyMatrix4(rail.matrixWorld)
          const hook=new vector(0,-strap,0).applyMatrix4(belt.matrixWorld)
          const distance=pixels(top,hook)
          if(t<.512)joint=Math.max(joint,distance)
          if(t>.562&&t<.632)separation=Math.max(separation,distance)
          inspected++
        }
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
          frames.push((live?board:canvas).toDataURL().split(',')[1])
        }
      }else times.forEach((t,i)=>{
        const x=(i%cols)*(w+1),y=Math.floor(i/cols)*(h+1)
        const elapsed=clockTime(t,spec.slow)
        if(live)show.tick(elapsed*duration)
        else reel.draw(elapsed)
        margins(t)
        ctx.drawImage(live?board:canvas,x,y)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      })
      if(live){
        show.tick(duration+1)
        if(show.stage.actors.get(turn.result.piece.id)?.square!==turn.result.move.to||show.stage.actors.has(turn.result.captured.id))throw Error('Incorrect landing')
      }
      return {img:movie?null:sheet.toDataURL().split(',')[1],spec,san:turn?.result.san,min,frames,duration,grip,joint,separation,inspected}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.frames.map(x=>Buffer.from(x,'base64')))})
    console.log(path,data.duration,JSON.stringify(data.spec),data.san??'',data.inspected,data.grip.toFixed(4),data.joint.toFixed(4),data.separation.toFixed(2),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
