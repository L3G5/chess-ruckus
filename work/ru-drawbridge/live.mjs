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
const key=process.env.GAME||'bridge-h6'
const reading=Number(process.env.ROW??2.89)
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'drawbridge-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/fixtures.js'))return source.replace("line('scandi'",`
     line('bridge-h6','edge','g1f3 h7h5 f3h4 h8h6 h4f5 b7b6 f5h6')
     line('bridge-a3','edge','a2a4 b8c6 a1a3 c6a5 b2b3 a5c4 d2d3 c4a3')
     line('bridge-d5','opening','g1f3 a7a5 f3e5 a8a6 e5c4 a6d6 c4e3 d6d5 e3d5')
     line('scandi'`)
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
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },key)

 const all=[]
 const times=process.env.SHOTS?[]:[.177,.216,.243,.281,.333,.385,.414,.44,.461,.48,.5,.515,.552,.581,.618,.646,.667,.69,.749,.814,.854,.917,.949]
 if(process.env.DETAIL&&!process.env.SHOTS){
   for(const [a,b] of [[238,384],[523,608]])for(let k=a;k<=b;k+=5)if(!times.includes(k/1000))times.push(k/1000)
   times.sort((a,b)=>a-b)
 }
 for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,reading})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',row:reading,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.pair!=='nr'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const tag=t<.223?'Cellar':t>.625?'Cellar key':'Drawbridge'
          window.filter=tag
          const visible=masks.measure(100).all[8]
          const detail=t>=.243&&t<=.581?['Cellar','Golden horseshoe'].map(name=>{
            window.filter=name
            return masks.measure(100).all[8]/m.scale**2
          }):[]
          window.filter=null
          list.push({style,detail,source:before.san,count:before.actors,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,
           faces:[m.all[1],m.all[5]],aloneFaces:[m.own[1],m.own[5]],expressions:[m.all[2],m.all[6]],
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,reading})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false]){
    const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=.243&&r.t<=.581)
    const px=rows.map(r=>r.px)
    const detail=rows.flatMap(r=>r.detail)
    const aim=rows.flatMap(r=>r.aim)
    const faces=rows.flatMap(r=>r.faces.map((n,i)=>n/r.aloneFaces[i]))
    const hidden=rows.filter(r=>!r.cover&&r.style!=='court').flatMap(r=>r.expressions).filter(x=>!x).length
    console.log(autoZoom?'Close-up':'Board',rows.length,'samples',
      'min bridge',Math.min(...px).toFixed(1),'min tower or shoe',Math.min(...detail).toFixed(1),'CSS px²',
      'min head fraction',Math.min(...faces).toFixed(3),'min aim',Math.min(...aim).toFixed(3),'missing expressions',hidden)
    const keys=all.filter(r=>r.autoZoom===autoZoom&&r.t>=.749&&r.t<=.854).map(r=>r.px)
    console.log('Min key',Math.min(...keys).toFixed(1),'CSS px²')
    if(px.some(v=>!v)||detail.some(v=>!v)||faces.some(v=>!v)||keys.some(v=>!v))process.exitCode=1
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop||r.t>=.949&&r.full))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,reading})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',row:reading,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,reading})
     await p.waitForTimeout(120)
     for(const t of [.243,.333,.461,.48,.515,.581,.618,.667,.854]){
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
         throw Error('Incorrect knight landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
