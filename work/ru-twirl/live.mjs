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
const key=process.env.GAME||'dense-kr'
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'twirl-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/fixtures.js'))return source.replace("line('scandi'",`
     line('file-kr','opening','e2e4 h7h5 e4e5 h8h6 a2a3 h6e6 d2d3 e6e5 f1e2 e5e2 e1e2')
     line('scandi'`)
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Leave the opaque depth buffer intact while counting one prop.
   const hands='o===hand1||o===hand2?4:'
   if(!source.includes('mesh:o,tag:9')||!source.includes(hands))throw Error('Review mask tags')
   source=source.replace(hands,'o===((key?-1:1)*window.claspSign<0?hand1:hand2)?4:')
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
 const times=process.env.SHOTS?[]:[.292,.323,.353,.402,.459,.47,.498,.522,.54,.551,.583,.601,.622,.679,.795,.862]
 for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.pair!=='kr'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          window.claspSign=clip.spec.cameraSide*(style==='court'&&cover&&t<.37?-1:1)
          const m=masks.measure(100)
          window.filter='Gallery'
          const prop=masks.measure(100)
          const visible=prop.all[8],own=prop.own[8],alone=prop.alone[8]
          window.filter=null
          list.push({style,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,palms:[3,7].map(i=>[m.all[i]/m.scale**2,m.all[i]/m.own[i]]),full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key})
   all.push(...records)
   console.log(style,cover,'complete')
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS)for(const autoZoom of [true,false])for(const before of [true,false]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=.459&&r.t<=.622&&(r.t<.52)===before)
   console.log(autoZoom?'Close-up':'Board',before?'First floor':'Both floors')
   const scores=rows.map(r=>r.px)
   console.log(rows.length,'shots',rows.filter(r=>r.visible===0).length,'invisible',
     rows.filter(r=>r.own>0&&r.visible<r.own/2).length,'over half behind the base or crowd',
     Math.min(...rows.map(r=>r.visible/r.alone)).toFixed(3),'minimum fraction clear of spectators',
     Math.min(...scores).toFixed(1),'minimum',Math.round(scores.reduce((a,b)=>a+b,0)/rows.length),'mean',
     Math.min(...rows.map(r=>r.margin)),'minimum margin')
 }
 if(all.length){
   console.log('overlap',all.filter(r=>r.caption).length,'crop',all.filter(r=>r.crop).length,all.length,'scenes')
   for(const autoZoom of [true,false]){
     const samples=all.filter(r=>r.autoZoom===autoZoom&&r.t<=.353)
     const px=samples.map(r=>r.palms[0][0]+r.palms[1][0])
     console.log(autoZoom?'Close-up':'Board',samples.length,'pairs of palms',Math.min(...px).toFixed(1),'min area',
       px.filter(x=>x===0).length,'invisible')
   }
 }
 if(all.some(r=>r.caption||r.crop||r.t>=.459&&r.t<=.622&&!r.visible||
   r.t<=.353&&r.palms.every(a=>!a[0])))process.exitCode=1
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',row:2.89,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key})
     await p.waitForTimeout(120)
     for(const t of [.292,.459,.531,.601,.795]){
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
         throw Error('Incorrect king landing')
     })
   }
 }
}finally{await b?.close();await server.close()}
