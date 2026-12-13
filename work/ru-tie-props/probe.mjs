import { writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const base='work/ru-tie-props'
const opts={
  width:Number(process.env.WIDTH||456),
  angle:process.env.ANGLE?Number(process.env.ANGLE):undefined,
  yaw:Number(process.env.YAW||0),
  board:!!process.env.BOARD, photos:!!process.env.PHOTOS,
  cast:!!process.env.CAST, reverse:!!process.env.REVERSE,
  times:process.env.TIMES?.split(',').map(Number)
}
const styles=(process.env.STYLES||'court,festival,modern,medieval').split(',')
const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',
  server:{host:'127.0.0.1',port:0}})
let b
try {
  mkdirSync(base+'/screens',{recursive:true})
  await server.listen()
  b=await browser()
  const page=await b.newPage({viewport:{width:560,height:510}})
  page.on('pageerror',e=>console.error(e))
  await page.route('**/rehearsal',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'rehearsal')
  const names=await page.evaluate(async opts=>{
    const [{Stage,center,playAngle},{tieProps},{supportingCast,groupFrames},{createPosition},{rehearse}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-tie-props/index.ts'),
      import('/src/library/ensemble.ts'),import('/work/chess/index.ts'),import('/src/library/lens.ts')])
    const {width,board,cast,reverse,photos,yaw}=opts
    const height=Math.round(width*(board?.91:cast?.61:.74))
    const canvas=document.createElement('canvas')
    Object.assign(canvas.style,{width:width+'px',height:height+'px'})
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'court')
    stage.inLibrary=!board
    stage.reduced=true
    const img=document.createElement('canvas')
    img.width=img.height=128
    const c=img.getContext('2d')
    c.fillStyle='#19519e'
    c.fillRect(0,0,128,128)
    c.fillStyle='#fff'
    c.font='bold 44px sans-serif'
    c.fillText('AB',30,76)
    const photo=img.toDataURL()
    const times={stalemate:[.094,.18,.44,.72],threefold:[.18,.32,.62,.70],
      'fifty-move':[.17,.43,.58,.773],insufficient:[.2,.42,.65,.872]}
    window.run=async(style,id)=>{
      const pos=createPosition('standard'),pieces=pos.board.filter(Boolean)
      const lead=pieces.find(p=>p.role==='k'&&(p.color==='b')===reverse)
      const reply=pieces.find(p=>p.role==='k'&&p!==lead)
      if(!cast&&!board)pos.board=pos.board.map(p=>p?.role==='k'?p:null)
      const company=supportingCast(pos,lead,reply,42)
      if(board) {
        company.board.fill(null)
        for(const p of pieces) {
          const i=pos.board.indexOf(p),sq=i<16?i+16:i-16
          const v=center(sq)
          company.board[sq]=p
          company.places.set(p.id,[v.x,v.z])
        }
      }
      stage.setStyle(style)
      stage.sync(company,photos?new Map([[lead.id,photo],[reply.id,photo]]):new Map())
      if(photos)await new Promise(resolve=>setTimeout(resolve,70))
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const angle=opts.angle??(board?playAngle(style):cast?.54:.35)
      const facing=board?yaw:0
      stage.poseView={yaw:facing,elevation:angle}
      if(board)stage.orient(yaw,angle)
      const pivot=center(27).set(0,cast?.7:.75,cast?0:.53)
      const pose=t=>{
        const frames=stage.arrange(undefined,groupFrames(company,lead,style,id,false,t))
        stage.ensemble.update(id,false,42,t,stage.actors.get(lead.id).model,stage.actors.get(reply.id).model,facing,style)
        return frames
      }
      const lens=board?undefined:rehearse(stage,pivot,0,angle,pose,cast,false)
      const sheet=document.createElement('canvas')
      const samples=opts.times??times[id]
      sheet.width=2*width
      sheet.height=Math.ceil(samples.length/2)*height
      const g=sheet.getContext('2d')
      for(const [i,t] of samples.entries()){
        const shot=lens?.(t,width/height)
        if(shot)stage.closeup(shot.focus,shot.height,angle,yaw)
        stage.renderArranged(pose(t))
        const x=i%2*width,y=Math.floor(i/2)*height
        g.fillStyle='#281d44'
        g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillStyle='#fff'
        g.font='12px sans-serif'
        g.fillText(t,x+4,y+13)
      }
      return sheet.toDataURL().split(',')[1]
    }
    return Object.keys(tieProps)
  },opts)
  for(const style of styles)for(const id of names) {
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    const image=await page.evaluate(([style,id])=>window.run(style,id),[style,id])
    const path=base+'/screens/'+(process.env.LABEL||'')+style+'-'+id+(opts.board?'-board':'')+(opts.photos?'-photos':'')+(opts.cast?'-cast':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>window.stage.dispose())
}finally{await b?.close(); await server.close()}
