import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-street-acting', output=folder+'/screens'
const styles=(process.env.STYLES || 'festival,court,medieval,modern').split(',')
const timing={
  snowball:[.18,.357,.444,.538,.646,.83],string:[.175,.28,.407,.5,.628,.814],
  keeper:[.18,.321,.406,.466,.636,.762],rocker:[.21,.36,.43,.55,.65,.818],
  pillow:[.19,.364,.423,.554,.697,.812],blink:[.075,.176,.312,.496,.56,.804],
  ladushki:[.213,.31,.43,.54,.628,.83],marks:[.178,.32,.46,.554,.631,.789],
  bublik:[.13,.311,.451,.57,.687,.809],frog:[.148,.227,.404,.584,.685,.808],
  drum:[.19,.35,.447,.53,.586,.814],puppet:[.19,.302,.469,.547,.658,.814],
  whirligig:[.161,.231,.437,.546,.641,.815],yawn:[.112,.188,.36,.53,.647,.814],
}
const options={choices:process.argv.slice(2).flatMap(s=>s.split(',')),
  frames:process.env.FRAMES?.split(',').map(Number),timing,
  seed:Number(process.env.SEED??43),reverse:Boolean(process.env.REVERSE),objects:Boolean(process.env.PROPS),
  width:Number(process.env.WIDTH||528),aperture:Number(process.env.HEIGHT||2.13),centerY:Number(process.env.PIVOT||.72),space:Number(process.env.DIST||1.13)}
mkdirSync(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:0}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/curtain',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'curtain')
  const names=await page.evaluate(async options=>{
    const [{Stage,center},{street},{streetPose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-street/index.ts'),
      import('/work/ru-street-acting/index.ts'),import('/work/ru-acting/cast.ts')])
    const {choices,frames,timing,seed,width,aperture,centerY,reverse,objects}=options
    const picks=choices.length?choices:Object.keys(timing)
    const height=Math.round(width*.676)
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px';canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'festival')
    const props=objects?new(await import('/work/ru-street-props/index.ts')).StreetProps():null
    if(props){stage.scene.add(props.root);window.props=props}
    stage.reduced=true
    stage.poseView={yaw:0,elevation:.348}
    window.frame=(style,index)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const id=picks[index],duel=street.slap.some(x=>x.id===id)
      const times=frames||timing[id]
      sheet.width=2*width;sheet.height=Math.ceil(times.length/2)*height
      const g=sheet.getContext('2d')
      const spot=center(27);spot.y+=centerY
      const board=Array(64).fill(null)
      for(let i=0;i<2;i++)board[26+i]=player(i&&!duel?'q':'p', (i===0||!duel)!==reverse)
      stage.sync({board},new Map())
      const actors=board.slice(26,28).map(piece=>stage.actors.get(piece.id).model)
      for(const [k,v] of times.entries()){
        const t=v
        stage.closeup(spot,Math.max(aperture,2.86*height/width),.348,0)
        const poses=actors.map((_,i)=>streetPose(id,i,t,i?-1:1,seed))
        const acting=stage.arrange(0,(f,x)=>{
          const i=x-26, at=center(27)
          at.x+=options.space*(i-.5)
          return {pose:poses[i],at,bearing:(i?-1:1)*Math.PI/2,reveal:1}
        })
        props?.update(id,t,actors,poses,style,0,1)
        stage.paint.render(acting,true)
        const x=k%2*width,y=Math.floor(k/2)*height
        g.fillStyle='#3c283b';g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillStyle='#241928';g.fillRect(x,y,127,15)
        g.fillStyle='#fffbeb';g.font='11px sans-serif'
        g.fillText(id+' '+v,x+2,y+12)
      }
      return sheet.toDataURL().split(',')[1]
    }
    return picks
  },options)
  for(const style of styles)for(const [i,id] of names.entries()){
    const image=await page.evaluate(([s,n])=>window.frame(s,n),[style,i])
    const path=output+'/'+style+'-'+id+(options.reverse?'-reverse':'')+(options.objects?'-props':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>{window.props?.dispose();window.stage.dispose()})
}finally{await b?.close();await server.close()}
