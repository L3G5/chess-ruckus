import { execFileSync } from 'node:child_process'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-folding-rule')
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
  await p.route(url+'folding-rule',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'folding-rule')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime,actionTime}=await import('/work/choreography/timing.ts')
    const {measure}=await import('/work/critic-sight/masks.js')
    const {short,long}=await import('/work/ru-folding-rule/marks.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    const bubble=document.createElement('div')
    bubble.id='bubble'
    bubble.hidden=true
    document.body.replaceChildren(canvas,bubble)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='rxn')
    const board=document.createElement('canvas')
    board.style.cssText=innerWidth>850?'width:716px;height:716px':'width:390px;height:390px'
    document.body.append(board)
    function position(shot,black){
      if(shot.includes('crowd')){
        const line=black?'d2d4 e7e6 d4d5 e6d5 f2f3 f8a3 h2h3 a7a5 d1d5 a3b2 d5a5 b2a1 a5c7 d8c7 b1a3 c7c5 f3f4 a8a3':
          'a2a4 g7g5 b2b3 g5g4 a4a5 g8f6 c1b2 g4g3 f2g3 f6g4 b2h8 e7e5 e2e4 g4h2 h1h2'
        const moves=line.split(' ')
        let before=initial[0]
        const sq=name=>name.charCodeAt(0)-97+8*(+name[1]-1)
        for(const code of moves){
          const m=legalMoves(before).find(m=>m.from===sq(code)&&m.to===sq(code.slice(2)))
          const result=play(before,m)
          if(result.captured?.role==='n'&&result.piece.role==='r')return {before,result}
          before=result.position
        }
      }
      const fen=shot.includes('rank')?'7k/8/3prp2/R3nP2/3PPP2/8/8/K7 w - - 0 1':
        '7k/8/3prp2/3Pnp2/3PRP2/8/8/K7 w - - 0 1'
      const before=fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='r'&&before.board[m.to]?.role==='n')
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,actionTime,measure,short,long,board,show,position,defaults,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,actionTime,measure,short,long,board,show,position,defaults,photos,initial}=window
      const live=/rank|live|wide|crowd/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[board.clientWidth,board.clientHeight]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live?position(shot,black):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(!piece||!['r','n'].includes(piece.role))continue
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
      const times=marks?marks.split(' ').map(Number):[.17,.21,.278,.364,.4,.443,.475,.521,.55,.576,.604,.625,.677,.706,.73,.753,.795,.848]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1,minor=Infinity,maxSkew=0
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
        // Measure both arms of the L in CSS pixels and the projected angle.
        if(t>=.475&&t<=.555){
          function vector(name,len){
            const mesh=stage.props.root.getObjectByName(name)
            const v=matrix.multiplyMatrices(projection,mesh.matrixWorld).elements
            const endW=v[3]*len+v[15]
            return [(v[0]*len+v[12])/endW*w/2-v[12]/v[15]*w/2,
              (v[1]*len+v[13])/endW*h/2-v[13]/v[15]*h/2]
          }
          const a=vector('Folding rule',-long),b=vector('Short leaf',short)
          const u=Math.hypot(...a),v=Math.hypot(...b)
          const skew=Math.abs(Math.asin((a[0]*b[0]+a[1]*b[1])/(u*v)))*180/Math.PI
          maxSkew=Math.max(maxSkew,skew)
          minor=Math.min(minor,u,v)
        }
        if(live&&!movie&&t>=.475&&t<=.555){
          const silhouette=measure()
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
        const rule=stage.props.root.visible&&stage.props.root.getObjectByName('Folding rule')?.visible
        if(t>=.19&&t<=.617&&!rule)throw Error('Missing rule '+t)
        if(t>=.82&&rule)throw Error('Rule outstayed its welcome '+t)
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
      return {img:movie?null:sheet.toDataURL().split(',')[1],video,minor,maxSkew,visible,spec,san:turn?.result.san,min,frames,color:live?turn.result.piece.color:reel.cast.lead.color}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+(data.img?'.png':'.mp4')
    if(data.img)writeFileSync(path,Buffer.from(data.img,'base64'))
    else execFileSync('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-',
      '-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-threads','2','-vcodec','libx264','-crf','15','-pix_fmt','yuv420p','-movflags','+faststart',path],
      {input:Buffer.concat(data.video.map(x=>Buffer.from(x,'base64')))})
    if(data.frames.length)console.warn(path,JSON.stringify(data.frames))
    console.log(path,JSON.stringify(data.spec),data.color,data.san??'',data.video.length,data.minor.toFixed(2),data.maxSkew.toFixed(2),data.visible.toFixed(3),data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
