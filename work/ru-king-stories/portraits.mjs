// The camera, stage and poses used in the game with a locally drawn test print.
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const dir='work/ru-king-stories'
const options={
  seed:Number(process.env.SEED??43),
  elevation:Number(process.env.TILT??.348),
  yaw:Number(process.env.YAW??0),
  portrait:!process.env.PLAIN,
  crowded:Boolean(process.env.PACK),
}
const styles=(process.env.STYLES??'festival,court,medieval,modern').split(',')
const server=await createServer({configFile:false,cacheDir:dir+'/.cache/portrait',logLevel:'error',
  server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
mkdirSync(dir+'/screens',{recursive:true})
let b
try{
  await server.listen()
  const url=server.resolvedUrls.local[0]
  b=await browser()
  const p=await b.newPage({viewport:{width:390,height:844}})
  await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
  await p.route('**/alone',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await p.goto(url+'alone')
  await p.evaluate(async options=>{
    const [{Stage,center},{SerialProps,serialPose},{player},{sampleMove},{gestureCue}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-serial-acting/index.ts'),import('/work/ru-acting/cast.ts'),
      import('/work/choreography/index.ts'),import('/work/choreography/motion.ts')])
    const {seed,elevation,yaw,portrait,crowded}=options
    const cloth=(w,h)=>{
      const c=document.createElement('canvas')
      c.width=w
      c.height=h
      return c
    }
    const print=cloth(176,176)
    const art=print.getContext('2d')
    art.fillStyle='#ffd26e'
    art.fillRect(0,0,print.width,print.height)
    art.strokeStyle='#331932'
    art.lineWidth=8
    art.lineCap='round'
    art.beginPath()
    art.arc(88,93,44,.43,Math.PI-.43)
    art.stroke()
    for(const x of [58,118]){
      art.fillStyle='#331932'
      art.beginPath()
      art.ellipse(x,64,10,14,0,0,Math.PI*2)
      art.fill()
      art.fillStyle='#fff'
      art.beginPath()
      art.arc(x+2,59,4,0,Math.PI*2)
      art.fill()
    }
    const width=263,height=245
    const canvas=cloth(width,height)
    canvas.style.width=width+'px'
    canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=new Stage(canvas,false,'festival'),props=new SerialProps()
    stage.scene.add(props.root)
    stage.reduced=true
    stage.poseView={yaw,elevation}
    const cases=[
      ['parrot',12,[.209,.344,.537,.678,.792],.371],
      ['crest',13,[.263,.388,.597,.646,.761],.473],
      ['tooth',14,[.218,.308,.477,.694,.827],.571],
    ]
    const piece=player('k',seed%2===1)
    const board=Array(64).fill(null)
    board[27]=piece
    if(crowded){
      for(const [i,j] of [18,19,20,26,28,34,35,36].entries()){
        const q=player(['b','p','n','r','q','p','n','p'][i],i>4)
        board[j]={...q,id:'B'+i+q.id.slice(-2)}
      }
    }
    window.sheet=async style=>{
      stage.setStyle(style)
      stage.table.labels.visible=false
      stage.markers.mesh.visible=false
      stage.sync({board},new Map(portrait?[[piece.id,print.toDataURL()]]:[]))
      const king=stage.actors.get(piece.id).model
      if(portrait){
        const map=king.photo.picture.material.map
        for(let j=0;j<60&&!map.image;j++)await new Promise(done=>requestAnimationFrame(done))
        if(!map.image)throw Error('portrait did not load')
      }
      const spot=center(27)
      spot.y+=.76
      const flight=spot.clone()
      flight.y+=.251
      const image=cloth(width*5,height*6),pen=image.getContext('2d')
      for(const [row,[id,variant,marks,mark]] of cases.entries()){
        const spec={role:'k',seed,distance:1,variant,style}
        const at=center(27)
        for(const [column,code] of [...marks,'setup','middle','move','take','check'].entries()){
          const walk=typeof code==='number'
          const jump=walk&&variant===12
          stage.closeup(jump?flight:spot,jump?2.67:crowded?2.52:2.13,elevation,yaw)
          const t=walk?gestureCue(seed,code):mark
          const pose=walk?sampleMove(spec,t):serialPose(id,code,t,seed)
          const business=walk?{lead:piece.id,spec,t}:undefined
          const frame=stage.arrange(0,(a,x)=>x===27?{at,pose,bearing:0,reveal:1}:undefined,business)
          if(walk)props.clear()
          else props.update(id,code,t,king,pose,style)
          stage.renderArranged(frame,true)
          const x=(column%5)*width,y=(2*row+Math.floor(column/5))*height
          pen.fillStyle='#271c32'
          pen.fillRect(x,y,width,height)
          pen.drawImage(canvas,x+1,y+1,width-2,height-2)
          pen.fillStyle='#271c32'
          pen.fillRect(x,y,112,16)
          pen.fillStyle='white'
          pen.font='11px sans-serif'
          pen.fillText(id+' '+code,x+3,y+12)
        }
      }
      return image.toDataURL().split(',')[1]
    }
    window.release=()=>{props.dispose();stage.dispose()}
  },options)
  for(const style of styles){
    const plot=await p.evaluate(s=>window.sheet(s),style)
    const path=dir+'/screens/'+style+'-'+(options.portrait?'photo':'plain')+
      (options.crowded?'-crowded':'')+'-'+options.seed+'.png'
    writeFileSync(path,Buffer.from(plot,'base64'))
    console.log(path)
  }
  await p.evaluate(()=>window.release())
}finally{await b?.close();await server.close()}
