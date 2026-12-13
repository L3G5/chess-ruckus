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
const key=process.env.GAME||'sacrifice'
const lang=process.env.READING==='en'?'en':'ru'
const server=await createServer({configFile:false,cacheDir:base+(key==='duck'?'vite-duck':'vite-live'),
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'source-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/fixtures.js'))return source.replace("line('scandi'",`
     line('sacrifice','opening','e2e4 e7e5 f1c4 b8c6 c4f7')
     line('duck','edge','e2e3 h7h6 g2g4 b7b5 f1b5 b8a6 b5d7 d8d7 c2c4 c8b7 e1e2 a8c8 d2d3 h8h7 c1d2 d7d4 g1h3 d4f4 e3f4 b7h1 f2f3 a6b4 e2e3 b4d3 d2c3 c8d8 c3f6 d3f4 f6g7')
     line('one-step','opening','e2e4 e7e5 f1b5 a7a6 b5a6')
     line('scandi'`)
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Leave the opaque depth buffer intact while counting one prop.
   if(!source.includes('mesh:o,tag:9'))throw Error('Review mask tags')
   return source.replace('mesh:o,tag:9',`mesh:o,tag:window.filter&&
     !(o.name===window.filter||o.parent.name===window.filter)?0:9`)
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
 await p.goto(url+'?lang='+lang)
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
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },key)

 const all=[]
 const times=process.env.SHOTS?[]:[.234,.313,.354,.401,.434,.459,.487,.548,.584,.62,.661,.699]
 for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,lang})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'first',frequency:'often',row:.58,lang,trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.pair!=='bp'||before.take!=='first')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          window.filter='Silver microphone'
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          window.filter=null
          list.push({style,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           audience:clip.audience?.id,faces:[m.all[1],m.all[5]],aloneFaces:[m.own[1],m.own[5]],expressions:[m.all[2],m.all[6]],
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,lang})
   all.push(...records)
   if(records.length)console.log(style,cover,Math.min(...records.map(r=>r.px)).toFixed(1))
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS)for(const autoZoom of [true,false])for(const before of [true,false]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&(r.t<.48)===before)
   console.log(autoZoom?'Close-up':'Board',before?'Question':'Answer')
   const scores=rows.map(r=>r.px)
   console.log(rows.length,'shots',rows.filter(r=>r.visible===0).length,'invisible',
     rows.filter(r=>r.own>0&&r.visible<r.own/2).length,'over half behind the base or crowd',
     Math.min(...rows.map(r=>r.visible/r.alone)).toFixed(3),'minimum fraction clear of spectators',
     Math.min(...scores).toFixed(1),'minimum',Math.round(scores.reduce((a,b)=>a+b,0)/rows.length),'mean',
     Math.min(...rows.map(r=>r.margin)),'minimum margin')
 }
 // The pawn has left the shot by the last two measurements.
 if(all.length)for(const autoZoom of [true,false]){
   const faces=all.filter(r=>r.autoZoom===autoZoom).flatMap(r=>
     (r.t>.62?[0]:[0,1]).map(i=>({fraction:r.faces[i]/r.aloneFaces[i],aim:r.aim[i],
       missing:!r.faces[i]||(!r.cover&&!r.expressions[i])})))
   console.log(autoZoom?'Close-up':'Board',faces.length,'heads',
     'minimum fraction visible',Math.min(...faces.map(f=>f.fraction)).toFixed(4),
     'minimum facing cosine',Math.min(...faces.map(f=>f.aim)).toFixed(3))
   if(faces.some(f=>f.missing||f.aim<=0||f.fraction<.9))process.exitCode=1
 }
 if(all.some(r=>!r.visible||r.caption||r.crop))process.exitCode=1
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,lang})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'first',frequency:'often',row:.58,lang,trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,lang})
     await p.waitForTimeout(120)
     for(const t of [.354,.434,.487,.548,.584,.699]){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[lang==='en'?'en-'+key:key,wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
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
}finally{await b?.close();await server.close()}
