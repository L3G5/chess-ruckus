import { createServer } from 'vite'
import { createServer as http } from 'node:http'
import { once } from 'node:events'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { execFileSync } from 'node:child_process'

const folder=resolve('work/ru-duelling')
process.env.TMPDIR=folder+'/.cache'
process.env.XDG_CACHE_HOME=folder+'/.cache'
for(const dir of ['screens','.cache'])mkdirSync(folder+'/'+dir,{recursive:true})
const v=await createServer({configFile:false,cacheDir:folder+'/vite-probe',server:{
  host:'127.0.0.1',middlewareMode:true,ws:false,hmr:false,watch:null},logLevel:'warn'})
const server=http(v.middlewares)
server.listen(0,'127.0.0.1')
await once(server,'listening')
let b
try{
  b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
  const mobile=!process.env.DESKTOP
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:840},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1})
  p.on('pageerror',e=>console.log(e))
  p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
  const url='http://127.0.0.1:'+server.address().port+'/'
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.route(url+'duelling',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'duelling')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    document.body.replaceChildren(canvas)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='qxq')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    function position(shot,black){
      if(shot.includes('opening')){
        let before=initial[0]
        for(const san of ['d4','d5','e4','e5','dxe5','dxe4','Qxd8+']){
          const move=legalMoves(before).find(m=>play(before,m).san===san)
          if(!move)throw Error('Missing '+san)
          const result=play(before,move)
          if(san==='Qxd8+')return {before,result}
          before=result.position
        }
      }
      const fen=shot.includes('corner')?black?'7k/8/8/8/8/8/1q5P/Q6K b - - 0 1':'q6k/1Q6/8/8/8/8/7P/7K w - - 0 1'
        :shot.includes('crowd')?black?'k7/8/8/3rpq2/3PQP2/3NRN2/8/7K b - - 0 1':'7k/8/3nrn2/3pqp2/3QPR2/8/8/K7 w - - 0 1'
        :shot.includes('long')?black?'6kq/8/8/8/8/8/7P/Q5K1 b - - 0 1':'6kq/8/8/8/8/8/7P/Q5K1 w - - 0 1'
        :black?'4k3/8/8/5q2/4Q3/8/7P/4K3 b - - 0 1':'4k3/8/8/4q3/3Q4/8/7P/4K3 w - - 0 1'
      const before=fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='q'&&before.board[m.to]?.role==='q')
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,board,show,position,defaults,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,board,show,position,defaults,photos,initial}=window
      const live=/opening|live|wide|crowd|corner|long/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[board.clientWidth,board.clientHeight]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live||black?position(shot,black):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(piece?.role!=='q')continue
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
      let duration
      if(live){
        show.clear(turn.before,{...defaults(),players:'local',style,autoZoom:!shot.includes('wide'),slowCaptures:!shot.includes('quick')},photos)
        show.stage.orient(reverse?Math.PI:0)
        duration=show.move({...turn,board:0,seed:+seed},null,0)
      }else{
        canvas.style.cssText='width:'+w+'px;height:'+h+'px'
        reel.stage.resize()
        reel.load(clip,style,+seed,turn??undefined)
        if(shot.includes("quick"))reel.spec.slow=false
        duration=reel.duration
        if(reverse){
          reel.spec.cameraSide=1
          reel.facing+=Math.PI
          reel.angle=reel.facing
          reel.stage.poseView.yaw=reel.facing
        }
        reel.enlarge(large)
      }
      const spec=live?show.motion.spec:reel.spec
      await new Promise(r=>setTimeout(r,100))
      const sheet=document.createElement('canvas')
      const times=marks?marks.split(' ').map(Number):[.134,.24,.316,.382,.414,.466,.516,.557,.592,.646,.717,.86]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      const movie=shot.includes('movie')
      const film=[]
      const partners=[live?turn.result.piece:reel.cast.lead,live?turn.result.captured:reel.cast.partner]
      if(spec.photo){
        for(const actor of partners){
          const photo=stage.actors.get(actor.id).model.photo
          if(!photo?.picture.material.map.image)throw Error('Missing portrait')
        }
      }
      let min=1
      const frames=[]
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
        min=Math.min(min,limit)
        if(limit<.02)frames.push([t,+limit.toFixed(4)])
      }
      ctx.fillStyle='#132332'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='white'
      ctx.font='15px monospace'
      const count=Math.ceil(duration*.03)
      const cues=movie?Array.from({length:count+1},(_,i)=>actionTime(i/count,spec.slow)):times
      for(const [i,t] of cues.entries()){
        const x=(i%cols)*(w+1),y=Math.floor(i/cols)*(h+1)
        const elapsed=movie?i/count:clockTime(t,spec.slow)
        if(live)show.tick(elapsed*duration)
        else reel.draw(elapsed)
        stage.sharpen()
        margins(t)
        const meshes=[]
        stage.props.root.traverseVisible(m=>{if(m.isMesh)meshes.push(m.name)})
        if(t>=.134&&t<=.671&&!meshes.includes('Stolen light'))throw Error('Missing spotlight '+t)
        if(t>=.557&&t<=.695&&!meshes.includes('Way out'))throw Error('Missing exit light '+t)
        if(t>=.77&&meshes.length)throw Error('Too late '+t)
        if(movie){
          film.push((live?board:canvas).toDataURL().split(',')[1])
          continue
        }
        ctx.drawImage(live?board:canvas,x,y,w,h)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      }
      if(live){
        show.tick(duration+1)
        const actor=show.stage.actors.get(turn.result.piece.id)
        if(actor?.square!==turn.result.move.to||show.stage.actors.has(turn.result.captured.id))throw Error('Incorrect landing')
        if(actor.model.piece.role!=='q')throw Error('Incorrect role')
      }
      if(min<0)throw Error('Clipped '+style+' '+shot+' '+JSON.stringify(frames))
      return {film,duration,img:movie?null:sheet.toDataURL().split(',')[1],spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.film.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,data.duration,JSON.stringify(data.spec),data.color,data.san??'',data.min.toFixed(5))
  }
}finally{
  await b?.close()
  server.close()
  await v.close()
}
