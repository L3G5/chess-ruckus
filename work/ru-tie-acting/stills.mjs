import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const base='work/ru-tie-acting'
const server=await createServer({configFile:false,cacheDir:base+'/vite-probe',logLevel:'error',server:{host:'127.0.0.1',port:0}})
const styles=process.env.STYLES?.split(',')??['court','festival','medieval','modern']
const options={
  props:Boolean(process.env.PROPS),
  chorus:Boolean(process.env.CHORUS),
  angle:Number(process.env.ANGLE??.382),
  yaw:Number(process.env.YAW??0),
}
let app
try {
  await server.listen()
  app=await browser()
  const page=await app.newPage({viewport:{width:706,height:320}})
  page.on('pageerror',e=>console.error(e))
  await page.route('**/try',route=>route.fulfill({contentType:'text/html',body:'<body style="margin:0"></body>'}))
  await page.goto(server.resolvedUrls.local[0]+'try')
  const takes=await page.evaluate(async ({props,chorus,angle,yaw})=>{
    const {Stage,center}=await import('/src/art/stage.ts')
    const {tiePose}=await import('/work/ru-tie-acting/index.ts')
    const {player}=await import('/work/ru-acting/cast.ts')
    const {PlayerMark}=await import('/work/ru-ensemble-props/marks.ts')
    const cues={
      stalemate:[.18,.44,.56,.72],threefold:[.18,.32,.44,.70],
      'fifty-move':[.17,.42,.6,.815],insufficient:[.2,.42,.665,.839],
    }
    const plots=props?(await import('/work/ru-tie-props/index.ts')).tieProps:null
    const width=chorus?686:338,height=chorus?187:248
    const canvas=document.createElement('canvas')
    canvas.style.width=width+'px'
    canvas.style.height=height+'px'
    document.body.appendChild(canvas)
    const stage=window.stage=new Stage(canvas,false,'court')
    stage.inLibrary=!chorus
    stage.reduced=true
    stage.poseView={yaw:0,elevation:angle}
    const spot=center(27)
    spot.y+=.69
    spot.x=0
    const lead=player('k',true),guest=player('k',false)
    const a=new PlayerMark(),b=new PlayerMark()
    const board=Array(64).fill(null)
    board[27]=lead
    board[28]=guest
    if(chorus){
      for(const [i,role] of ['p','n','r','k','k','q','b','p'].entries())
        if(role!=='k')board[24+i]=player(role,i<4)
    }
    window.frame=(style,id)=>{
      stage.setStyle(style)
      stage.sync({board},new Map())
      stage.table.labels.visible=stage.markers.mesh.visible=false
      stage.closeup(spot,chorus?2.3:1.95,angle,yaw)
      const g=document.createElement('canvas').getContext('2d')
      g.canvas.width=width*(chorus?1:2)
      g.canvas.height=height*(chorus?4:2)
      const root=stage.ensemble.root.clone(false)
      stage.scene.add(root)
      root.visible=true
      const perform=plots?.[id](root)
      for(const [i,t] of cues[id].entries()){
        const frames=stage.arrange(0,(model,square)=>{
          const pose=tiePose(id,model.piece.role,model.seed,t,model.piece.color==='w',style)
          return {at:center(square),pose,reveal:1}
        })
        a.sample(stage.actors.get(lead.id).model,0,style)
        b.sample(stage.actors.get(guest.id).model,0,style)
        perform?.(a,b,t,false,0)
        stage.renderArranged(frames,true)
        const x=chorus?0:(i%2)*width,y=(chorus?i:Math.floor(i/2))*height
        g.fillStyle='#31242b'
        g.fillRect(x,y,width,height)
        g.drawImage(canvas,x+1,y+1,width-2,height-2)
        g.fillStyle='white'
        g.fillText(id+' '+t,x+7,y+12)
      }
      root.removeFromParent()
      return g.canvas.toDataURL().split(',')[1]
    }
    return Object.keys(cues)
  },options)
  mkdirSync(base+'/screens',{recursive:true})
  for(const style of styles)for(const take of takes) {
    if(process.argv.length>2&&!process.argv.slice(2).includes(take))continue
    const png=await page.evaluate(([s,id])=>window.frame(s,id),[style,take])
    const name=[style,take,options.angle,options.yaw,options.props?'props':'bare',options.chorus?'chorus':'duet'].join('-')
    writeFileSync(base+'/screens/'+name+'.png',Buffer.from(png,'base64'))
    console.log(name)
  }
  await page.evaluate(()=>window.stage.dispose())
}finally{
  await app?.close()
  await server.close()
}
