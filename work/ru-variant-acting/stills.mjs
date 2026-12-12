import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-variant-acting', output=folder+'/screens'
const styles=(process.env.STYLES || 'festival,court,medieval,modern').split(',')
const timing={
  'postcard-pawn':[.29,1.34,2.48,3.49,4.19,4.43,4.61,4.84],
  'postcard-knight':[.31,1.24,2.42,3.42,4.17,4.39,4.62,4.87],
  'postcard-bishop':[.33,1.28,2.32,3.18,3.44,3.73,4.29,5.79],
  'postcard-rook':[.31,1.37,2.33,3.16,3.42,4.21,5.24,5.83],
  'postcard-queen':[.35,1.32,2.36,3.42,4.38,5.21,5.36,5.81],
  'postcard-again':[.39,1.5,2.35,3.48,4.18,4.49,4.72,4.91],
  'house-king':[.3,1.35,2.54,3.44,4.17,4.42,4.56,4.85],
  'house-rook':[.37,1.56,2.35,3.235,3.515,3.815,4.44,5.81],
  'house-swap':[.29,1.31,2.02,2.42,3.34,4.37,5.19,5.72],
  'house-across':[.35,1.33,2.32,3.35,4.13,4.27,5.31,5.8],
  'house-long':[.25,1.29,2.51,2.68,2.95,3.82,4.28,4.87],
  'house-standard':[.31,1.28,2.38,3.33,4.19,5.22,5.41,5.8],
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
    const [{Stage,center},{specials},{variantPose},{duo}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-variants/index.ts'),
      import('/work/ru-variant-acting/index.ts'),import('/work/ru-variant-acting/cast.ts')])
    const {choices,frames,timing,seed,width,aperture,centerY,reverse,objects}=options
    const picks=choices.length?choices.map(id=>specials.find(s=>s.id===id)):specials
    const height=Math.round(width*.676)
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px';canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'festival')
    const props=objects?new(await import('/work/ru-variant-props/index.ts')).VariantProps():null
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
      const pair=duo(id,cast,reverse)
      for(let i=0;i<2;i++)board[27+i]=pair[i]
      stage.sync({board},new Map())
      const actors=board.slice(27,29).map(piece=>stage.actors.get(piece.id).model)
      for(const [k,v] of times.entries()){
        const line=Math.floor(v),t=v-line
        stage.closeup(spot,Math.max(aperture,3.1*height/width),.348,0)
        const poses=actors.map((_,i)=>variantPose(id,i,line,t,seed))
        const acting=stage.arrange(0,(f,x)=>{
          const i=x-27,at=center(27)
          at.x+=1.14*(i-.5)
          return {pose:poses[i],at,bearing:0,reveal:1}
        })
        props?.update(id,line,t,actors,poses,style)
        stage.paint.render(acting,true)
        const x=k%2*width,y=Math.floor(k/2)*height
        g.fillStyle='#3c283b';g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillStyle='#241928';g.fillRect(x,y,171,15)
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
