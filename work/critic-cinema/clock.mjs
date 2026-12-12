import {start,save,image,shot} from './harness.mjs'
import {readFileSync} from 'node:fs'
const item=JSON.parse(readFileSync('work/critic-cinema/positions.json')).pq[0]
await start(async p=>{
 await p.evaluate(()=>game.language())
 for(const [name,slowCaptures,autoZoom] of [['slow',true,true],['normal',false,true],['wide',true,false]]){
   const {data,trace,seed,duration,script}=await p.evaluate(async({slowCaptures,autoZoom,item})=>{
     const {Match}=await import('/src/game/match.ts')
     setup('court',{players:'cpu',slowCaptures,autoZoom},item.fen)
     const {from,to}=item
     let seed=42
     while(!new Match(game.options,game.match.initial).push(0,{from,to},seed).interlude)seed++
     game.director.random=()=>0
     game.perform(0,{from,to},seed)
     const show=game.main,src=show.canvas
     const {duration,start,turn}=show.motion
     const bubble=document.querySelector('#bubble')
     const trace=[]
     const strip=sheet(3,4,src,327)
     let j=0
     return new Promise(resolve=>{
       function sample(){
         const ms=Math.round(game.time-start)
         const text=bubble.hidden?'':bubble.innerText
         trace.push({ms,text,busy:show.busy,tracking:show.tracking,width:src.width,height:src.height})
         if(j<12&&ms>=duration*(j*.092+.035)){
           strip.put(Math.floor(j/4),j%4,[ms+'ms',text||'—'].join(' '));j++
         }
         if(ms<duration+210)requestAnimationFrame(sample)
         else resolve({data:strip.get(),trace,seed,duration,script:turn.remarks})
       }
       requestAnimationFrame(sample)
     })
   },{slowCaptures,autoZoom,item})
   save('clock-'+name+'.json',{trace,seed,duration,script})
   image('clock-'+name,data)
   await shot(p,'landed-'+name)
   console.log(name,seed,duration,trace.length,trace.find(r=>r.text))
 }
 await p.evaluate(()=>{
    setup('court',{slowCaptures:true,autoZoom:true})
    game.menu.rehearse()
    window.l=game.menu.library
    l.load(l.clips.find(c=>c.id==='pxq-story'),undefined,43,false,0)
    l.pause();l.seek(.395)
 })
 await shot(p,'preview-before')
 await p.evaluate(()=>l.seek(.502))
 await shot(p,'preview-answer')
 await p.evaluate(()=>l.seek(.835))
 await shot(p,'preview-spare')
 await p.setViewportSize({width:390,height:844})
 await p.waitForTimeout(200)
 await shot(p,'phone-spare')
 await p.evaluate(()=>{
    l.load(l.clips.find(c=>c.id==='nxq-story'),undefined,42,false,0)
    l.pause();l.seek(.343)
 })
 await shot(p,'phone-knight')
})
