import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const base='work/ru-ensemble-props'
const styles=(process.env.STYLES||'court,festival,modern,medieval').split(',')
const opts={
  seed:Number(process.env.SEED||42),
  width:Number(process.env.WIDTH||540),
  angle:Number(process.env.ANGLE||.54),
  yaw:Number(process.env.YAW||0),
  role:process.env.ROLE,
  mate:!process.env.SHORT,
  photos:Boolean(process.env.PHOTOS),
  reverse:Boolean(process.env.REVERSE),
  close:Boolean(process.env.CLOSE),
  board:Boolean(process.env.BOARD),
  times:process.env.TIMES?.split(',').map(Number),
}
const server=await createServer({configFile:false,cacheDir:base+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:0}})
let b
try{
  mkdirSync(base+'/screens',{recursive:true})
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/ensemble',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'ensemble')
  const names=await page.evaluate(async options=>{
    const [{Stage,center},{ensembleTakes},{createPosition},{supportingCast,groupFrames}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-ensemble/index.ts'),
      import('/work/chess/index.ts'),import('/src/library/ensemble.ts')])
    const {seed,width,angle,yaw,mate,reverse,close,board}=options
    const height=Math.round(width*(board?.91:close?.79:.609)),canvas=document.createElement('canvas')
    Object.assign(canvas.style,{width:width+'px',height:height+'px'})
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'court')
    stage.inLibrary=!board
    stage.reduced=true
    const props=stage.ensemble
    const photos=new Map()
    const image=document.createElement('canvas')
    image.width=image.height=128
    const c=image.getContext('2d')
    c.fillStyle='#be3bc6'
    c.fillRect(0,0,128,128)
    c.fillStyle='#faf0fd'
    c.font='bold 45px sans-serif'
    c.fillText('AB',27,78)
    const cueTimes=[[.19,.44,.65,.84],[.25,.37,.58,.82],[.345,.52,.75,.835],[.43,.593,.73,.845],[.18,.31,.38,.509,.629,.684,.75,.85]]
    window.frame=async(style,take)=>{
      const pos=createPosition('standard'), role=options.role||(mate?'q':'n')
      const actor=pos.board.find(p=>p?.role===role&&(p.color==='b')===reverse)
      const king=pos.board.find(p=>p?.role==='k'&&p.color!==actor.color)
      const cast=supportingCast(pos,actor,king,seed)
      if(board){
        const pieces=pos.board.filter(Boolean)
        cast.board.fill(null)
        for(const p of pieces){
          const i=pos.board.indexOf(p)
          const sq=i<16?i+16:i-16
          cast.board[sq]=p
          const v=center(sq)
          cast.places.set(p.id,[v.x,v.z])
        }
      }
      stage.setStyle(style)
      if(options.photos)for(const p of cast.board.filter(Boolean))photos.set(p.id,image.toDataURL())
      stage.sync(cast,photos)
      if(options.photos)await new Promise(resolve=>setTimeout(resolve,30))
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const times=options.times||cueTimes[take]
      sheet.width=2*width
      sheet.height=Math.ceil(times.length/2)*height
      const g=sheet.getContext('2d')
      const spot=center(27).set(0,close?.878:.70,close?.53:0)
      for(const [i,t] of times.entries()){
        if(board)stage.orient(yaw,style==='modern'||style==='medieval'?1.117:1.012,1.2)
        else stage.closeup(spot,close?2.26:2.92,angle,yaw)
        stage.poseView=board?undefined:{yaw:0,elevation:angle}
        const frames=stage.arrange(0,groupFrames(cast,actor,style,take,mate,t))
        props.update(take,mate,seed,t,stage.actors.get(actor.id).model,stage.actors.get(king.id).model,board?yaw:0,style)
        stage.renderArranged(frames)
        const x=i%2*width,y=Math.floor(i/2)*height
        g.fillStyle='#211839'
        g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillStyle='#fff'
        g.font='12px sans-serif'
        g.fillText(t,x+4,y+13)
      }
      return sheet.toDataURL().split(',')[1]
    }
    return ensembleTakes.map(s=>s.id)
  },opts)
  for(const style of styles)for(const [i,id] of names.entries()){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    const image=await page.evaluate(([s,n])=>window.frame(s,n),[style,i])
    const path=base+'/screens/'+style+'-'+id+(opts.mate?'-mate':'-check')+(opts.close?'-close':'')+(opts.board?'-board':'')+(opts.photos?'-photos':'')+(opts.role||'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>window.stage.dispose())
}finally{await b?.close();await server.close()}
