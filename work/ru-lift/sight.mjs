import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const server=await createServer({configFile:false,cacheDir:base+'vite-hand',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[{name:'one-glove',enforce:'pre',transform(source,id){

   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Only the camera-side glove counts. Keep the other glove in the depth buffer.
   const match='o===hand1||o===hand2?4:'
   if(!source.includes(match))throw Error('Review the glove mask')
   return source.replace(match, 'o===(game.main.motion.spec.cameraSide>0?hand1:hand2)?4:')
 }}]})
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
 await p.evaluate(async()=>{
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
   const {positions,side,m}=study.item('dense-kn')
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 })

 const all=[]
 const times=[.266,.371,.405,.447,.471,.502,.534,.572,.604,.647]
 for(const style of ['court','festival','modern','medieval'])for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times})=>{
     const list=[]
     for(const seat of ['w','b']){
       window.cover=cover
       const before=study.start({key:'dense-kn',style,seat,take:'first',lang:'ru',trial:'current',draw:false})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.move!=='e1f2'||before.san!=='Kxf2'||before.actors!==26||before.seed!==45||before.take!=='first')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const visible=m.all[7],own=m.own[7],alone=m.alone[7]
          list.push({style,cover,seat,t,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,watch:clip.audience?.square,margin:m.margin,
           crop:m.crop[0]+m.crop[4],caption:m.caption[0]+m.caption[4],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times})
   all.push(...records)
   console.log(style,cover,Math.min(...records.map(r=>r.px)).toFixed(1))
 }
 writeFileSync(base+'.cache/hand-'+(desktop?'desktop':'phone')+'.json',JSON.stringify(all))
 for(const rows of [all.filter(r=>[.471,.502,.534,.572,.604].includes(r.t)),all]){
   const scores=rows.map(r=>r.px)
   console.log(rows.length,'shots',rows.filter(r=>r.visible===0).length,'invisible',
     rows.filter(r=>r.own>0&&r.visible<r.own/2).length,'over half behind the base or crowd',
     Math.min(...rows.map(r=>r.visible/r.alone)).toFixed(3),'minimum fraction clear of spectators',
     Math.min(...scores).toFixed(1),'minimum',Math.round(scores.reduce((a,b)=>a+b,0)/rows.length),'mean',
     Math.min(...rows.map(r=>r.margin)),'minimum margin')
 }
 if(all.some(r=>!r.visible||r.visible<r.alone/2||r.caption||r.crop))process.exitCode=1
 if(!process.env.QUICK){
   for(const [style,seat,cover] of desktop?[['medieval','w',false],['festival','b',true]]:[['court','b',false],['modern','w',false]]){
     const {seed,duration}=await p.evaluate(({style,seat,cover})=>{
       window.cover=cover
       return study.start({key:'dense-kn',style,seat,take:'first',lang:'ru',trial:'current',draw:true})
     },{style,seat,cover})
     await p.waitForTimeout(120)
     for(const t of [.447,.567,.625]){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[style,seat,desktop?'desktop':'phone',Math.round(t*1000)].join('-')
       console.log(file,seed,duration,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
   }
 }
}finally{await b?.close();await server.close()}
