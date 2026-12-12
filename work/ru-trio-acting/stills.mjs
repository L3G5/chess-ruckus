import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-trio-acting', output=folder+'/screens'
const styles=(process.env.STYLES || 'festival,court,medieval,modern').split(',')
const timing={
  compartment:[.39,1.18,2.37,3.29,4.7],textbook:[.43,1.31,2.67,3.34,4.49,5.73],
  hide:[.43,1.29,2.35,3.25,4.35,5.74],hitch:[.39,1.21,2.42,3.54,4.47,4.8],
  witness:[.3,1.47,2.45,3.39,4.53,4.9],portrait:[.4,1.41,2.46,3.44,4.14,4.38,5.87],
  promotion:[.26,.62,1.29,2.33,3.46,4.32,5.6],pony:[.4,1.29,2.62,3.38,4.44],
  snooze:[.87,1.33,2.09,2.5,2.96,3.39,4.39,5.59],cough:[.39,1.18,2.6,3.38,4.47,5.39,6.83],
  shuttle:[.27,.69,1.36,2.76,3.31,4.66,5.56,5.74],mirror:[.37,1.39,2.39,3.34,4.34,5.54,6.8],
}
const options={choices:process.argv.slice(2).flatMap(s=>s.split(',')),
  frames:process.env.FRAMES?.split(',').map(Number),timing,
  seed:Number(process.env.SEED??43),dynamic:Boolean(process.env.FOLLOW),objects:Boolean(process.env.PROPS),
  width:Number(process.env.WIDTH||528),aperture:Number(process.env.HEIGHT||2.22),centerY:Number(process.env.PIVOT||.68)}
mkdirSync(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:folder+'/.cache',logLevel:'error',
  server:{host:'127.0.0.1',port:5266}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage()
  page.on('pageerror',e=>console.error(e))
  await page.route('**/triple',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'triple')
  const names=await page.evaluate(async options=>{
    const [{Stage,center},{trios},{trioOffset,trioPose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-trios/index.ts'),
      import('/work/ru-trio-acting/index.ts'),import('/work/ru-acting/cast.ts')])
    const {choices,frames,timing,seed,width,dynamic,aperture,centerY,objects}=options
    const picks=choices.length?choices.map(id=>trios.find(s=>s.id===id)):trios
    const height=Math.round(width/2)
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px';canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'festival')
    const props=objects?new(await import('/work/ru-trio-props/index.ts')).TrioProps():null
    if(props){stage.scene.add(props.root);props.root.position.copy(center(27));window.props=props}
    stage.reduced=true
    stage.poseView={yaw:0,elevation:.348}
    window.frame=(style,index)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const {id,cast,teams}=picks[index]
      const times=frames||timing[id]
      sheet.width=2*width;sheet.height=Math.ceil(times.length/2)*height
      const g=sheet.getContext('2d')
      const spot=center(27);spot.y+=centerY
      const board=Array(64).fill(null)
      for(let i=0;i<3;i++)board[26+i]=player(cast[i],teams[i]==='w',i===2)
      stage.sync({board},new Map())
      const actors=board.slice(26,29).map(piece=>stage.actors.get(piece.id).model)
      for(const [k,v] of times.entries()){
        const line=Math.floor(v),t=v-line
        const u=Math.max(0,Math.min(1,(v-1.62)/(3.04-1.62)))
        spot.x=center(27).x-(dynamic&&id==='snooze'?.60*u*u*(3-2*u):0)
        stage.closeup(spot,aperture,.348,0)
        const poses=actors.map((_,i)=>trioPose(id,i,line,t,seed))
        const acting=stage.arrange(0,(f,x)=>{
          const i=x-26, at=center(27),offset=trioOffset(id,i,line,t,seed)
          at.x+=1.14*(i-1)+offset[0];at.z+=offset[1]
          return {pose:poses[i],at,bearing:0,reveal:1}
        })
        props?.update(id,line,t,actors,poses,style)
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
    return picks.map(s=>s.id)
  },options)
  for(const style of styles)for(const [i,id] of names.entries()){
    const image=await page.evaluate(([s,n])=>window.frame(s,n),[style,i])
    const path=output+'/'+style+'-'+id+(options.objects?'-props':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>{window.props?.dispose();window.stage.dispose()})
}finally{await b?.close();await server.close()}
