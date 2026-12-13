import {patch} from './patch.mjs'
import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const wide=!!process.env.WIDE
const styles=process.env.STYLE?[process.env.STYLE]:['court','festival','modern','medieval']
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[patch,{name:'last-petal-probe',enforce:'pre',transform(source,id){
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
   for(const line of ['e2e4 d7d5 e4d5 d8d5','d2d4 e7e5 d4e5 d7d5 d1d5']){
     let before=createPosition()
     for(const code of line.split(' ')){
       const m=legalMoves(before).find(m=>m.from===parseSquare(code.slice(0,2))&&m.to===parseSquare(code.slice(2)))
       if(!m)throw Error(code)
       const result=play(before,m)
       if(result.piece.role==='q')study.register([{key:code,move:code,side:0,positions:[before],m,index:518,pair:'qp',
         actors:before.board.filter(Boolean).length,san:result.san,color:result.piece.color}])
       before=result.position
     }
   }
   window.cast=(key,style,seat,cover,autoZoom,draw)=>{
     const {positions,side,m}=study.item(key)
     const board=positions[side].board
     const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
     game.apply=function(options,photos,orient){return apply.call(this,options,cover?pics:photos,orient)}
     const lang=seat==='w'?'ru':'en'
     const scene=study.start({key,style,seat,take:'first',lang,trial:'current',draw,autoZoom,row:1})
     if(!!game.main.motion.spec.photo!==cover||scene.take!=='first'||scene.pair!=='qp')throw Error(JSON.stringify(scene))
     return scene
   }
 })

 const all=[]
 const times=[.328,.39,.432,.478,.502,.522,.542,.568,.596,.624,.659,.682,.812]
 for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,quick})=>{
     const list=[]
     for(const key of quick?['d8d5']:['d8d5','d1d5','dense-qp'])for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       const before=cast(key,style,seat,cover,autoZoom,false)
       const clip=game.main.motion
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          window.filter=t<.45||t>.7?'Three roses':'Whole petal'
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          window.filter=null
          list.push({key,style,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,quick:!!process.env.QUICK})
   all.push(...records)
   console.log(style,cover,Math.min(...records.map(r=>r.px)).toFixed(1))
 }
 writeFileSync(base+'.cache/prop-'+(desktop?'desktop':'phone')+'.json',JSON.stringify(all))
 for(const autoZoom of [true,false])for(const watch of [true,false]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&(r.t<.45||r.t>.7)===watch)
   console.log(autoZoom?'Close-up':'Board',watch?'Roses':'Petal')
   const scores=rows.map(r=>r.px)
   console.log(rows.length,'shots',rows.filter(r=>r.visible===0).length,'invisible',
     rows.filter(r=>r.own>0&&r.visible<r.own/2).length,'over half behind the base or crowd',
     Math.min(...rows.map(r=>r.visible/r.alone)).toFixed(3),'minimum fraction clear of spectators',
     Math.min(...scores).toFixed(1),'minimum',Math.round(scores.reduce((a,b)=>a+b,0)/rows.length),'mean',
     Math.min(...rows.map(r=>r.margin)),'minimum margin')
 }
 if(all.some(r=>r.caption||r.crop||r.autoZoom&&!r.visible))process.exitCode=1
 if(!process.env.QUICK){
   for(const [style,key,seat,cover] of desktop?
    [['medieval','d8d5','b',false],['festival','d1d5','w',true],['court','dense-qp','w',false]]:
    [['modern','d8d5','w',false],['court','d1d5','b',true],['festival','dense-qp','b',false]]){
     const {seed,duration}=await p.evaluate(args=>cast(...args,true),[key,style,seat,cover,!wide])
     await p.waitForTimeout(120)
     for(const t of [.39,.478,.522,.596,.659]){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
       console.log(file,seed,duration,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
     await p.evaluate(()=>{
       const clip=game.main.motion
       game.main.tick(clip.start+clip.duration+1)
       const {move,piece,captured}=clip.turn.result
       if(stage.actors.get(piece.id)?.square!==move.to||stage.actors.has(captured.id)||stage.props.root.visible)
         throw Error('Incorrect Q×P landing')
     })
   }
 }
}finally{await b?.close();await server.close()}
