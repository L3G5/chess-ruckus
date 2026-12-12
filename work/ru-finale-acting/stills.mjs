import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-finale-acting', output=folder+'/screens'
const styles=(process.env.STYLES || 'festival,court,medieval,modern').split(',')
const timing={
  'mate-p':[.32,1.38,2.19,3.3,4.31,4.49], 'mate-n':[.47,1.08,1.52,2.28,3.63,4.91],
  'mate-b':[.27,1.7,2.45,3.31,4.25,4.74], 'mate-r':[.3,1.19,1.73,2.36,3.47,4.83],
  'mate-q':[.34,1.32,2.3,3.49,4.31,5.87],smother:[.24,.6,1.34,2.39,3.34,4.71],
  scholar:[.39,1.42,2.3,3.21,4.27,4.85],fool:[.27,1.31,2.23,3.33,4.2,4.71],
  hatch:[.31,1.38,2.37,3.48,4.39,4.7],castle:[.38,1.61,2.49,3.54,4.25,4.66],
  double:[.25,1.41,2.25,3.39,4.45,4.91],rush:[.36,1.31,2.32,3.27,4.39,4.85],
  quiet:[.33,1.39,2.3,3.73,4.33,4.69],repeat:[.33,1.45,2.36,3.24,4.56,5.82],
  fifty:[.39,1.31,2.26,3.27,4.4,4.8],bare:[.29,1.33,2.48,3.34,4.44,4.85],
  resign:[.43,1.29,2.26,3.26,4.58,5.87],
}
const options={choices:process.argv.slice(2).flatMap(s=>s.split(',')),
  frames:process.env.FRAMES?.split(',').map(Number),timing,
  seed:Number(process.env.SEED??43),reverse:Boolean(process.env.REVERSE),objects:Boolean(process.env.PROPS),
  width:Number(process.env.WIDTH||528),aperture:Number(process.env.HEIGHT||2.25),centerY:Number(process.env.PIVOT||.72)}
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
    const [{Stage,center},{finales},{finaleOffset,finalePose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-finales/index.ts'),
      import('/work/ru-finale-acting/index.ts'),import('/work/ru-acting/cast.ts')])
    const {choices,frames,timing,seed,width,aperture,centerY,reverse,objects}=options
    const picks=choices.length?choices.map(id=>finales.find(s=>s.id===id)):finales
    const height=Math.round(width*.676)
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px';canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'festival')
    const props=objects?new(await import('/work/ru-finale-props/index.ts')).FinaleProps():null
    if(props){stage.scene.add(props.root);props.root.position.copy(center(27));window.props=props}
    stage.reduced=true
    stage.poseView={yaw:0,elevation:.348}
    window.frame=(style,index)=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      const {id,cast}=picks[index]
      const times=frames||timing[id]
      sheet.width=2*width;sheet.height=Math.ceil(times.length/2)*height
      const g=sheet.getContext('2d')
      const spot=center(27);spot.y+=centerY
      const board=Array(64).fill(null)
      for(let i=0;i<2;i++)board[26+i]=player(cast[i],reverse?i===1:i===0)
      stage.sync({board},new Map())
      const actors=board.slice(26,28).map(piece=>stage.actors.get(piece.id).model)
      for(const [k,v] of times.entries()){
        const line=Math.floor(v),t=v-line
        stage.closeup(spot,Math.max(aperture,3.1*height/width),.348,0)
        const poses=actors.map((_,i)=>finalePose(id,i,line,t,seed))
        const acting=stage.arrange(0,(f,x)=>{
          const i=x-26, at=center(27),offset=finaleOffset(id,i,line,t,seed)
          at.x+=1.14*(i-.5)+offset[0];at.z+=offset[1]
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
    const path=output+'/'+style+'-'+id+(options.reverse?'-reverse':'')+(options.objects?'-props':'')+'.png'
    writeFileSync(path,Buffer.from(image,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>{window.props?.dispose();window.stage.dispose()})
}finally{await b?.close();await server.close()}
