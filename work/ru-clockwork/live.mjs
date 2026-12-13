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
const key=process.env.GAME||'spanish-reply'
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'clockwork-depth',enforce:'pre',transform(source,id){
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Keep the actual depth buffer. Give the key and both cups their
   // own tags instead of counting every prop together.
   if(!source.includes('mesh:o,tag:9')||!source.includes('arr[8],arr[9]]'))throw Error('Review mask tags')
   return source.replace("mesh:o,tag:9","mesh:o,tag:({'Turnkey':10,'Treble bell':11,'Bass bell':12})[o.name]??9")
     .replace('Array(10).fill(0)','Array(13).fill(0)')
     .replace('arr[8],arr[9]]','arr[8],arr[9]+arr[10]+arr[11]+arr[12],arr[10],arr[11],arr[12]]')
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
   if(key==='front-row'){
     // White takes on c3 before either side has lost a piece.
     const {createPosition,legalMoves,parseSquare,play}=await import('/work/chess/index.ts')
     let p=createPosition()
     const step=uci=>{
       const m=legalMoves(p).find(m=>m.from===parseSquare(uci.slice(0,2))&&m.to===parseSquare(uci.slice(2)))
       if(!m)throw Error('Illegal move '+uci)
       return m
     }
     const line='a2a3 e7e5 h2h3 f8b4 a3a4 b4c3 b2c3'
     for(const uci of line.split(' ').slice(0,-1))p=play(p,step(uci)).position
     const move='b2c3',m=step(move)
     const {piece,captured,san}=play(p,m)
     study.register([{key,line,m,move,positions:[p],side:0,index:518,san,actors:p.board.filter(Boolean).length,
       pair:piece.role+captured.role,color:piece.color,group:'opening'}])
   }
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },key)

 const all=[]
 const times=process.env.SHOTS?[]:[.159,.213,.241,.277,.327,.364,.403,.439,.462,.481,.514,.545,.566,.588,.612,.637,.656,.675,.721,.748,.795,.853,.887]
 if(process.env.DETAIL&&!process.env.SHOTS){
   // Extra samples at the narrowest sweep of the key and the top of the flight.
   for(const [lo,hi] of [[245,315],[535,686]]){
     for(let i=lo;i<=hi;i+=3)if(!times.includes(i/1000))times.push(i/1000)
   }
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.pair!=='pb'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const [keyPx,treble,bass]=m.all.slice(9).map(count=>count/m.scale**2)
          const px=t<=.514?keyPx:treble+bass
          list.push({style,keyPx,treble,bass,source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,px,
           text:document.querySelector('#bubble').innerText,who:m.block,full:m.all[8],margin:m.margin,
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
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Key',.213,.514],['Flying bells',.545,.656],['Pawn’s bells',.675,.887]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  const bells=all.filter(row=>row.t>=.213).flatMap(row=>[row.treble,row.bass])
  console.log('Single bells',bells.length,'samples',Math.min(...bells).toFixed(1),'minimum area')
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop||r.t>=.213&&(!r.px||!r.treble||!r.bass)))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key})
     await p.waitForTimeout(120)
     for(const t of [.213,.277,.327,.462,.514,.594,.675,.853]){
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
         throw Error('Incorrect pawn landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
