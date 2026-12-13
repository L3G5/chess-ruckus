import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'

const folder='work/ru-wall-doctor'
mkdirSync(folder+'/screens',{recursive:true})
const v=await createServer({configFile:false,cacheDir:folder+'/vite-probe',server:{
  host:'127.0.0.1',port:5678,hmr:false,watch:null},logLevel:'warn'})
await v.listen()
let b
try{
  b=await browser(['--enable-unsafe-swiftshader'])
  const p=await b.newPage({viewport:{width:1032,height:924}})
  p.on('pageerror',e=>console.log(e))
  p.on('console',m=>{if(m.type()==='log'||m.type()==='error')console.log(m.text())})
  await p.route('**/wall-doctor',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await p.goto(v.resolvedUrls.local[0]+'wall-doctor')
  await p.evaluate(async()=>{
    const {catalogue,castFor}=await import('/src/library/catalogue.ts')
    const {Theatre}=await import('/src/library/theatre.ts')
    const {createPosition,legalMoves,play}=await import('/work/chess/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {Show}=await import('/src/art/show.ts')
    const {clockTime}=await import('/work/choreography/timing.ts')
    const canvas=document.createElement('canvas')
    canvas.style.cssText='width:340px;height:201px'
    document.body.replaceChildren(canvas)
    const initial=[createPosition('standard')]
    const photos=new Map()
    const reel=new Theatre(canvas,'court',initial,photos)
    const clip=catalogue().find(c=>c.id==='bxr')
    const board=document.createElement('canvas')
    board.style.cssText='width:390px;height:390px'
    document.body.append(board)
    function playLine(line) {
      let before=initial[0]
      const square=name=>name.charCodeAt(0)-97+8*(+name[1]-1)
      for(const uci of line.split(' ')){
        const move=legalMoves(before).find(m=>m.from===square(uci)&&m.to===square(uci.slice(2)))
        if(!move)throw Error('Illegal fixture move '+uci)
        const result=play(before,move)
        if(result.piece.role==='b'&&result.captured?.role==='r')return {before,result}
        before=result.position
      }
      throw Error('No bishop captured a rook')
    }
    const corner=playLine('g2g3 b7b6 f1g2 a7a6 g2a8')
    const dense=playLine('a2a4 a7a5 b1c3 b8a6 a1a2 g8h6 a2a3 e7e5 a3b3 c7c6 f2f3 a8a7 e2e4 d8b6 e1e2 b6g1 h2h4 g1f1 e2f1 f8d6 c3e2 e8g8 h4h5 f7f5 c2c4 g8h8 f3f4 f8f6 b3b4 f5e4 b4b7 c8b7')
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,board,show,corner,dense,defaults,photos,castFor,initial})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',azimuth='0',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,azimuth})=>{
      const {reel,clip,canvas,clockTime,board,show,corner,dense,defaults,photos,castFor,initial}=window
      const {before,result}=shot==='dense'?dense:corner
      const live=['live','dense','wide','portrait','fast'].includes(shot)
      const [w,h]=live?[390,390]:shot==='phone'||shot==='photo'?[340,201]:shot==='large'?[390,614]:shot==='detail'?[640,514]:[632,326]
      photos.clear()
      if(shot==='photo'||shot==='portrait'){
        const {lead,partner}=castFor(clip,initial,+seed)
        for(const piece of live?[result.piece,result.captured]:[lead,partner]){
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
        show.clear(before,{...defaults(),players:'local',style,autoZoom:shot!=='wide',slowCaptures:shot!=='fast'},photos)
        show.stage.orient(+azimuth)
        duration=show.move({before,result,board:0,seed:+seed},null,0)
      }else{
        canvas.style.cssText='width:'+w+'px;height:'+h+'px'
        reel.stage.resize()
        reel.load(clip,style,+seed)
        reel.enlarge(shot==='large'||shot==='detail')
        if(+azimuth)reel.orbit(+azimuth,0)
      }
      await new Promise(r=>setTimeout(r,270))
      const sheet=document.createElement('canvas')
      const times=live?[.298,.423,.48,.553,.617,.727]:shot==='detail'||shot==='large'?[.265,.342,.423,.486,.553,.616,.68,.759]:[.158,.22,.285,.315,.342,.376,.423,.482,.507,.525,.553,.573,.612,.659,.705,.759,.795,.854]
      const cols=shot==='detail'?2:shot==='large'?4:3
      sheet.width=(w+1)*cols
      sheet.height=(h+1)*Math.ceil(times.length/cols)
      const ctx=sheet.getContext('2d')
      ctx.fillStyle='#132332'
      ctx.fillRect(0,0,sheet.width,sheet.height)
      ctx.fillStyle='white'
      ctx.font='15px monospace'
      times.forEach((t,i)=>{
        const x=(i%cols)*(w+1),y=Math.floor(i/cols)*(h+1)
        const elapsed=clockTime(t,shot!=='fast')
        if(live)show.tick(elapsed*duration)
        else reel.draw(elapsed)
        ctx.drawImage(live?board:canvas,x,y)
        ctx.fillText(t.toFixed(3),x+7,y+20)
      })
      return sheet.toDataURL().split(',')[1]
    },{style,shot,seed,azimuth})
    const path=folder+'/screens/'+[tag,style,shot,seed,azimuth].join('-')+'.png'
    writeFileSync(path,Buffer.from(data,'base64'))
    console.log(path)
  }
}finally{
  await b?.close()
  await v.close()
}
