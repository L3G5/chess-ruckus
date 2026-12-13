import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'

const folder='work/ru-autograph'
mkdirSync(folder+'/screens',{recursive:true})
const v=await createServer({configFile:false,cacheDir:folder+'/vite-probe',server:{
  host:'127.0.0.1',port:5652,hmr:false,watch:null},logLevel:'warn'})
await v.listen()
let b
try{
  b=await browser(['--enable-unsafe-swiftshader'])
  const p=await b.newPage({viewport:{width:1032,height:924}})
  p.on('pageerror',e=>console.log(e))
  p.on('console',m=>{if(m.type()==='log'||m.type()==='error')console.log(m.text())})
  await p.route('**/autograph',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await p.goto(v.resolvedUrls.local[0]+'autograph')
  await p.evaluate(async()=>{
    const {catalogue}=await import('/src/library/catalogue.ts')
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
    const clip=catalogue().find(c=>c.id==='kxq')
    const board=document.createElement('canvas')
    board.style.cssText='width:390px;height:390px'
    document.body.append(board)
    let before=initial[0], result
    for(const san of ['e4','e5','a3','Qh4','a4','Qxf2+','Kxf2']){
      const move=legalMoves(before).find(m=>play(before,m).san===san)
      result=play(before,move)
      if(san!=='Kxf2')before=result.position
    }
    const show=new Show(board,{move(){}})
    Object.assign(window,{reel,clip,canvas,clockTime,board,show,before,result,defaults,photos})
  })
  for(const param of process.argv.slice(2)){
    const [style,shot='phone',seed='43',azimuth='0',tag='latest']=param.split(',')
    const data=await p.evaluate(async ({style,shot,seed,azimuth})=>{
      const {reel,clip,canvas,clockTime,board,show,before,result,defaults,photos}=window
      const live=shot==='live'||shot==='wide'
      const [w,h]=live?[390,390]:shot==='phone'||shot==='photo'?[340,201]:shot==='large'?[390,614]:shot==='detail'?[640,514]:[632,326]
      photos.clear()
      if(shot==='photo'){
        for(const piece of [result.piece,result.captured]){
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
        show.clear(before,{...defaults(),players:'local',style,autoZoom:shot==='live'},new Map())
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
      const times=live?[.309,.412,.465,.541,.571,.633]:shot==='detail'?[.29,.373,.424,.49,.53,.567,.616,.75]:[.185,.274,.343,.377,.394,.429,.465,.494,.509,.525,.541,.565,.579,.608,.647,.697,.747,.812]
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
        const elapsed=clockTime(t,true)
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
