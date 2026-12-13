// Local blocking experiment for the hidden conducting hand.
// Changes to the pose and the hand mask exist only inside this Vite session.
import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const server=await createServer({configFile:false,cacheDir:base+'vite-hand',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[{name:'temporary-gesture',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/choreography/captures.ts')){
     if(!source.includes("hand(p, s, down, .052, -.054, .27, -2.166, 'point')"))throw Error('Changed dance')
     return source.replace("['Bring the house down', ({ p, s, t, offer", "['Bring the house down', ({ spec, p, s, t, offer")
       .replace("hand(p, s, offer, .086, .43, .097, -.537, 'point')", `
       const pose=globalThis.testPose??{}
       const glove=pose.sign?pose.sign*spec.cameraSide:s
       globalThis.conductor=glove
       hand(p,glove,offer,.086,.43,.097,-.537,'point')`)
       .replace("hand(p, s, down, .052, -.054, .27, -2.166, 'point')", `
       hand(p,glove,down,pose.x??.052,pose.y??-.054,pose.z??.27,-2.166,'point')`)
   }
   if(id.endsWith('/work/critic-sight/masks.js'))return source.replace('o===hand1||o===hand2?4:', 'o===(globalThis.conductor<0?hand1:hand2)?4:')
   if(id.endsWith('/src/art/show.ts'))return source.replace('propAt[spec.role+spec.captured]', 'globalThis.testPose?.mark??propAt[spec.role+spec.captured]')
 }}]})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ru-RU'})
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
   const {positions,side,m}=study.item('dense-qr')
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 })
 const attempts={original:{},midpoint:{mark:.4},near:{sign:1},far:{sign:-1},
    higher:{y:.245},close:{sign:1,y:.245},upper:{sign:-1,y:.245},
    raised:{sign:1,y:.32,x:-.07,z:.27},outer:{sign:-1,y:.32,x:-.07,z:.27}}
 const all=[]
 for(const style of ['court','festival','modern','medieval'])for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,attempts})=>{
     const list=[]
     for(const seat of ['w','b'])for(const [trial,pose] of Object.entries(attempts)){
       Object.assign(window,{cover,testPose:pose})
       const before=study.start({key:'dense-qr',style,seat,take:'first',lang:'ru',trial:'current',draw:false})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover)throw Error('photo mismatch')
       for(const t of [.471,.502,.534,.572,.604]){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const visible=m.all[3],own=m.own[3],alone=m.alone[3]
          list.push({trial,style,cover,seat,t,sign:window.conductor,visible,own,alone,
           px:visible/m.scale**2,who:m.block,watch:clip.audience?.square})
       }
     }
     return list
   },{style,cover,attempts})
   all.push(...records)
   console.log(style,cover,records.length)
 }
 writeFileSync(base+'.cache/hand.json',JSON.stringify(all))
 for(const [trial,pose] of Object.entries(attempts)){
   const rows=all.filter(r=>r.trial===trial)
   const scores=rows.map(r=>r.px)
   console.log(trial,rows.filter(r=>r.visible===0).length,'invisible',
     rows.filter(r=>r.px<15).length,'under 15 CSS px²',
     rows.filter(r=>r.own>0&&r.visible<r.own/2).length,'over half hidden',
     Math.min(...scores).toFixed(1),'minimum',Math.round(scores.reduce((a,b)=>a+b,0)/rows.length),'mean')
 }
 for(const trial of ['original','higher','raised','upper','outer'])for(const seat of ['w','b']){
   await p.evaluate(({pose,seat})=>{
      Object.assign(window,{cover:true,testPose:pose})
      study.start({key:'dense-qr',style:'festival',seat,take:'first',lang:'ru',trial:'current',draw:true})
   },{pose:attempts[trial],seat})
   await p.waitForTimeout(120)
   await p.evaluate(()=>study.at(study.beat(.534)))
   await p.screenshot({path:base+'screens/hand-'+trial+'-'+seat+'.png'})
 }
}finally{await b?.close();await server.close()}
