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
const key=process.env.GAME||'reply'
const parts=['Pump foot','Bellows','Air hose','Quick release','Court dress','Gold star','Escaping air']
// The live fixture divides the row selector by three. This encore has
// five exchanges including the house reading for the current set.
const numbered=process.env.LINE
const row=(Number(numbered??3)+.5)*3/5-.05
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'inflation-depth',enforce:'pre',transform(source,id){
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Count each prop separately in the same opaque depth pass.
   // Preserve the original combined count for cropping and captions.
   for(const token of ['mesh:o,tag:9','()=>Array(10)','arr[8],arr[9]]'])
     if(!source.includes(token))throw Error('Review mask layout changed')
   return source.replace('mesh:o,tag:9',`mesh:o,tag:9+${JSON.stringify(parts)}.indexOf(o.name)`)
     .replace('()=>Array(10)','()=>Array(16)')
     .replace('arr[8],arr[9]]','arr[8],arr.slice(9).reduce((a,b)=>a+b,0),...arr.slice(9)]')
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
   if(['reply','edge','centre','far'].includes(key)){
     const {reply}=await import('/work/ru-inflation/reply.ts')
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
 const times=process.env.SHOTS?[]:[.125,.163,.185,.211,.237,.252,.273,.303,.322,.34,.352,.367,.389,.412,.431,.448,.465,.482,.5,.514,.526,.537,.549,.56,.575,.583,.602,.621,.637,.657,.67,.688,.712,.723,.74,.756,.778,.795,.824,.845,.862,.884,.903,.921,.945]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Follow the pump, the flight and the hiccup.
   for(const [lo,hi] of [[156,577],[584,755],[812,938]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row,parts})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(before.slowCaptures!==window.slowCaptures||window.rehearsalSeed&&before.seed!==window.rehearsalSeed)
         throw Error('Unexpected speed or rehearsal seed')
       if(!!clip.spec.photo!==cover||before.pair!=='kp'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const target=t<.335?'Bellows':t<.441?'Air hose':t<.546?'Gold star':'Court dress'
          const tag=9+parts.indexOf(target)
          const visible=m.all[tag],own=m.own[tag],alone=m.alone[tag]
          list.push({style,target,angle:clip.angle,audience:clip.audience,lead:m.all[2],leadArea:m.own[2],
           face:m.all[6],uncovered:m.alone[6],faceArea:m.own[6],source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           parts:m.all.slice(9),text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,row,parts})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+(process.env.DETAIL?'-detail':'')+(slow?'':'-fast')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Bellows',.163,.333],['Hose',.338,.431],['Medal',.46,.54],['Jacket',.55,.622]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(autoZoom&&px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
  const faces=all.filter(r=>r.autoZoom&&!r.cover&&r.t===.5)
  console.log('Expressions at poster',faces.map(r=>[r.style,r.seat,r.face,r.faceArea]))
  if(faces.some(r=>!r.faceArea||r.face<.85*r.faceArea||!r.leadArea||r.lead<.85*r.leadArea))process.exitCode=1
  const answer=all.filter(r=>r.autoZoom&&!r.cover&&(r.t===.845||r.t===.903))
  console.log('Expressions during answer',answer.map(r=>[r.style,r.seat,r.t,r.lead,r.leadArea,r.aim[0]]))
  if(answer.some(r=>!r.leadArea||r.lead<.85*r.leadArea||r.aim[0]<.45))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.163,.252,.352,.465,.5,.552,.583,.657,.903])){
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
