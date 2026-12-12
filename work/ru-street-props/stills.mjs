import { mkdirSync,writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const folder='work/ru-street-props'
const output=folder+'/screens'
const env=process.env
const styles=(env.STYLES||'festival,court,modern,medieval').split(',')
const settings={
  choices:process.argv.slice(2).flatMap(s=>s.split(',')),
  h:Number(env.H??224),w:Number(env.W??304),
  elev:Number(env.ELEV??.348),bearing:Number(env.BEARING??Math.PI/2),
  spacing:Number(env.SPACING??1.13),seed:Number(env.SEED??43),height:Number(env.HEIGHT??2.13),
  focus:Number(env.PIVOT??.72),
  frames:env.FRAMES?.split(',').map(Number),yaw:Number(env.YAW??0),
}
mkdirSync(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:0}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  page.on('console',e=>{if(e.type()==='error')console.error(e.text())})
  await page.route('**/reading',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'reading')
  await page.evaluate(async ({h,w,elev,spacing,choices,seed,frames,height,yaw,bearing,focus})=>{
    const [{Stage,center},{streetPose},{player},{StreetProps}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-street-acting/index.ts'),
      import('/work/ru-acting/cast.ts'),import('/work/ru-street-props/index.ts')])
    const canvas=document.createElement('canvas')
    canvas.style.width=w+'px'
    canvas.style.height=h+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'festival')
    stage.reduced=true
    stage.poseView={yaw:0,elevation:elev}
    const props=window.props=new StreetProps()
    stage.scene.add(props.root)
    const times={
      snowball:[.18,.386,.532,.811],string:[.28,.5,.61,.802],
      keeper:[.24,.412,.63,.793],pillow:[.19,.397,.514,.826],
      marks:[.33,.51,.598,.781],bublik:[.32,.497,.605,.838],
      drum:[.19,.44,.595,.806],puppet:[.24,.529,.665,.799]
    }
    const ids=choices.length?choices:Object.keys(times)
    const side=bearing>=0?1:-1
    const look=(i)=>i?-side:side
    const facing=(i)=>i?bearing-Math.PI*side:bearing
    const cols=frames?.length||4
    const mid=center(27)
    const sheet=document.createElement('canvas')
    sheet.width=w*cols
    sheet.height=h*ids.length
    const g=sheet.getContext('2d')
    const snap=window.snap=(id,t,style)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const board=Array(64).fill(null)
      const slap=['snowball','string','keeper','pillow'].includes(id)
      board[27]=player('p',!!(seed%2),true)
      board[28]=player(slap?'p':'q',slap?!(seed%2):!!(seed%2),false)
      stage.sync({board},new Map())
      const pivot=mid.clone()
      pivot.y+=focus
      stage.closeup(pivot,height,elev,yaw)
      const cast=[],poses=[]
      const acting=stage.arrange(0,(figure,sq)=>{
        const i=sq-27
        const pose=streetPose(id,i,t,look(i),seed)
        const at=mid.clone()
        at.x+=spacing*(i-.5)*Math.sin(bearing)
        at.z+=spacing*(i-.5)*Math.cos(bearing)
        const edge=Math.min(1,6*t,6*(1-t))
        cast[i]=figure
        poses[i]=pose
        return {pose,at,bearing:facing(i),reveal:edge*edge*(3-2*edge)}
      })
      props.update(id,t,cast,poses,style,0,side)
      stage.renderArranged(acting,true)
    }
    window.drawSheet=style=>{
      for(const [j,id] of ids.entries())for(const [i,t] of (frames??times[id]).entries()){
        snap(id,t,style)
        const x=w*i,y=h*j
        g.fillStyle='#1a1333'
        g.fillRect(x,y,w,h)
        g.drawImage(canvas,x,y,w,h)
        g.fillStyle='#1a1333'
        g.fillRect(x,y,w,1)
        g.fillRect(x,y,1,h)
        g.fillRect(x,y+h-15,i?40:115,15)
        g.fillStyle='#ffffff'
        g.font='12px sans-serif'
        g.fillText((i?'':id+' ')+t.toFixed(3),x+3,y+h-3)
      }
      return sheet.toDataURL().split(',')[1]
    }
  },settings)
  for(const style of styles){
    const data=await page.evaluate(style=>window.drawSheet(style),style)
    const dest=output+'/'+(env.TAG||'main')+'-'+style+'.png'
    writeFileSync(dest,Buffer.from(data,'base64'))
    console.log(dest)
  }
  await page.evaluate(()=>{window.props.dispose();window.stage.dispose()})
}finally{
  await b?.close()
  await server.close()
}
