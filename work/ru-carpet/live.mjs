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
 plugins:[insert(),{name:'carpet-depth',enforce:'pre',transform(source,id){
   // Split the two tiny details out of the depth mask without altering the game.
   if(id.endsWith('/work/critic-sight/masks.js')){
     const code=source.replace('mesh:o,tag:9','mesh:o,tag:o.name==="Embroidery"?10:o.name==="Sale tag"?11:9')
       .replace('Array(10).fill(0)','Array(12).fill(0)')
       .replace('arr[8],arr[9]]}', 'arr[8],arr[9]+arr[10]+arr[11],arr[10],arr[11]]}')
     if(!code.includes('arr[11]]}'))throw Error('Depth mask changed')
     return code
   }
   if(id.endsWith('/work/critic-sight/live.js')){
     // Keep the first R × Q in the history so the next one is the encore.
     const init='game.match=new Match(options,positions)'
     if(!source.includes(init))throw Error('Live match setup changed')
     return source.replace(init,init+"; if(key==='reply'||key==='edge') window.opening(options)")
   }
 }}]
})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({viewport:desktop?{width:1280,height:840}:{width:390,height:844},deviceScaleFactor:1,isMobile:!desktop,hasTouch:!desktop,locale:'ru-RU'})
 p.on('pageerror',e=>{console.error(e.stack);process.exitCode=1})
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await p.goto(url+'?lang=ru')
 await p.waitForFunction(()=>window.game?.time>80)
 await p.evaluate(async key=>{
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
   if(key==='reply'||key==='edge'){
     const {reply}=await import('/work/ru-carpet/reply.ts')
     const {record,game:opening}=reply(key==='edge')
     study.register([record])
     window.opening=options=>{
       const full=new opening.constructor(options)
       for(const turn of opening.turns.slice(0,-1))full.push(0,turn.result.move,turn.seed)
       game.match=full
     }
   }
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },key)

 const all=[]
 const times=process.env.SHOTS?[]:[.141,.164,.189,.218,.227,.243,.264,.292,.318,.341,.359,.378,.408,.435,.448,.463,.482,.505,.522,.532,.541,.53,.565,.583,.597,.619,.632,.643,.657,.686,.705,.729,.748,.795,.883]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Follow the toss, bow and landing at three-thousandth intervals.
   for(const [lo,hi] of [[145,395],[396,912]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',seed:key==='reply'?41:key==='edge'?42:undefined,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(key==='reply'&&before.seed!==41)throw Error('The reply must use the rehearsal seed')
       if(!before.dialogue||!!clip.spec.photo!==cover||before.pair!=='rq'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const target='Red carpet'
          // Count the whole prop layer, with separate readings for the
          // embroidered eyes and the Modern queen’s swinging tag.
          const visible=m.all[8],own=m.own[8],alone=m.alone[8]
          list.push({style,target,angle:clip.angle,audience:clip.audience,face:m.all[6],uncovered:m.alone[6],faceArea:m.own[6],source:before.san,count:before.actors,rookFace:m.all[2],rookOwn:m.own[2],hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           eyes:m.all[9],eyesOwn:m.own[9],eyesPx:m.all[9]/m.scale**2,tag:m.all[10],tagOwn:m.own[10],tagPx:m.all[10]/m.scale**2,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,margin:m.margin,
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
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Grip',.164,.227],["Step",.243,.435],["Flight",.448,.565],["Bow",.583,.729]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop||!r.text.trim()||r.t>=.164&&r.t<=.729&&!r.visible))process.exitCode=1
  const faces=all.filter(r=>r.autoZoom&&!r.cover&&r.t===.53)
  console.log('Expressions in the poster pose',faces.map(r=>[r.style,r.seat,r.rookFace,r.rookOwn,r.face,r.faceArea]))
  const poses=all.filter(r=>r.autoZoom&&r.t===.53)
  console.log('Poster eyes and tags',poses.map(r=>[r.style,r.seat,r.cover,Math.round(r.eyesPx),Math.round(r.tagPx)]))
  if(poses.some(r=>!r.eyes||r.eyes<.8*r.eyesOwn||r.style==='modern'&&!r.tag))process.exitCode=1
  if(faces.some(r=>!r.faceArea||r.face<.75*r.faceArea))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',seed:key==='reply'?41:key==='edge'?42:undefined,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.164,.227,.293,.359,.435,.494,.542,.565,.643,.729,.883])){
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
         throw Error('Incorrect rook landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
