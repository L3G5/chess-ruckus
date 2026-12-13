import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-blind')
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
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text());process.exitCode=1}})
  const url=v.resolvedUrls.local[0]
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  await p.route(url+'blind',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'blind')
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
    const clip=catalogue().find(c=>c.id==='kxr')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    const cases=live?(await import('/work/critic-sight/fixtures.js')).fixtures():[]
    function position(shot,black){
      if(shot.includes('crowd')){
        const sample=cases.find(c=>c.key===(black?'dense-kr':'loose-kr'))
        const before=sample.positions[0]
        return {before,result:play(before,sample.m)}
      }
      const fen=shot.includes('rank')?'7k/8/3PPP2/3KrP2/3PPP2/8/8/8 w - - 0 1':
        '7k/8/3PPP2/3PrP2/3PKP2/8/8/8 w - - 0 1'
      const before=fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='k'&&before.board[m.to]?.role==='r')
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
          if(!piece||!['k','r'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='k'?'#b8dcff':'#eed4aa'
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
      const times=marks?marks.split(' ').map(Number):[.222,.275,.33,.389,.445,.47,.495,.554,.604,.65,.68,.725]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,minor=Infinity
      const frames=[],video=[]
      let visible=1,handPixels=Infinity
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
        const blind=stage.props.root.getObjectByName('Privacy blind')
        if(blind?.visible&&t>=.24&&t<=.68) {
          const sheetMesh=stage.props.root.getObjectByName('Crown behind silk')
          const v=matrix.multiplyMatrices(projection,sheetMesh.matrixWorld).elements
          minor=Math.min(minor,Math.hypot(v[0]*w,v[1]*h)*.766/(2*v[15]))
        }
        if(live&&!movie&&t>=.24&&t<=.68){
          // Label just the waving palm as a glove in the mask pass.
          const lead=stage.actors.get(target.id).model
          const palm=lead.handAnchor(-spec.cameraSide)
          const saved=lead.handAnchor
          let silhouette
          try{
            lead.handAnchor=()=>palm
            silhouette=measure(170)
          }finally{lead.handAnchor=saved}
          if(t>=.44&&t<=.52){
            const area=silhouette.all[3]/(silhouette.scale*silhouette.scale)
            handPixels=Math.min(handPixels,area)
            if(!area)throw Error('Hidden wave at '+t+' in '+shot+' '+style)
          }
          if(!silhouette.own[8])throw Error('Missing blind')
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
        const blind=stage.props.root.visible&&stage.props.root.getObjectByName('Privacy blind')?.visible
        if(t>=.19&&t<=.725&&!blind)throw Error('Missing blind '+t)
        if(t>=.795&&blind)throw Error('Blind still visible at '+t)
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
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,minor,visible,handPixels,spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,JSON.stringify(data.spec),data.color,data.san??'',data.video.length,data.minor.toFixed(2),data.visible.toFixed(3),data.handPixels.toFixed(2),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
