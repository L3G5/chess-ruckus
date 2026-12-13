import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {insert} from './insert.mjs'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const wide=!!process.env.WIDE,slow=!process.env.FAST
const styles=process.env.STYLE?[process.env.STYLE]:['court','festival','modern','medieval']
const key=process.env.GAME||'rank'
// The live fixture divides the row selector by three. This encore has
// five exchanges including the house reading for the current set.
const numbered=process.env.LINE
const row=(Number(numbered??3)+.5)*3/5-.05
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'cufflink-depth',enforce:'pre',transform(source,id){
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Leave the opaque depth buffer intact while counting one prop.
   if(!source.includes('mesh:o,tag:9'))throw Error('Review mask tags')
   return source.replace('mesh:o,tag:9',`mesh:o,tag:window.filter&&
     !o.name.includes(window.filter)?0:9`)
 }}]
})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({viewport:desktop?{width:1280,height:840}:{width:390,height:844},deviceScaleFactor:1,isMobile:!desktop,hasTouch:!desktop,locale:'ru-RU'})
 p.on('pageerror',e=>console.error(e.stack))
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await p.goto(url+'?lang=ru')
 await p.waitForFunction(()=>window.game?.time>80)
 await p.evaluate(async ({key,slow})=>{
   window.slowCaptures=slow
   Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
   window.study=await import('/work/critic-sight/live.js')
   window.masks=await import('/work/critic-sight/masks.js')
   const apply=game.apply
   const sheet=document.createElement('canvas')
   sheet.width=sheet.height=128
   const g=sheet.getContext('2d')
   g.fillStyle='#51d2c2';g.fillRect(0,0,128,128);g.fillStyle='#141b2d'
   for(const x of [40,88]){g.beginPath();g.arc(x,45,8,0,Math.PI*2);g.fill()}
   g.lineWidth=7;g.strokeStyle='#141b2d';g.beginPath();g.arc(64,68,29,.2,Math.PI-.2);g.stroke()
   if(['rank','file','diagonal','black'].includes(key)){
     const {reply}=await import('/work/ru-cufflink/reply.ts')
     const {game:opening,record}=reply(key)
     window.rehearsalSeed=opening.last(0).seed
     study.register([record])
   }
   const {positions,side,m}=study.item('cufflink-'+key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },{key,slow})

 const all=[]
 const times=process.env.SHOTS?[]:[.113,.155,.19,.211,.248,.264,.279,.29,.309,.337,.341,.365,.389,.398,.408,.431,.442,.463,.478,.491,.508,.519,.541,.557,.573,.578,.601,.613,.628,.648,.667,.689,.709,.727,.76,.795,.816,.844,.858,.886,.916,.93]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Track each flight, landing and glint.
   for(const [lo,hi] of [[248,446],[478,665],[780,937]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key:'cufflink-'+key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(before.slowCaptures!==window.slowCaptures||window.rehearsalSeed&&before.seed!==window.rehearsalSeed)
         throw Error('Unexpected speed or rehearsal seed')
       if(!!clip.spec.photo!==cover||before.pair!=='kn'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          // Select the mesh that received the handoff at this frame.
          // The inverse slowed clock rounds by less than 10⁻⁶.
          const flying=stage.props.root.getObjectByName('Flying link')
          const target=t<.25?'First cuff':flying?.visible?'Flying link':t<.62||t>=.793&&t<=.873?'First link':'Second link'
          window.filter=target
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          window.filter=null
          list.push({style,target,angle:clip.angle,audience:clip.audience,lead:m.all[2],leadArea:m.own[2],
           face:m.all[6],uncovered:m.alone[6],faceArea:m.own[6],source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,row})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+(process.env.DETAIL?'-detail':'')+(slow?'':'-fast')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false])for(const [name,start,end] of [['First',.309,.389],['Check',.408,.478],['Second',.541,.601],['Show',.667,.916]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
  const faces=all.filter(r=>r.style!=='court'&&r.autoZoom&&!r.cover&&r.t===.578)
  if(faces.length)console.log('Knight at poster',Math.min(...faces.map(r=>r.face/r.faceArea)))
  if(faces.some(r=>!r.faceArea||r.face<.85*r.faceArea))process.exitCode=1
  const answer=all.filter(r=>r.autoZoom&&!r.cover&&(r.t===.858||r.t===.916))
  console.log('King during answer',Math.min(...answer.map(r=>r.lead/r.leadArea)))
  if(answer.some(r=>!r.leadArea||r.lead<.85*r.leadArea||r.aim[0]<.45))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key:'cufflink-'+key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.155,.279,.341,.408,.478,.519,.578,.628,.709,.858,.916])){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[(numbered?key+'-line'+numbered:key)+(slow?'':'-fast'),wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
       console.log(file,seed,duration,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
     await p.evaluate(()=>{
       const clip=game.main.motion
       game.main.tick(clip.start+clip.duration+1)
       const {move,piece,captured}=clip.turn.result
       if(stage.actors.get(piece.id)?.square!==move.to||stage.actors.has(captured.id)||stage.props.root.visible)
         throw Error('Incorrect king landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
