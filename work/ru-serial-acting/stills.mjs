import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-serial-acting', output=folder+'/screens'
const styles=(process.env.STYLES || 'festival,court,medieval,modern').split(',')
const options={
  choices:process.argv.slice(2).flatMap(s=>s.split(',')),
  frames:(process.env.FRAMES||'.52').split(',').map(Number),
  tilt:Number(process.env.TILT??.348), bearing:Number(process.env.BEARING??0),
  pack:Boolean(process.env.PACK),seed:Number(process.env.SEED??43),
  aperture:Number(process.env.HEIGHT||1.94),centerY:Number(process.env.PIVOT||.746),
}
mkdirSync(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:5264}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/alone',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'alone')
  const length=await page.evaluate(async options=>{
    const [{Stage,center},{serials},{SerialProps,serialPose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-serials/index.ts'),
      import('/work/ru-serial-acting/index.ts'),import('/work/ru-acting/cast.ts')])
    const {choices,frames,tilt,bearing,pack,aperture,seed,centerY}=options
    const picks=choices.length?choices.map(id=>serials.find(s=>s.id===id)):serials
    const width=pack?270:212,height=pack?260:228
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px';canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const props=window.props=new SerialProps(),stage=window.stage=new Stage(canvas,false,'festival')
    stage.scene.add(props.root)
    stage.reduced=true
    stage.poseView={yaw:bearing,elevation:tilt}
    window.frame=(style,offset)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const rows=picks.slice(offset,offset+(frames.length>1?1:3))
      sheet.width=5*width;sheet.height=rows.length*height*frames.length
      const g=sheet.getContext('2d')
      const spot=center(27);spot.y+=centerY
      stage.closeup(spot,aperture,tilt,bearing)
      for(const [row,{id,role}] of rows.entries()){
        const piece=player(role,seed%2===1,seed%3===0)
        const board=Array(64).fill(null)
        board[27]=piece
        if(pack){
          for(const [i,x] of [18,19,20,26,28,34,35,36].entries()){
            const other=player(['p','n','b','r','q','k','n','p'][i],!(i%2),i>4)
            other.id='Q'+i+other.id.slice(-2)
            board[x]=other
          }
        }
        stage.sync({board},new Map())
        const actor=stage.actors.get(piece.id).model
        for(const [j,t] of frames.entries())for(const [i,moment] of ['setup','middle','move','take',role==='k'?'check':'taken'].entries()){
          const pose=serialPose(id,moment,t,seed)
          const acting=stage.arrange(0,(f,x)=>x===27?{pose,at:center(27),bearing:0,reveal:1}:undefined)
          props.update(id,moment,t,actor,pose,style)
          stage.paint.render(acting,true)
          const x=i*width,y=(row*frames.length+j)*height
          g.fillStyle='#3c283b';g.fillRect(x,y,width,height)
          g.drawImage(canvas,x+1,y+1,width-2,height-2)
          g.fillStyle='#241928';g.fillRect(x,y+height-15,118,15)
          g.fillStyle='#fffbeb';g.font='11px sans-serif'
          g.fillText(id+' '+moment+' '+t,x+2,y+height-4)
        }
      }
      return sheet.toDataURL().split(',')[1]
    }
    return picks.length
  },options)
  for(const style of styles)for(let i=0;i<length;i+=options.frames.length>1?1:3){
    const image=await page.evaluate(([s,n])=>window.frame(s,n),[style,i])
    const id=options.choices[i]||('page'+i)
    const path=output+'/'+style+'-'+id+(options.pack?'-board':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>{window.props.dispose();window.stage.dispose()})
}finally{await b?.close();await server.close()}
