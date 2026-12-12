import assert from 'node:assert/strict'
import {start,save,image,styles} from './harness.mjs'
import {readFileSync} from 'node:fs'
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
const headingCases=['qq','qb','qr','kn'].flatMap(id=>positions[id].map(pos=>({id,...pos})))
const shots=[['qq',1,.37],['qr',15,.37],['qb',3,.37],['kn',4,.43],['nq',0,.32],['nn',0,.35],['nr',0,.45]].map(([id,i,t])=>({id,t,...positions[id][i]}))
await start(async p=>{
 await p.evaluate(async()=>{
   const {measure}=await import('/work/critic-cinema/prototype.js')
   window.measure=measure
   window.live=(item,seat,autoZoom,seed=42)=>{
     const before=rules.fromFen(item.fen)
     const result=rules.play(before,{from:item.from,to:item.to})
     const m=game.main
     m.clear(before,{...game.options,autoZoom},new Map())
     stage.orient(seat)
     const duration=m.move({before,result,interlude:true,seed,board:0},null,0)
     return t=>m.tick(t*duration)
   }
   window.prop=(stage,id)=>id[0]==='n'?stage.props.live.mover.cue.root:stage.props.live.pair.children[0]
 })
 const heading=await p.evaluate(items=>{
   setup('court')
   const render=stage.renderArranged
   stage.renderArranged=()=>{}
   const summary=[]
   try{
     for(const [seat,autoZoom] of [[0,true],[Math.PI,true],[0,false],[Math.PI,false],[1.245,false],[-.6,true]]){
       let frames=0,bad=0,worst=1
       for(const item of items){
         const at=live(item,seat,autoZoom)
         for(const t of [.37,.43,.53]){
           at(t)
           const obj=prop(stage,item.id)
           const cosine=Math.cos(obj.rotation.y-stage.heading)
           if(!obj.visible||!(cosine>.7))bad++
           worst=Math.min(cosine,worst)
           frames++
         }
       }
       summary.push({seat,autoZoom,frames,bad,worst})
     }
   }finally{stage.renderArranged=render}
   return summary
 },headingCases)
 save('implemented-headings.json',heading)
 console.log(heading)
 assert.ok(heading.every(row=>row.bad===0))
 const shotsLog=[]
 for(const style of styles){
   const {log,data}=await p.evaluate(({style,shots})=>{
     setup(style)
     const log=[]
     const strip=sheet(shots.length,4,game.main.canvas,302)
     for(const [i,item] of shots.entries()){
       for(const [j,[seat,zoom,seed]] of [[0,true,42],[Math.PI,true,43],[0,false,42],[1.245,false,43]].entries()){
         const {id,t}=item
         const at=live(item,seat,zoom,seed)
         at(t)
         strip.put(i,j,[id,item.move,t,'seat '+seat.toFixed(2),zoom?'zoom':'wide'].join('  '))
         const m=measure(stage,prop(stage,id))
         log.push({view:'live',style,id,t,seat,zoom,seed,...m})
       }
     }
     return {log,data:strip.get()}
   },{style,shots})
   shotsLog.push(...log)
   image('implemented-live-'+style,data)
   console.log(style,'live',log.filter(r=>!r.pixels))
   save('implemented-shots.json',shotsLog)
 }
 await p.evaluate(()=>{
   setup('court')
   game.menu.rehearse()
   window.l=game.menu.library
 })
 for(const style of styles){
   const {log,data}=await p.evaluate(({style,shots})=>{
     const log=[]
     const screen=l.theatre.stage
     const strip=sheet(shots.length,4,screen.canvas,330)
     for(const [i,{id,t}] of shots.entries()){
       const clip=l.clips.find(c=>c.id===id[0]+'x'+id[1]+'-story')
       for(const [k,seed] of [42,43].entries()){
         l.style=style
         l.load(clip,undefined,seed,false,0);l.pause();l.seek(t)
         const part=prop(screen,id)
         const matrix=part.matrixWorld.clone()
         for(const [j,orbit] of [0,.64].entries()){
           if(orbit)l.theatre.orbit(seed===42?orbit:-orbit,.04,1)
           strip.put(i,2*k+j,[id,t,seed,orbit?'orbited':'front'].join('  '))
           const stable=matrix.equals(part.matrixWorld)
           const m=measure(screen,part)
           log.push({view:'theatre',style,id,t,seed,orbit,stable,...m})
         }
       }
     }
     return {log,data:strip.get()}
   },{style,shots})
   shotsLog.push(...log)
   image('implemented-theatre-'+style,data)
   console.log(style,'theatre',log.filter(r=>!r.stable||!r.pixels))
   save('implemented-shots.json',shotsLog)
   assert.ok(log.every(r=>r.stable))
 }
 const original=JSON.parse(readFileSync('work/critic-cinema/prototype.json'))
 const mean=v=>Math.round(v.reduce((s,x)=>s+x,0)/v.length)
 for(const view of ['live','theatre'])for(const id of ['nq','nn','nr']){
   const previous=original.filter(r=>r.view===view&&r.id===id&&!r.after&&(view==='theatre'||r.seed===42))
   const current=shotsLog.filter(r=>r.view===view&&r.id===id&&(view==='theatre'?!r.orbit:r.zoom&&!r.seat))
   for(const key of ['w','pixels']){
     const [before,after]=[previous,current].map(rows=>mean(rows.map(r=>r[key])))
     console.log(view,id,key,before,'to',after)
   }
 }
})
