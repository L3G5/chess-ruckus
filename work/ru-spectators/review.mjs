import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const home='work/ru-spectators'
mkdirSync(home+'/screens',{recursive:true})
const options={
  sheets:(process.env.SHEETS??'poses,capture').split(','),
  styles:(process.env.STYLES??'court,medieval,modern,festival').split(','),
  yaw:Number(process.env.YAW??-.14),
  elevation:Number(process.env.ELEVATION??.60),
  bystander:process.env.ROLE??'k',
  photos:process.env.PHOTOS!=='0',
  full:process.env.FULL==='1',
  seed:Number(process.env.SEED??19)
}
const server=await createServer({
  configFile:false,envFile:false,cacheDir:home+'/.cache',logLevel:'error',
  optimizeDeps:{entries:[],include:['three','lucide']},
  server:{host:'127.0.0.1',port:5589,strictPort:true,hmr:false,watch:null},
})
let driver
try {
  await server.listen()
  driver=await browser(['--enable-unsafe-swiftshader'])
  const tab=await driver.newPage()
  tab.on('pageerror',error=>{console.error(error);process.exitCode=1})
  tab.on('console',msg=>{if(msg.type()==='error') console.error(msg.text())})
  await tab.route('**/spectators',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await tab.goto('http://127.0.0.1:5589/spectators')
  await tab.evaluate(async options=>{
    const [{Stage,center},{spectatorPose},{player},{sampleMove,sampleVictim,restPose},{path}]=await Promise.all([
      import('/src/art/stage.ts'),import('/work/ru-spectators/index.ts'),import('/work/ru-acting/cast.ts'),
      import('/work/choreography/index.ts'),import('/src/art/show.ts')
    ])
    const canvas=document.createElement('canvas')
    document.body.append(canvas)
    const stage=new Stage(canvas,false,'court')
    stage.reduced=true
    const roles=['p','n','b','r','q','k']
    // Use a local cast thumbnail as the stand-in for an uploaded photo.
    const cards=new Image()
    cards.src='/art/modern.webp'
    await cards.decode()
    const cameo=document.createElement('canvas')
    cameo.width=cameo.height=144
    const ctx=cameo.getContext('2d')
    ctx.fillStyle='#f2e2bc'
    ctx.fillRect(0,0,144,144)
    ctx.drawImage(cards,cards.width/8,0,cards.width/8,cards.height/4,0,0,144,144)
    const photo=cameo.toDataURL('image/jpeg',.91)
    function size(w,h) {
      canvas.style.width=w+'px'
      canvas.style.height=h+'px'
      stage.resize()
    }
    function sheet(w,h) {
      const paper=document.createElement('canvas')
      paper.width=w
      paper.height=h
      const pen=paper.getContext('2d')
      pen.fillStyle='#2d2822'
      pen.fillRect(0,0,w,h)
      return {
        add:(x,y)=>pen.drawImage(canvas,x+1,y+1,canvas.width-2,canvas.height-2),
        save:()=>paper.toDataURL().split(',')[1],
      }
    }
    async function load() {
      await new Promise(r=>requestAnimationFrame(r))
      const maps=[]
      stage.scene.traverseVisible(o=>{
        if(o.material?.map?.image?.decode)maps.push(o.material.map.image.decode())
      })
      await Promise.all(maps)
    }
    function spot(style) {
      stage.setStyle(style)
      stage.table.labels.visible=stage.markers.mesh.visible=false
    }
    function frame(model,sq,t,side) {
      return {pose:spectatorPose(model.piece.role,stage.style,t,side,options.seed,model.restYaw),
        at:center(sq),bearing:0,reveal:0}
    }
    window.poses=async style=>{
      spot(style)
      const w=790,h=219
      size(w,h)
      const paper=sheet(w,5*h)
      const location=center(27)
      location.x=0
      location.y+=.611
      stage.closeup(location,1.783,options.elevation,0)
      for(const [i,t] of [0,.165,.31,.42,.42].entries()) {
        const board=Array(64).fill(null),photos=new Map()
        roles.forEach((role,j)=>{
          const person=player(role,i<4,j===2)
          board[25+j]=person
          if(i===4)photos.set(person.id,photo)
        })
        stage.sync({board},photos)
        if(i===4||i===0)await load()
        stage.draw(0,(model,sq)=>frame(model,sq,t,i===4?-1:1))
        paper.add(0,i*h)
      }
      return paper.save()
    }
    window.capture=async style=>{
      spot(style)
      const w=500,h=330
      size(w,h)
      const paper=sheet(w*2,h*2)
      const board=Array(64).fill(null)
      const lead=board[27]=player('r',true)
      const foil=board[28]=player('p',false)
      board[20]=player(options.bystander,true,true)
      board[19]=player('p',true)
      board[21]=player('b',false,true)
      board[35]=player('n',true)
      board[36]=player('r',false)
      board[37]=player('b',false)
      stage.sync({board},new Map())
      await load()
      const spec={seed:options.seed,role:lead.role,captured:foil.role,distance:1,slow:true}
      for(const [i,t] of [.36,.52].entries()){
        const move=sampleMove(spec,t),victim=sampleVictim(spec,t)
        const focus=center(27).lerp(center(28),move.advance).lerp(center(28),.54)
        focus.y+=.61
        stage.closeup(focus,2.62,options.elevation,options.yaw)
        for(let col=0;col<2;col++) {
          stage.draw(0,(model,sq)=>{
            if(sq===27)return path(move,27,28,stage.heading,1)
            if(sq===28)return path(victim,28,28,stage.heading,1,27)
            if(sq===20&&col===1)return frame(model,sq,t,options.yaw>0?-1:1)
          },{spec,t,lead:lead.id,victim:foil.id})
          paper.add(w*col,i*h)
        }
      }
      return paper.save()
    }
    window.measure=async style=>{
      spot(style)
      const board=Array(64).fill(null)
      roles.forEach((role,j)=>board[25+j]=player(role,true))
      stage.sync({board},new Map())
      const actors=[...stage.actors.values()]
      const times={}
      for(const active of [false,true,true,false]){
        const start=performance.now(), n=2400
        for(let i=0;i<n;i++) {
          const model=actors[i%actors.length].model
          const t=i/n
          const p=active?spectatorPose(model.piece.role,style,t,1,options.seed,model.restYaw):restPose()
          model.pose(p,0,.45)
        }
        times[active?'animated':'static']=Number(((performance.now()-start)/n).toFixed(4))
      }
      return times
    }
    window.scan=async style=>{
      spot(style)
      const {scan}=await import('/work/ru-spectators/scan.ts')
      return scan(stage,options.photos?photo:undefined,options.full)
    }
    window.visibility=async style=>{
      spot(style)
      size(185,185)
      const {visibility}=await import('/work/ru-spectators/visibility.mjs')
      return visibility(stage,frame)
    }
    window.cleanup=()=>stage.dispose()
  },options)
  for(const style of options.styles){
    for(const mode of options.sheets){
      const stamp=Date.now()
      const result=await tab.evaluate(([mode,style])=>window[mode](style),[mode,style])
      if(typeof result==='string')writeFileSync(home+'/screens/'+style+'-'+mode+'.png',Buffer.from(result,'base64'))
      if(mode==='scan'){
        console.log(style,mode,(Date.now()-stamp)+'ms',result.poses+' poses. Idle width '+result.restWidth.toFixed(4))
        console.log(result.pairs)
        console.table(Object.fromEntries(Object.entries(result.data).map(([role,data])=>[role,
          Object.fromEntries(Object.entries(data).map(([key,value])=>[key,typeof value==='number'?value.toFixed(4):value.join(' ')]))])))
      }else if(mode==='visibility'){console.log(style,Date.now()-stamp);console.table(result)}else console.log(style,mode,(Date.now()-stamp)+'ms',typeof result==='string'?'':result)
    }
  }
  await tab.evaluate(()=>window.cleanup())
} finally {
  await driver?.close()
  await server.close()
}
