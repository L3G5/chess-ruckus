import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'

const where=name=>new URL(name,import.meta.url)
mkdirSync(where('screens/'),{recursive:true})
const prefix=process.env.COHORT?process.env.COHORT+'-':''
export const save=(label,data)=>writeFileSync(where(prefix+label+'.json'),JSON.stringify(data,null,2)+'\n')
export const snap=(page,label)=>page.screenshot({path:where('screens/'+prefix+label+'.jpg').pathname,quality:96,timeout:30000,animations:'disabled'})
export const positions=JSON.parse(readFileSync(where('../critic-cinema/positions.json')))
export async function test(label,callback,viewport={width:320,height:568},opts={}) {
 const vite=await createServer({cacheDir:where('vite/').pathname,optimizeDeps:{entries:['index.html']},server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
 await vite.listen()
 let br,page
 const out={errors:[]}
 try{
   br=await browser()
   page=await br.newPage({viewport,...opts})
   page.setDefaultTimeout(40000)
   page.on('pageerror',e=>out.errors.push(e.stack))
   page.on('console',m=>{if(m.type()==='error')out.errors.push(m.text().slice(0,130))})
   await page.goto(vite.resolvedUrls.local[0]+'?lang=ru')
   await page.waitForFunction(()=>window.game?.time>0)
   await page.evaluate(async positions=>{
     const rules=await import('/work/chess/index.ts')
     const {Match}=await import('/src/game/match.ts')
     const {defaults}=await import('/src/game/options.ts')
     const {movement}=await import('/src/art/show.ts')
     const {takeTiming,liveTake}=await import('/src/game/capture.ts')
     const tr=await import('/src/i18n/index.ts')
     const {actionTime}=await import('/work/choreography/index.ts')
     const {interludes}=await import('/work/ru-captures/index.ts')
     Object.assign(window,{rules,Match,defaults,movement,takeTiming,liveTake,tr,actionTime,interludes,positions})
     const paused=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(game),'paused').get
     window.freeze=true
     Object.defineProperty(game,'paused',{configurable:true,get(){return freeze||paused.call(game)}})
     const b=document.getElementById('bubble')
     const rect=el=>{const r=el.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)}
     window.show=game.main
     window.beginTake=({id='pq',row=0,pick=0,opt={},lang='ru',type='story',seed,move,view,photos=[],delay=false,before}={})=>{
       if(game.menu.open)game.menu.close()
       if(document.documentElement.lang!==lang)game.language()
       const options={...defaults(),players:'local',lineup:'four',sound:false,...opt}
       const item=move??positions[id][pick],home=options.seatBoard||0
       const board=rules.fromFen(item.fen,options.variant,home?'B':'A')
       const boards=options.variant==='bughouse'?['A','B'].map((name,i)=>i===home?board:rules.createPosition('bughouse',518,name)):[board]
       const target={from:item.from,to:item.to,...item.extra}
       if(seed===undefined&&type){
         for(seed=42;seed<200;seed++) {
           const turn=new Match(options,boards).push(home,target,seed)
           if(type==='story'?turn.interlude:type==='encore'?turn.encore:!turn.encore&&!turn.interlude)break
         }
       }
       game.begin(options,new Map(photos),boards)
       game.jobs=[];game.bots.forEach(b=>b.cancel());game.openingAt=0
       if(view)stage.orient(...view)
       const count=3+Number(options.language)+Number(options.cheeky)
       const draws=[0,(row+.05)/count]
       game.director.random=()=>draws.shift()??0
       if(before==='opening')game.voice.say(game.director.opening(game.match.home,options),game.time,0)
       if(before==='cooldown')game.voice.cooldown=game.time+100
       window.perform=()=>{
         game.perform(home,target,seed)
         const clip=game.main.motion
         const {start,duration,spec,turn,dialogue,zoom}=clip
         const lines=turn.scene?.lines??[]
         const t=takeTiming(spec,lines)
         window.clip=clip
         window.t0=start
         window.duration=duration
         return {id,item,start,duration,spec,seed,home,dialogue,zoom,t,check:turn.result.status.check,san:turn.result.san,remarks:turn.remarks?.length,lines:lines.map(l=>[l.speaker.id,tr.t(l.text)])}
       }
       if(!delay)return perform()
     }
     window.projectHead=id=>{
       const m=stage.actors.get(id)?.model
       if(!m||!m.root.visible)return
       const pt=m.head.getWorldPosition(stage.camera.position.clone())
       const {x,y}=stage.project(pt)
       const r=show.canvas.getBoundingClientRect()
       return [Math.round(x+r.left),Math.round(y+r.top)]
     }
     window.info=()=>{
       b.getAnimations().forEach(a=>a.finish())
       const [left,top,right,bottom]=rect(b)
       const [x,y,u,v]=rect(show.canvas)
       const overlaps=[...document.querySelectorAll('#partner,#opponent,#player,#them-pocket,#my-pocket,.actions button,.view-tools,.utility button,.hint,#news,.masthead')].flatMap(el=>{
         const [l,t,r,d]=rect(el)
         const w=Math.min(r,right)-Math.max(l,left),h=Math.min(d,bottom)-Math.max(t,top)
         return w>0&&h>0?[[el.id||el.dataset.do||el.className,w,h]]:[]
       })
       const actors=[...stage.actors].flatMap(([id,a])=>{
         const pos=projectHead(id)
         return pos&&pos[0]>=left&&pos[0]<=right&&pos[1]>=top&&pos[1]<=bottom?[id]:[]
       })
       const a=clip?.turn?.result
       return {time:Math.round(game.time-t0),busy:show.busy,tracking:show.tracking,who:game.voice.current?.line?.speaker.id,words:b.hidden?'':b.innerText,
         visible:!b.hidden&&getComputedStyle(b).visibility==='visible',rect:[left,top,right,bottom],canvas:[x,y,u,v],band:show.captionBand,cap:Math.round((v-y)*.37),width:right-left,height:bottom-top,overlaps,actors,
         lead:projectHead(a?.piece.id),victim:projectHead(a?.captured?.id),take:b.classList.contains('take'),archive:game.voice.archive.length}
     }
     window.go=ms=>{
       game.time=t0+ms
       game.main.tick(game.time);game.partner?.tick(game.time);game.voice.tick(game.time)
       return info()
     }
     window.at=q=>go(duration*q)
     await document.fonts.ready
   },positions)
   await callback(page,out)
 }catch(e){out.errors.push(String(e));if(page)await snap(page,label+'-unexpected').catch(()=>{});throw e}
 finally{save(label,out);await br?.close();await vite.close();console.log(label,'faults',out.errors)}
}
