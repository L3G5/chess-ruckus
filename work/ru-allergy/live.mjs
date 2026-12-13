import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {insert} from './insert.mjs'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const wide=!!process.env.WIDE
const styles=process.env.STYLE?[process.env.STYLE]:['court','festival','modern','medieval']
const key=process.env.GAME||'reply'
// The live fixture divides the row selector by three. This encore has
// five exchanges including the house reading for the current set.
const numbered=process.env.LINE
const row=numbered?(Number(numbered)+.5)*3/5-.05:2.89
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'allergy-depth',enforce:'pre',transform(source,id){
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
 await p.evaluate(async key=>{
   Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
   window.study=await import('/work/critic-sight/live.js')
   window.masks=await import('/work/critic-sight/masks.js')
   // Keep the audience in the depth pass. Verify that a leaning
   // spectator clears both moving figures, their portraits and props.
   const {outline,inside,overlap}=await import('/work/ru-angle/contact.ts')
   window.audienceCheck=clip=>{
     const guest=stage.actors.get(clip.audience.id).model.root
     const [cells]=outline(guest).parts.values()
     let cross=0,depth=0
     const actors=[clip.turn.result.piece,clip.turn.result.captured]
     for(const actor of actors){
       const model=stage.actors.get(actor.id)?.model
       if(!model?.root.visible)continue
       const [points]=outline(model.root).parts.values()
       cross=Math.max(cross,overlap(cells,points))
       depth=Math.max(depth,inside(model,guest))
     }
     for(const points of outline(stage.props.root).parts.values())cross=Math.max(cross,overlap(cells,points))
     return {cross,depth}
   }
   const apply=game.apply
   const sheet=document.createElement('canvas')
   sheet.width=sheet.height=128
   const g=sheet.getContext('2d')
   g.fillStyle='#51d2c2';g.fillRect(0,0,128,128);g.fillStyle='#141b2d'
   for(const x of [40,88]){g.beginPath();g.arc(x,45,8,0,Math.PI*2);g.fill()}
   g.lineWidth=7;g.strokeStyle='#141b2d';g.beginPath();g.arc(64,68,29,.2,Math.PI-.2);g.stroke()
   if(key==='reply'||key==='edge'){
     const {reply}=await import('/work/ru-allergy/reply.ts')
     study.register([reply(key==='edge').record])
   }
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },key)

 const all=[]
 const times=process.env.SHOTS?[]:[.181,.199,.219,.247,.28,.304,.326,.351,.372,.389,.405,.448,.473,.49,.514,.525,.541,.552,.569,.587,.611,.626,.638,.651,.674,.69,.731,.749,.795,.846,.871,.887,.903]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Follow the first sniff, the launch and the catch in finer steps.
   for(const [lo,hi] of [[198,342],[497,712]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',seed:key==='reply'?47:key==='edge'?49:undefined,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(key==='reply'&&before.seed!==47)throw Error('The reply must use the rehearsal seed')
       if(!!clip.spec.photo!==cover||before.pair!=='bq'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const target='Rose bloom'
          window.filter=target
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          window.filter='Rose stem'
          const stem=[.219,.304,.389,.448,.514,.541,.611,.69,.846,.887].includes(t)?masks.measure(100).all[8]/m.scale**2:undefined
          window.filter='Gust'
          const wind=t>=.532&&t<=.569?masks.measure(100).all[8]/m.scale**2:undefined
          window.filter=null
          const check=clip.audience?audienceCheck(clip):undefined
          list.push({style,target,wind,stem,check,audience:clip.audience?.id,queen:m.all[6],queenArea:m.own[6],face:m.all[2],uncovered:m.alone[2],faceArea:m.own[2],source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,row})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+(process.env.DETAIL?'-detail':'')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Sniff',.181,.304],['Relief',.326,.49],['Gust',.514,.587],['Flip',.611,.69],['Duck',.731,.903]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
  const faces=all.filter(r=>r.autoZoom&&!r.cover&&r.t===.611)
  console.log('Reactions upside down',faces.map(r=>[r.style,r.seat,r.face,r.faceArea,r.queen,r.queenArea]))
  const grips=all.filter(r=>r.autoZoom&&r.stem!==undefined)
  console.log('Grip',grips.length,'samples',grips.filter(r=>!r.stem).length,'hidden',Math.min(...grips.map(r=>r.stem)).toFixed(1),'minimum area')
  const checks=all.filter(r=>r.check)
  const hits=checks.filter(r=>r.check.cross>2||r.check.depth>.002)
  console.log('Audience',checks.length,'samples',hits.length,'contacts')
  if(hits.length)process.exitCode=1
  const breeze=all.filter(r=>r.wind!==undefined&&r.autoZoom)
  console.log('Wind',breeze.length,'samples',Math.min(...breeze.map(r=>r.wind)).toFixed(1),'minimum area')
  if(breeze.some(r=>!r.wind))process.exitCode=1
  if(faces.some(r=>!r.faceArea||r.face<.75*r.faceArea||!r.queenArea||r.queen<.75*r.queenArea))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',seed:key==='reply'?47:key==='edge'?49:undefined,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.219,.304,.389,.49,.514,.541,.611,.69,.846,.887])){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[numbered?key+'-line'+numbered:key,wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
       console.log(file,seed,duration,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
     await p.evaluate(()=>{
       const clip=game.main.motion
       game.main.tick(clip.start+clip.duration+1)
       const {move,piece,captured}=clip.turn.result
       if(stage.actors.get(piece.id)?.square!==move.to||stage.actors.has(captured.id)||stage.props.root.visible)
         throw Error('Incorrect bishop landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
