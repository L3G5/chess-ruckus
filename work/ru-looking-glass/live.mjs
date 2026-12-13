import {fileURLToPath} from 'node:url'
import {writeFileSync,mkdirSync} from 'node:fs'
import {createServer} from 'vite'
import {insert} from './insert.mjs'
import {browser} from '../qa/browser.mjs'
const base=fileURLToPath(new URL('.',import.meta.url))
for(const d of ['screens','.cache'])mkdirSync(base+d,{recursive:true})
for(const key of ['TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME'])process.env[key]=base+'.cache'
const desktop=!!process.env.DESKTOP
const wide=!!process.env.WIDE,slow=!process.env.FAST
const styles=process.env.STYLE?[process.env.STYLE]:['court','festival','modern','medieval']
const key=process.env.GAME||'reply'
// The live fixture divides the row selector by three. Clean mode has
// five exchanges including the house reading for the current set.
const numbered=process.env.LINE
const row=numbered?(Number(numbered)+.5)*3/5-.05:2.89
const server=await createServer({configFile:false,cacheDir:base+'vite-live',
 logLevel:'error',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},optimizeDeps:{entries:['index.html']},
 plugins:[insert(),{name:'looking-glass-depth',enforce:'pre',transform(source,id){
   if(id.endsWith('/work/critic-sight/live.js')){
     // Keep the full history, including two promotions in the double exchange.
     const init='game.match=new Match(options,positions)'
     if(!source.includes(init))throw Error('Live match setup changed')
     return source.replace(init,init+"; if(window.opening)window.opening(options)")
   }
   if(!id.endsWith('/work/critic-sight/masks.js'))return
   // Keep the existing depth buffers. Add one tag for the prop under
   // review and one for the lips below the eyes on the human faces.
   // The separate counts reveal whether the moustache hides either face.
   const code=source.replace('mesh:o,tag:9','mesh:o,tag:o.name.includes(window.filter)?10:9')
     .replace('Array(10).fill(0)','Array(13).fill(0)')
     .replace('label[k]=tag','label[k]=window.eyes&&(tag===3||tag===7)&&coord[ai+1]<-.04?(tag===3?11:12):tag')
     .replace('arr[8],arr[9]]}', 'arr[8],arr[9]+arr[10],arr[10],arr[3],arr[7]]}')
     .replace('arr[5]+arr[6]+arr[7]+arr[8],arr[6]+arr[7],arr[7],',
       'arr[5]+arr[6]+arr[7]+arr[8]+arr[12],arr[6]+arr[7]+arr[12],arr[7]+arr[12],')
     .replace('arr[1]+arr[2]+arr[3]+arr[4],arr[2]+arr[3],arr[3],',
       'arr[1]+arr[2]+arr[3]+arr[4]+arr[11],arr[2]+arr[3]+arr[11],arr[3]+arr[11],')
   if(!code.includes('arr[10],arr[3],arr[7]]}')||!code.includes('arr[7]+arr[12],arr[8]')||
     !code.includes('coord[ai+1]<-.04'))throw Error('Review mask changed')
   return code
 }}]
})
let b
try{
 await server.listen()
 const url=server.resolvedUrls.local[0]
 b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking','--disable-component-update'])
 const p=await b.newPage({viewport:desktop?{width:1280,height:840}:{width:390,height:844},deviceScaleFactor:1,isMobile:!desktop,hasTouch:!desktop,locale:'ru-RU'})
 p.on('pageerror',e=>{console.error(e.stack);process.exitCode=1})
 await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await p.goto(url+'?lang=ru')
 await p.waitForFunction(()=>window.game?.time>80)
 await p.evaluate(async ({key,slow})=>{
   window.slowCaptures=slow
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
   if(['reply','edge','far','double','diagonal'].includes(key)){
     const {reply}=await import('/work/ru-looking-glass/reply.ts')
     const {game:opening,record}=reply(key)
     window.rehearsalSeed=opening.last(0).seed
     study.register([record])
     window.opening=options=>{
       const full=new opening.constructor(options)
       for(const turn of opening.turns.slice(0,-1))full.push(0,turn.result.move,turn.seed)
       game.match=full
     }
   }
   const {positions,side,m}=study.item(key)
   const board=positions[side].board
   const pics=new Map([m.from,m.to].map(i=>[board[i].id,sheet.toDataURL()]))
   game.apply=function(options,photos,orient){return apply.call(this,options,window.cover?pics:photos,orient)}
 },{key,slow})

 const all=[]
 const times=process.env.SHOTS?[]:[.125,.143,.168,.194,.216,.233,.26,.288,.31,.329,.346,.372,.404,.428,.44,.457,.466,.48,.496,.517,.529,.542,.557,.571,.588,.606,.625,.639,.659,.677,.704,.726,.741,.762,.778,.797,.829,.864,.887,.911,.943]
 if(process.env.DETAIL&&!process.env.SHOTS){
   for(let i=147;i<=934;i+=4)if(!times.includes(i/1000))times.push(i/1000)
   times.sort((a,b)=>a-b)
 }
 if(!process.env.SHOTS)for(const style of styles)for(const cover of [false,true]){
   const records=await p.evaluate(({style,cover,times,key,row})=>{
     const list=[]
     for(const seat of ['w','b'])for(const autoZoom of [true,false]){
       window.cover=cover
       const before=study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:false,autoZoom})
       const clip=game.main.motion
       if(before.slowCaptures!==window.slowCaptures||window.rehearsalSeed&&before.seed!==window.rehearsalSeed)
         throw Error('Unexpected speed or rehearsal seed')
       if(!!clip.spec.photo!==cover||before.pair!=='qq'||before.take!=='encore')throw Error('Unexpected shot '+JSON.stringify(before))
       for(const t of times){
          study.at(study.beat(t))
          const target=t<.435?'Mirror':'Whiskers'
          window.filter=target
          window.eyes=style==='modern'||style==='medieval'
          const m=masks.measure(100)
          const visible=m.all[9],own=m.own[9],alone=m.alone[9]
          window.filter=null
          list.push({style,target,angle:clip.angle,audience:clip.audience,lead:m.all[2],leadArea:m.own[2],
           eyes:m.all[10],eyeArea:m.own[10],otherEyes:m.all[11],otherArea:m.own[11],face:m.all[6],uncovered:m.alone[6],faceArea:m.own[6],source:before.san,count:before.actors,hand:m.all[3]/m.scale**2,cover,seat,t,autoZoom,sign:clip.spec.cameraSide,visible,own,alone,
           text:document.querySelector('#bubble').innerText,px:visible/m.scale**2,who:m.block,full:m.all[8],margin:m.margin,
           caps:m.caption,crop:m.crop[0]+m.crop[4]+m.crop[8],caption:m.caption[0]+m.caption[4]+m.caption[8],aim:m.marks.map(a=>a.aim)})
       }
     }
     return list
   },{style,cover,times,key,row})
   all.push(...records)
   console.log(style,cover,records[0]?.source,records[0]?.count)
 }
 if(!process.env.SHOTS)writeFileSync(base+'.cache/prop-'+key+'-'+(desktop?'desktop':'phone')+(process.env.DETAIL?'-detail':'')+(slow?'':'-fast')+'.json',JSON.stringify(all))
 if(!process.env.SHOTS){
  for(const autoZoom of [true,false])for(const [name,start,end] of [['Mirror',.168,.404],['Whiskers',.457,.496],['Crossing',.557,.588],['Queen',.659,.911]]){
   const rows=all.filter(r=>r.autoZoom===autoZoom&&r.t>=start&&r.t<=end)
   const px=rows.map(r=>r.px)
   if(px.some(x=>!x))process.exitCode=1
   console.log(autoZoom?'Close-up':'Board',name,rows.length,'samples',
    px.filter(x=>!x).length,'hidden',Math.min(...px).toFixed(1),'minimum area',
    Math.round(px.reduce((a,b)=>a+b)/px.length),'mean area',Math.min(...rows.map(r=>r.margin)),'minimum margin')
  }
  console.log('crop',all.filter(r=>r.crop).length,'caption',all.filter(r=>r.caption).length,all.length,'samples')
  if(all.some(r=>r.caption||r.crop))process.exitCode=1
  const heads=all.filter(r=>r.autoZoom&&!r.cover&&[.457,.466,.659,.911].includes(r.t))
  for(const t of [.457,.466,.659,.911]){
    const seen=heads.filter(r=>r.t===t)
    const ratios=seen.map(r=>t<.5?r.otherEyes/r.otherArea:r.eyes/r.eyeArea)
    console.log('Expression at',t,Math.min(...ratios).toFixed(2),'minimum visible fraction')
    if(ratios.some(r=>!(r>.59)))process.exitCode=1
  }
 }
 if(!process.env.QUICK){
   // Capture the screen with dialogue plus the play area and seat controls.
   for(const style of styles)for(const seat of ['w','b'])for(const cover of process.env.PHOTO?[true]:[false]){
     const {seed,duration}=await p.evaluate(({style,seat,cover,autoZoom,key,row})=>{
       window.cover=cover
       return study.start({key,style,seat,take:'encore',seed:window.rehearsalSeed,slowCaptures:window.slowCaptures,row,lang:seat==='w'?'ru':'en',trial:'current',draw:true,autoZoom})
     },{style,seat,cover,autoZoom:!wide,key,row})
     await p.waitForTimeout(120)
     for(const t of (process.env.MARKS?.split(',').map(Number)??[.216,.329,.404,.466,.517,.571,.625,.659,.797,.911])){
       const text=await p.evaluate(t=>{
         study.at(study.beat(t))
         stage.sharpen()
         return document.querySelector('#bubble').innerText
       },t)
       const file=[(numbered?key+'-line'+numbered:key)+(slow?'':'-fast'),wide?'wide-'+style:style,seat,cover?'portrait':'regular',desktop?'desktop':'phone',Math.round(t*1000)].join('-')
       console.log(file,seed,duration,text.replaceAll('\n',' '))
       await p.screenshot({path:base+'screens/live-'+file+'.png',animations:'disabled'})
     }
     await p.evaluate(()=>{
       const clip=game.main.motion
       game.main.tick(clip.start+clip.duration+1)
       const {move,piece,captured}=clip.turn.result
       if(stage.actors.get(piece.id)?.square!==move.to||stage.actors.has(captured.id)||stage.props.root.visible)
         throw Error('Incorrect queen landing')
     })
   }
 }
 console.log(key,desktop?'desktop':'phone','complete')
}finally{await b?.close();await server.close()}
