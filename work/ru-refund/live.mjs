import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const wide=!!process.env.WIDE,slow=!process.env.FAST
const styles=process.env.STYLE?[process.env.STYLE]:['court','festival','modern','medieval']
const key=process.env.GAME||'reply'
// The live fixture divides the row selector by three. This encore has
// five exchanges including the house reading for the current set.
const numbered=process.env.LINE
const row=numbered?(Number(numbered)+.5)*3/5-.05:2.89
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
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
   if(['reply','edge','centre','rank'].includes(key)){
     const {reply}=await import('/work/ru-refund/reply.ts')
     const {game:opening,record}=reply(key)
     window.rehearsalSeed=opening.last(0).seed
     study.register([record])
   }
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },{key,slow})

 const all=[]
 const times=process.env.SHOTS?[]:[.142,.158,.196,.226,.248,.267,.287,.304,.317,.332,.354,.376,.398,.42,.433,.458,.473,.485,.495,.512,.537,.56,.573,.585,.607,.618,.634,.65,.666,.677,.69,.705,.74,.795,.837,.866,.912,.941]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Check each flight, catch and ear cover on a finer clock.
   for(const [lo,hi] of [[226,449],[466,721],[805,912]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(before.slowCaptures!==window.slowCaptures||window.rehearsalSeed&&before.seed!==window.rehearsalSeed)
         throw Error('Unexpected speed or rehearsal seed')
       if(!!clip.spec.photo!==cover||before.pair!=='rb'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const target=t>=.466?'Jackpot':'Penny'
          const visible=m.all[8],own=m.own[8],alone=m.alone[8]
          list.push({style,target,angle:clip.angle,audience:clip.audience,lead:m.all[2],leadArea:m.own[2],face:m.all[6],uncovered:m.alone[6],faceArea:m.own[6],source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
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
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Change',.248,.433],['Trick',.485,.536],['Jackpot',.537,.617],['Flight',.618,.677]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
  const faces=all.filter(r=>r.autoZoom&&!r.cover&&r.t===.56)
  console.log('Expressions at the giant coin reveal',faces.map(r=>[r.style,r.seat,r.lead,r.leadArea,r.face,r.faceArea]))
  if(faces.some(r=>!r.leadArea||r.lead<.85*r.leadArea||!r.faceArea||r.face<.85*r.faceArea))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.158,.248,.354,.458,.495,.56,.585,.65,.866])){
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
         throw Error('Incorrect rook landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
