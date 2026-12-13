// Compare the same mount in the moving and landed performances. The
// test card is local to this page and has visible eyes and a mouth.
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const folder='work/ru-queen-stories',output=folder+'/screens'
const styles=(process.env.STYLES||'court,festival,medieval,modern').split(',')
const options={
  photo:process.env.PHOTO!=='0',seed:Number(process.env.SEED??43),
  marks:(process.env.MARKS||'.561,.462,.738').split(',').map(Number),
  acts:(process.env.ACTS||'letter,disguise,faint').split(','),
  still:Number(process.env.STILL??.51),tilt:Number(process.env.TILT??.328),
  yaw:Number(process.env.YAW??0),angle:Number(process.env.ANGLE??0),
}
mkdirSync(output,{recursive:true})
const server=await createServer({configFile:false,cacheDir:folder+'/.cache/vite',logLevel:'error',
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage({viewport:{width:390,height:844}})
  const url=server.resolvedUrls.local[0]
  await page.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
  await page.route('**/alone',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(url+'alone')
  await page.evaluate(async options=>{
    const [{Stage,center},{sampleMove},{gestureCue},{SerialProps,serialPose},{player}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/choreography/index.ts'),import('/work/choreography/motion.ts'),
      import('/work/ru-serial-acting/index.ts'),import('/work/ru-acting/cast.ts')])
    const {marks,acts,tilt,seed,still,yaw,angle,photo}=options
    const width=242,height=242
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px'
    canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const props=new SerialProps(),stage=new Stage(canvas,false,'festival')
    stage.scene.add(props.root)
    stage.reduced=true
    stage.poseView={yaw,elevation:tilt}
    const card=document.createElement('canvas')
    card.width=card.height=144
    const face=card.getContext('2d')
    face.fillStyle='#f9b95c'
    face.fillRect(0,0,144,144)
    face.fillStyle='#410d35'
    for(const x of [43,101]){
      face.beginPath()
      face.ellipse(x,52,8,12,0,0,Math.PI*2)
      face.fill()
    }
    face.lineWidth=7
    face.strokeStyle=face.fillStyle
    face.lineCap='round'
    face.beginPath()
    face.arc(72,73,41,.56,Math.PI-.56)
    face.stroke()
    const print=card.toDataURL()
    window.frame=async style=>{
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
      const sheet=document.createElement('canvas')
      sheet.width=6*width
      sheet.height=acts.length*height
      const g=sheet.getContext('2d')
      const spot=center(27)
      spot.y+=.748
      stage.closeup(spot,1.9,tilt,yaw+angle)
      const piece=player('q',seed%2===1,seed%3===0)
      const board=Array(64).fill(null)
      board[27]=piece
      stage.sync({board},new Map(photo?[[piece.id,print]]:[]))
      const actor=stage.actors.get(piece.id).model
      if(photo){
        const texture=actor.photo.picture.material.map
        for(let i=0;i<30&&!texture.image;i++)await new Promise(done=>requestAnimationFrame(done))
        if(!texture.image)throw Error('missing test portrait')
      }
      for(const [row,id] of acts.entries())for(const [col,moment] of ['walk','setup','middle','move','take','taken'].entries()){
        const variant=12+['letter','disguise','faint'].indexOf(id)
        const spec={role:'q',variant,style,seed,distance:1}
        const t=col?still:gestureCue(seed,marks[row]??marks[0])
        const pose=col?serialPose(id,moment,t,seed):sampleMove(spec,t)
        const acting=stage.arrange(0,(f,x)=>x===27?{pose,at:center(27),bearing:0,reveal:1}:undefined,
          col?undefined:{spec,t,lead:piece.id})
        if(col)props.update(id,moment,t,actor,pose,style)
        else props.clear()
        stage.paint.render(acting,true)
        const x=col*width,y=row*height
        g.fillStyle='#241928'
        g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillRect(x,y+height-15,119,15)
        g.fillStyle='#fffbeb'
        g.font='11px sans-serif'
        g.fillText(id+' '+moment+' '+(col?t:marks[row]),x+2,y+height-4)
      }
      return sheet.toDataURL().split(',')[1]
    }
    window.clearStage=()=>{props.dispose();stage.dispose()}
  },options)
  for(const style of styles){
    const data=await page.evaluate(style=>window.frame(style),style)
    const path=output+'/'+style+'-'+(options.photo?'photo':'plain')+'-'+options.still+'.png'
    writeFileSync(path,Buffer.from(data,'base64'))
    console.log(path)
  }
  await page.evaluate(()=>window.clearStage())
}finally{await b?.close();await server.close()}
