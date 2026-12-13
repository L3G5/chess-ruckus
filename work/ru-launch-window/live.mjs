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
const key=process.env.GAME||'dense-br'
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'launch-window-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/live.js')){
     // The selected routine depends on both previous captures and the
     // initial pieces. Keep White's previous Bxa8 in the match history.
     const init='game.match=new Match(options,positions)'
     if(!source.includes(init))throw Error('Live match setup changed')
     return source.replace(init,init+"; if(key==='reply') window.opening(game.match)")
   }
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
   const apply=game.apply
   const sheet=document.createElement('canvas')
   sheet.width=sheet.height=128
   const g=sheet.getContext('2d')
   g.fillStyle='#51d2c2';g.fillRect(0,0,128,128);g.fillStyle='#141b2d'
   for(const x of [40,88]){g.beginPath();g.arc(x,45,8,0,Math.PI*2);g.fill()}
   g.lineWidth=7;g.strokeStyle='#141b2d';g.beginPath();g.arc(64,68,29,.2,Math.PI-.2);g.stroke()
   if(key==='reply'){
     const {reply}=await import('/work/ru-launch-window/reply.ts')
     const {record,game:opening}=reply()
     study.register([record])
     window.opening=match=>{
       const full=new match.constructor(match.options)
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
 const times=process.env.SHOTS?[]:[.144,.178,.207,.265,.326,.36,.398,.417,.45,.475,.5,.533,.541,.557,.581,.611,.632,.655,.672,.698,.731,.752,.771,.795,.821,.855,.87,.894]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Follow the roll, the return and the opening spread.
   for(const [lo,hi] of [[144,329],[394,889]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,seed:key==='reply'?47:undefined,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(key==='reply'&&before.seed!==47)throw Error('The reply must use the rehearsal seed')
       if(!before.dialogue||!!clip.spec.photo!==cover||before.pair!=='br'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const target='Late edition'
          window.filter=target
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          const print=t>=.752?['Moonrise','Stop press'].map(name=>{
            window.filter=name
            return masks.measure(100).all[8]/m.scale**2
          }):[]
          window.filter=null
          list.push({style,target,print,source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+(process.env.DETAIL?'-detail':'')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Offer',.178,.398],['Toss',.417,.533],['Rebound',.541,.672],['Paper',.752,.894]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  for(const autoZoom of [true,false])for(const [i,element] of ['Moon','Flying rook'].entries()){
    const print=all.filter(r=>r.autoZoom===autoZoom&&r.t>=.752&&r.t<=.87).map(row=>row.print[i])
    console.log(autoZoom?'Close-up':'Board',element,print.length,'samples',Math.min(...print).toFixed(1),'minimum area')
    if(print.some(px=>!px))process.exitCode=1
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop||!r.text.trim()||r.t>=.178&&r.t<=.894&&!r.visible))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key})=>{
       window.cover=cover
       return study.start({key,style,seat,seed:key==='reply'?47:undefined,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key})
     await p.waitForTimeout(120)
     for(const t of [.207,.326,.398,.5,.541,.59,.672,.752,.855]){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[key,wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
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
