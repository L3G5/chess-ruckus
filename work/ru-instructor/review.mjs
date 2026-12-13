import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-instructor')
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
  await p.route(url+'instructor',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'instructor')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const {radius}=await import('/work/ru-instructor/marks.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    document.body.replaceChildren(canvas)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='pxn')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    function position(shot,black){
      if(shot.includes('pin')){
        let before=initial[0]
        for(const san of ['e4','e5','Nf3','Nc6','Bc4','Nd4','c3','Bc5','cxd4']){
          const move=legalMoves(before).find(m=>play(before,m).san===san)
          const result=play(before,move)
          if(san==='cxd4')return {before,result}
          before=result.position
        }
      }
      const fen=shot.includes('promotion')?black?'7k/8/8/8/8/8/1p6/N6K b - - 0 1':'n6k/1P6/8/8/8/8/8/7K w - - 0 1'
        :shot.includes('corner')?black?'7k/8/8/8/1p6/N7/8/7K b - - 0 1':'7k/8/n7/1P6/8/8/8/7K w - - 0 1'
        :shot.includes('crowd')?black?'k7/8/8/3rpp2/3PNP2/3NRN2/8/7K b - - 0 1':'7k/8/3nrn2/3pnp2/3PPR2/8/8/K7 w - - 0 1'
        :black?'4k3/8/8/5p2/4N3/8/8/4K3 b - - 0 1':'4k3/8/8/4n3/3P4/8/8/4K3 w - - 0 1'
      const before=fromFen(fen)
      const promote=shot.includes('knight')?'n':shot.includes('rook')?'r':shot.includes('bishop')?'b':'q'
      const m=legalMoves(before).find(m=>before.board[m.from].role==='p'&&before.board[m.to]?.role==='n'&&(!m.promotion||m.promotion===promote))
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,radius,board,show,position,defaults,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,radius,board,show,position,defaults,photos,initial}=window
      const live=/pin|live|wide|crowd|corner|promotion/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[board.clientWidth,board.clientHeight]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live?position(shot,black):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(!piece||!['p','n'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='n'?'#b8dcff':'#eed4aa'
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
      const times=marks?marks.split(' ').map(Number):[.155,.247,.305,.368,.407,.448,.47,.489,.515,.536,.565,.601,.634,.671,.696,.721,.795,.842]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      const portrait=spec.special==='promotion'&&spec.photo?stage.actors.get(turn.result.piece.id).model.photo:undefined
      if(spec.special==='promotion'&&spec.photo&&!portrait?.picture.material.map.image)throw Error('Missing source print')
      let min=1,minor=Infinity
      const frames=[],video=[]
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
        // Shorter on-screen diameter of the rim centreline through the
        // corrections, release and horn recoil. Project both axes.
        if(t>=.25&&t<=.617){
          const rim=stage.props.root.getObjectByName('Steering wheel')
          const v=matrix.multiplyMatrices(projection,rim.matrixWorld).elements
          const a=v[0]*w,b=v[1]*h,c=v[4]*w,d=v[5]*h
          const sum=a*a+b*b+c*c+d*d,det=a*d-b*c
          const pixels=radius*Math.sqrt((sum-Math.sqrt(Math.max(0,sum*sum-4*det*det)))/2)/v[15]
          minor=Math.min(minor,pixels)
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
        // The same decoded print must appear on the very first promoted frame.
        if(portrait&&portrait!==stage.actors.get(turn.result.piece.id).model.photo)throw Error('Lost portrait '+t)
        stage.sharpen()
        margins(t)
        const wheel=stage.props.root.visible&&stage.props.root.getObjectByName('Steering wheel')?.visible
        if(t>=.19&&t<=.617&&!wheel)throw Error('Missing wheel '+t)
        if(t>=(spec.special==='promotion'?.655:.691)&&wheel)throw Error('Wheel outstayed its welcome '+t)
        ctx.drawImage(live?board:canvas,x,y,w,h)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      }
      if(live){
        show.tick(duration+1)
        const actor=show.stage.actors.get(turn.result.piece.id)
        if(actor?.square!==turn.result.move.to||show.stage.actors.has(turn.result.captured.id))throw Error('Incorrect landing')
        if(actor.model.piece.role!==(turn.result.move.promotion??'p'))throw Error('Incorrect role')
      }
      if(min<0)throw Error('Frame clipped in '+shot+' '+style+' '+JSON.stringify(frames))
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,minor,spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,JSON.stringify(data.spec),data.color,data.san??'',data.video.length,data.minor.toFixed(2),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
