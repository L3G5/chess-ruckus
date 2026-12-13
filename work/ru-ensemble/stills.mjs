import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const base='work/ru-ensemble'
const styles=(process.env.STYLES||'court,festival,medieval,modern').split(',')
const options={
  width:Number(process.env.WIDTH||720),
  board:Boolean(process.env.BOARD),
  seed:Number(process.env.SEED||1),
  angle:Number(process.env.ANGLE||.373),
  short:Boolean(process.env.SHORT),reverse:Boolean(process.env.REVERSE),
  times:process.env.FRAMES?.split(',').map(Number),
}
const server=await createServer({configFile:false,cacheDir:base+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:0}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/ensemble',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'ensemble')
  const names=await page.evaluate(async options=>{
    const [{Stage,center},{ensembleTakes,ensemblePose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-ensemble/index.ts'),import('/work/ru-acting/cast.ts')])
    const {width,angle,seed,short,reverse,board:full}=options
    const height=Math.round(width*(full?.86:.301)),canvas=document.createElement('canvas')
    canvas.style.width=width+'px'
    canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'court')
    stage.poseView={yaw:0,elevation:angle}
    stage.reduced=true
    window.frame=(style,take)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const {cues,title}=ensembleTakes[take]
      const times=options.times||[...cues,...short?[]:[.85]]
      if(full) {
        stage.poseView=undefined
        stage.orient(.22,style==='medieval'||style==='modern'?1.117:1.012,1.14)
        const board=Array(64).fill(null)
        const roles=['r','n','b','q','k','b','n','r']
        for(let i=0;i<8;i++)for(const white of [true,false]) {
          board[(white?2:5)*8+i]=player(roles[i],white,i>4)
          board[(white?3:4)*8+i]={id:'A:'+String.fromCharCode(i+97)+(white?'2':'7'),color:white?'w':'b',role:'p'}
        }
        stage.sync({board},new Map())
        sheet.width=width*2
        sheet.height=Math.ceil(times.length/2)*height
        const g=sheet.getContext('2d')
        for (const [k,t] of times.entries()){
          stage.draw(0,(f,square)=>{
            const win=(f.piece.color==='w')!==reverse
            const kind=win?(short?'check':'cheer'):(short?'alarm':'mate')
            const pose=ensemblePose(kind,f.piece.role,f.seed+seed,t,take,style)
            const u=Math.min(1,t*6,(1-t)*6)
            return {pose,at:center(square),bearing:0,reveal:u*u*(3-2*u)}
          },undefined,true)
          const x=k%2*width,y=Math.floor(k/2)*height
          g.fillStyle='#211839';g.fillRect(x,y,width,height)
          g.drawImage(canvas,x+1,y+1,width-2,height-2)
          g.fillStyle='#fffcf6';g.font='12px sans-serif'
          g.fillText(title[0]+' '+t,x+4,y+13)
        }
        return sheet.toDataURL().split(',')[1]
      }
      sheet.width=2*width
      sheet.height=times.length*height
      const g=sheet.getContext('2d')
      const spot=center(27);spot.x=0;spot.y+=.673
      const roles=['p','r','k','q','n','b']
      for(let team=0;team<2;team++) {
        const kind=team?(short?'alarm':'mate'):(short?'check':'cheer')
        const board=Array(64).fill(null)
        roles.forEach((role,i)=>board[25+i]=player(role,Boolean(team)===reverse,true))
        stage.sync({board},new Map())
        for (const [k,t] of times.entries()){
          stage.closeup(spot,6.34*height/width,angle,0)
          stage.draw(0,(f,square)=>{
            const pose=ensemblePose(kind,f.piece.role,f.seed+seed,t,take,style)
            const u=Math.min(1,t*6,(1-t)*6)
            return {pose,at:center(square),bearing:0,reveal:u*u*(3-2*u)}
          },undefined,true)
          const x=team*width,y=k*height
          g.fillStyle='#211839';g.fillRect(x,y,width,height)
          g.drawImage(canvas,x+1,y+1,width-2,height-2)
          g.fillStyle='#211839';g.fillRect(x,y,220,15)
          g.fillStyle='#fffcf6';g.font='11px sans-serif'
          g.fillText(title[0]+' '+kind+' '+t,x+4,y+11)
        }
      }
      return sheet.toDataURL().split(',')[1]
    }
    return ensembleTakes.map(s=>s.id)
  },options)
  const output=base+'/screens'
  mkdirSync(output,{recursive:true})
  for(const style of styles)for(const [i,id] of names.entries()){
    if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue
    const image=await page.evaluate(([s,n])=>window.frame(s,n),[style,i])
    const path=output+'/'+style+'-'+id+(options.board?'-board':'')+(options.short?'-short':'')+(options.reverse?'-reverse':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>window.stage.dispose())
}finally{await b?.close();await server.close()}
