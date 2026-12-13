import { preview } from './rehearse.mjs'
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
 plugins:[preview,{name:'one-glove',enforce:'pre',transform(source,id){

   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Only the waving glove counts. Keep the other glove in the depth buffer.
   const match='o===hand1||o===hand2?4:'
   if(!source.includes(match))throw Error('Review the glove mask')
   return source.replace(match, 'o===(-game.main.motion.spec.cameraSide<0?hand1:hand2)?4:')
 }}]})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({hasTouch:!desktop,isMobile:!desktop,viewport:desktop?{width:1280,height:840}:{width:390,height:844},deviceScaleFactor:1,locale:'ru-RU'})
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
   const {createPosition,legalMoves,play,parseSquare}=await import('/work/chess/index.ts')
   for(const line of ['e2e4 d7d5 e4e5 d8d6 e5d6','d2d4 e7e5 d1d3 e5e4 a2a3 e4d3']){
     let before=createPosition()
     for(const code of line.split(' ')){
       const m=legalMoves(before).find(m=>m.from===parseSquare(code.slice(0,2))&&m.to===parseSquare(code.slice(2)))
       if(!m)throw Error(code)
       const result=play(before,m)
       if(result.captured)study.register([{key:code,move:code,side:0,positions:[before],m,index:518,pair:'pq',
          actors:before.board.filter(Boolean).length,san:result.san,color:result.piece.color}])
       before=result.position
     }
   }
   window.startShot=(key,style,seat,cover,lang,draw)=>{
     const {positions,side,m}=study.item(key)
     const board=positions[side].board
     const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
     game.apply=function(options,photos,orient){return apply.call(this,options,cover?pics:photos,orient)}
     const scene=study.start({key,style,seat,take:'first',lang,trial:'current',draw,row:0,autoZoom:!window.wide})
     const spec=game.main.motion.spec
     if(spec.photo!==cover||scene.pair!=='pq'||scene.take!=='first'||spec.encore||spec.interlude)throw Error(JSON.stringify(scene))
     return scene
   }
 })
 await p.evaluate(wide=>window.wide=wide,!!process.env.WIDE)
 const all=[]
 const times=[.193,.247,.276,.305,.342,.361,.411,.451,.49,.516,.554,.58,.621,.652,.69,.736,.795]
 for(const style of ['court','festival','medieval','modern']){
   const records=await p.evaluate(({style,times,quick})=>{
     const samples=[]
     for(const key of quick?['e5d6']:['e5d6','e4d3','dense-pq']){
       for(const cover of [false,true])for(const seat of ['w','b']){
         const lang=key==='e4d3'?'en':'ru'
         const scene=startShot(key,style,seat,cover,lang,false)
         const spec=game.main.motion.spec
         for(const t of times){
           study.at(study.beat(t))
           const m=masks.measure(140)
           const metrics=i=>({px:m.all[i]/m.scale**2,share:m.all[i]/Math.max(1,m.own[i])})
           samples.push({style,key,cover,seat,lang,t,sign:spec.cameraSide,seed:scene.seed,
            pawn:metrics(3),queen:metrics(7),glove:metrics(8),faces:[metrics(1),metrics(5)],margin:m.margin,who:m.block,
            crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8]})
         }
       }
     }
     return samples
   },{style,times,quick:!!process.env.QUICK})
   all.push(...records)
 }
 const size=(desktop?'desktop':'phone')+(process.env.WIDE?'-wide':'')
 writeFileSync(base+'.cache/hand-'+size+'.json',JSON.stringify(all))
 const synch=all.filter(r=>r.t>=.276&&r.t<=.361)
 const big=all.filter(r=>r.t>=.49&&r.t<=.736)
 console.log(size,all.length,'frames',Math.min(...all.map(r=>r.margin)).toFixed(1),'px margin',
   all.filter(r=>r.crop||r.caption).length,'clipped or captioned')
 for(const [rows,prop] of [[synch,'pawn'],[synch,'queen'],[big,'glove']]){
   const worst=rows.slice().sort((a,b)=>a[prop].share-b[prop].share)[0]
   console.log(prop,rows.length,'samples',Math.min(...rows.map(r=>r[prop].px)).toFixed(1),'minimum CSS px²',
    (100*worst[prop].share).toFixed(1)+'% visible',worst.style,worst.key,worst.seat,worst.cover,worst.t)
   if(rows.some(r=>r[prop].share<.5))process.exitCode=1
 }
 if(all.some(r=>r.crop||r.caption))process.exitCode=1
 if(!process.env.QUICK){
   const shots=process.env.ALL?['court','festival','modern','medieval'].flatMap(style=>['w','b'].flatMap(seat=>[true,false].map(cover=>[style,seat==='w'?'e5d6':'e4d3',seat,cover,cover?'en':'ru']))):desktop
      ?[['medieval','e5d6','b',false,'ru'],['festival','e4d3','w',true,'en'],['court','dense-pq','w',false,'en']]
      :[['modern','e5d6','w',false,'en'],['court','e4d3','b',true,'ru'],['festival','dense-pq','b',false,'ru']]
   for(const [style,key,seat,cover,lang] of shots){
     const scene=await p.evaluate(args=>startShot(...args,true),[key,style,seat,cover,lang])
     await p.waitForTimeout(160)
     console.log(style,scene.san,scene.actors,scene.seed,scene.duration)
     for(const t of [.193,.305,.49,.554,.621,.736]){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[size,style,key,seat,lang,Math.round(t*1000)].join('-')
       console.log(file,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
     await p.evaluate(()=>{
       const clip=game.main.motion
       game.main.tick(clip.start+clip.duration+1)
       const {move,piece,captured}=clip.turn.result
       if(stage.actors.get(piece.id)?.square!==move.to||stage.actors.has(captured.id)||stage.props.root.visible)
         throw Error('Unexpected landing')
     })
   }
 }
}finally{await b?.close();await server.close()}
