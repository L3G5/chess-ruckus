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
const key=process.env.GAME||'dense-pq'
const reading=Number(process.env.ROW??2.89)
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'staff-photo-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/fixtures.js'))return source.replace("line('scandi'",`
     line('e5d6','opening','e2e4 d7d5 e4e5 d8d6 e5d6')
     line('e4d3','opening','d2d4 e7e5 d1d3 e5e4 a2a3 e4d3')
     line('scandi'`)
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Count each object in the same depth buffer, including other pieces.
   if(!source.includes('mesh:o,tag:9')||!source.includes('arr[8],arr[9]]'))throw Error('Review mask tags')
   return source.replace("mesh:o,tag:9","mesh:o,tag:({'Camera body':10,'Brass lens':11,'Red bellows':12,'Canary':13,'Shutter flash':14,'Print white queen':15,'Print black queen':15})[o.name]??9")
     .replace('Array(10).fill(0)','Array(16).fill(0)')
     .replace('arr[8],arr[9]]','arr[8],arr.slice(9).reduce((a,b)=>a+b),...arr.slice(10)]')
 }}]
})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({viewport:desktop?{width:1280,height:840}:{width:390,height:844},deviceScaleFactor:1,isMobile:!desktop,hasTouch:!desktop,locale:'ru-RU'})
 p.on('pageerror',e=>console.error(e.stack))
 p.on('response',r=>{if(!r.ok()&&r.status()!==304)console.warn(r.status(),r.url())})
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await p.goto(url+'?lang=ru')
 await p.waitForFunction(()=>window.game?.time>80,undefined,{timeout:90000})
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
 const times=process.env.SHOTS?[]:[.156,.194,.22,.267,.315,.341,.379,.428,.441,.477,.5,.517,.543,.568,.588,.615,.647,.658,.69,.718,.736,.77,.795,.829,.857,.886,.911,.932]
 if(!process.env.SHOTS) for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,reading})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',row:reading,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(!!clip.spec.photo!==cover||before.pair!=='pq'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const m=masks.measure(100)
          const [body,lens,pleats,bird,flash,print]=m.all.slice(9).map(count=>count/m.scale**2)
          list.push({style,body,lens,pleats,bird,flash,print,source:before.san,count:before.actors,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,
           faces:[m.all[1],m.all[5]],aloneFaces:[m.own[1],m.own[5]],expressions:[m.all[2],m.all[6]],
           text:document.querySelector('#bubble').innerText,who:m.block,full:m.all[8],margin:m.margin,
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
  const fields=[['body',.194,.615],['lens',.194,.615],['pleats',.428,.5],['bird',.315,.441],['flash',.5,.5],['print',.718,.911]]
  for(const autoZoom of [true,false])for(const [name,start,stop] of fields){
    const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=stop)
    const px=rows.map(r=>r[name])
    const block=px.filter(v=>!v).length
    console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',block,'hidden',
      Math.min(...px).toFixed(1),'minimum CSS px²','margin',Math.min(...rows.map(r=>r.margin)))
    if(block)process.exitCode=1
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,reading})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',row:reading,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,reading})
     await p.waitForTimeout(120)
     for(const t of [.22,.315,.441,.5,.568,.736,.857]){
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
