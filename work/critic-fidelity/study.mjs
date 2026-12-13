import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {writeFileSync,mkdirSync} from 'node:fs'
const root=resolve('work/critic-fidelity')
const out=root+'/screens/'
mkdirSync(out,{recursive:true})
process.env.TMPDIR=root
const jobsName=()=>process.argv[2]?.includes('scan')?'scan':process.argv[2]==='board'?'board':'study'
const server=await createServer({configFile:false,cacheDir:root+'/vite-'+(jobsName()),server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
const jobs=process.argv.slice(2)
let b
try{
 await server.listen()
 b=await browser()
 const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true,locale:'en-US'})
 p.on('pageerror',err=>console.error(err.message))
 p.setDefaultTimeout(30000)
 await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
 const url=server.resolvedUrls.local[0]
 console.log(url)
 await p.goto(url+'?lang=en')
 await p.waitForFunction(()=>window.game?.time>100)
 const fit=async(width=1366,height=768)=>{await p.setViewportSize({width,height});await p.waitForTimeout(250)}
 const snap=async (tag)=>{await p.waitForTimeout(220);await p.screenshot({path:out+tag+'.png'});console.log(tag)}
 const begin=async(style,options={},fen)=>{await p.evaluate(async({style,options,fen})=>{
   const rules=await import('/work/chess/index.ts')
   const o={...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,sound:false,speed:'normal',frequency:'often',...options}
   game.begin(o,new Map(),fen?[rules.fromFen(fen,o.variant,'A')]:undefined)
 },{style,options,fen});await p.waitForFunction(()=>!game.main.dirty)}
 const touch=async square=>{
   const {x,y}=await p.evaluate(s=>{
     const i=s.charCodeAt(0)-97+8*(Number(s[1])-1),pt=stage.where(i,.13),r=stage.canvas.getBoundingClientRect()
     return {x:r.left+pt.x,y:r.top+pt.y}
   },square);await p.touchscreen.tap(x,y)
 }
 const move=async(from,to,ply)=>{await touch(from);await touch(to);await p.waitForFunction(n=>game.match.turns.length>=n&&!game.main.busy,ply)}
 const library=async()=>{await p.keyboard.press('l');await p.locator('#preview').waitFor();const clips=await p.evaluate(()=>{window.v=game.menu.library;v.pause();return v.clips.map(c=>[c.id,c.role,c.name,c.group])});writeFileSync(out+'clips.json',JSON.stringify(clips));await p.keyboard.press('f')}
 const exit=async()=>{await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.locator('#preview').waitFor({state:'hidden'})}
 const scene=async(style,id,t,seed=42,orbit,tag='')=>{
   let key=await p.evaluate(({style,id,t,seed,orbit})=>{
     const clip=v.clips.find(c=>c.id===id)
     if(!clip)return false
     v.style=style;document.querySelector('#try-style').value=style;v.load(clip,undefined,seed);v.pause();v.seek(t)
     if(orbit)v.theatre.orbit(...orbit)
     return true
   },{style,id,t,seed,orbit})
   if(!key)return console.warn('absent',id)
   await snap([tag||p.viewportSize().width,style,id,Math.round(t*1000),seed].join('-'))
 }
 if(jobs.includes('probe')){
   await fit(1440,900);await library()
   await scene('modern','b3',.525,42,undefined,'probe')
   console.log(await p.evaluate(()=>{
     const {model}=v.theatre.stage.actors.values().next().value
     const [a,b,c,d,e,f]=model.dress.body.children.slice(1)
     return {upper:[a.scale.y,d.scale.y],lower:[b.scale.y,e.scale.y]}
   }))
   const ids=await p.evaluate(()=>v.clips.filter(c=>c.ensemble!==undefined).map(c=>c.id))
   console.log(ids)
   if(ids.length){
     await scene('medieval',ids[0],.45)
     await fit(390,844)
     await scene('modern',ids.at(-1),.65)
     await scene('court',ids[1],.45)
   }
   await exit()
 }
 if(jobs.includes('board'))await (await import('./board.mjs')).board({p,begin,move,snap,fit})
 if(jobs.includes('photo'))await (await import('./photos.mjs')).photos({p,fit,begin,snap,move,library,scene})
 if(jobs.includes('clink-scan')){
   await fit(1440,900);await library()
   const {clink}=await import('./clink.mjs')
   const result=await p.evaluate(clink)
   writeFileSync(out+'clink.json',JSON.stringify(result))
   console.log(result.filter(row=>row.seed===42||row.seed===43))
   await exit()
 }
 if(jobs.includes('scan')){
   await library()
   const {audit}=await import('./audit.mjs')
   for(const style of ['medieval','court','modern']){
     const result=await p.evaluate(audit,{style,seed:42})
     writeFileSync(out+style+'-scan.json',JSON.stringify(result))
     console.log(style,result.length)
   }
 }
 if(jobs.includes('details')){
   const first=.4226546287536621,second=.5617032051086426
   await fit(1440,900);await library()
   for(const style of ['modern','medieval','court']){
     for(const t of [first,second])await scene(style,'nxn',t)
     await scene(style,'v-postcard-bishop',.612)
     if(style==='court')continue
     await scene(style,'b3',.525)
     await scene(style,'v-postcard-bishop',.975)
   }
   await scene('modern','rival-brick-julep',.75,42,[.1,-.16,1.36],'profile')
   await scene('modern','slap',.475)
   await scene('medieval','v-postcard-bishop',.975,42,[-.84,-.16,1.18],'paper-profile')
   await fit(390,844)
   await scene('modern','v-postcard-bishop',.612)
   await scene('medieval','b3',.525)
   await scene('modern','nxn',second)
   await scene('medieval','nxn',first)
   await exit()
 }
 if(jobs.includes('play')){
   await snap('opening')
   await move('e2','e4',1)
   await p.waitForFunction(()=>game.match.turns.length===2&&!game.main.busy)
   console.log(await p.evaluate(()=>game.match.turns.map(t=>t.result.san)))
   await snap('cpu-reply')
   for(const style of ['medieval','modern','court']){
     await fit(390,844)
     await begin(style)
     await snap('phone-'+style)
     await move('e2','e4',1)
     await move('d7','d5',2)
     await touch('e4');await snap('select-'+style)
     await touch('d5');await p.waitForFunction(()=>game.match.turns.length===3&&!game.main.busy)
     await snap('capture-'+style)
     await fit()
     await p.keyboard.press('v');await p.locator('#preview').waitFor()
     await p.waitForTimeout(500)
     await snap('replay-'+style)
     await p.keyboard.press('Escape')
     await p.locator('#preview').waitFor({state:'hidden'})
     await snap('board-'+style)
   }
 }
 if(jobs.includes('study')){
   await fit(1366,768);await library()
   for(const style of ['medieval','modern','court'])for(const [id,t] of [['nxn',.44],['pxp-story',.48],['qxq-story',.47],['nxp-story',.52],['p10',.38],['slap-snowball',.44],['who-agnes',.65],['v-postcard-knight',.45],['mock-bublik',.42],['bit-arrivalQ',.37]])await scene(style,id,t)
   await fit(390,844)
   for(const [style,id,t] of [['medieval','nxn',.44],['modern','qxq-story',.44],['court','pxp-story',.42],['medieval','v-postcard-knight',.5],['modern','t-snooze',.45]])await scene(style,id,t)
   await exit()
 }
 for(const job of jobs.filter(x=>x.includes(','))){
   const [width,height,style,id,t,seed,dx,dy,zoom,tag]=job.split(',')
   await fit(+width,+height);await library();await scene(style,id,+t,+seed||42,dx?[+dx,+dy,+zoom]:undefined,tag);await exit()
 }
}finally{await b?.close();await server.close()}
