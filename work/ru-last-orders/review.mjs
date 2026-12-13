import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const folder=resolve('work/ru-last-orders')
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
  await p.route(url+'last-orders',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><body></body>'}))
  await p.goto(url+'last-orders')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,fromFen,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime}=await import('/work/choreography/timing.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    document.body.replaceChildren(canvas)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='nxr')
    const board=document.createElement('canvas')
    board.style.cssText='width:390px;height:390px'
    document.body.append(board)
    function position(black,busy,promoted,corner) {
      const fen=corner ? black?'4k3/8/8/8/8/8/5n2/K6R b - - 0 1':'r6k/2N5/8/8/8/8/8/4K3 w - - 0 1'
        :busy ? black?'4k3/8/8/2nPPQ2/3PRP2/3BPK2/8/8 b - - 0 1'
        :'8/8/3bpk2/3prp2/2Nppq2/8/8/4K3 w - - 0 1'
        :black?'4k3/8/8/2n5/4R3/8/8/4K3 b - - 0 1':'4k3/8/8/4r3/2N5/8/8/4K3 w - - 0 1'
      const before=promoted?fromFen(fen.replace(/[NnRr]/g,piece=>piece+'~'),'bughouse'):fromFen(fen)
      const m=legalMoves(before).find(m=>before.board[m.from].role==='n'&&before.board[m.to]?.role==='r')
      if(!m)throw Error(fen)
      return {before,result:play(before,m)}
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,board,show,position,defaults,photos,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,marks})=>{
      const {reel,clip,canvas,clockTime,board,show,position,defaults,photos,initial}=window
      const live=/live|wide|crowd|corner/.test(shot), black=shot.includes('black'), reverse=shot.includes('reverse')
      const large=/large|detail/.test(shot)
      const [w,h]=live?[390,390]:shot.includes('large')?[390,614]:shot.includes('detail')?[640,514]:shot.includes('desktop')?[632,326]:[340,201]
      photos.clear()
      const turn=live?position(black,shot.includes('crowd'),shot.includes('promoted'),shot.includes('corner')):null
      if(shot.includes('photo')){
        for(const piece of (turn?.before??initial[0]).board){
          if(!piece||!['n','r'].includes(piece.role))continue
          const sample=document.createElement('canvas')
          sample.width=sample.height=128
          const g=sample.getContext('2d')
          g.fillStyle=piece.role==='r'?'#b8dcff':'#eed4aa'
          g.fillRect(0,0,128,128)
          g.fillStyle='#241b35'
          g.font='112px sans-serif'
          g.fillText('☺',6,101)
          photos.set(piece.id,sample.toDataURL())
        }
      }
      let duration
      if(live){
        show.clear(turn.before,{...defaults(),players:'local',style,autoZoom:!shot.includes('wide')},photos)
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
      }
      const spec=live?show.motion.spec:reel.spec
      await new Promise(r=>setTimeout(r,100))
      const sheet=document.createElement('canvas')
      const times=marks?marks.split(' ').map(Number):[.155,.201,.25,.279,.33,.39,.415,.45,.47,.49,.51,.545,.577,.604,.645,.68,.72,.749]
      const cols=large?3:times.length%4===0?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      const stage=live?show.stage:reel.stage, Matrix4=stage.camera.projectionMatrix.constructor
      let min=1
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
        stage.props.root.traverseVisible(check)
      }
      ctx.fillStyle='#132332'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='white'
      ctx.font='15px monospace'
      times.forEach((t,i)=>{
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
      return {img:sheet.toDataURL().split(',')[1],spec,san:turn?.result.san,min}
    },{style,shot,seed,marks:process.env.TIMES})
    const path=folder+'/screens/'+[tag,style,shot,seed].join('-')+'.png'
    writeFileSync(path,Buffer.from(data.img,'base64'))
    console.log(path,JSON.stringify(data.spec),data.san??'',data.min.toFixed(5))
  }
}finally{
  await b?.close()
  await v.close()
}
