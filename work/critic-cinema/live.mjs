import {start,styles,save,image} from './harness.mjs'
import {readFileSync} from 'node:fs'
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
const {MODE='slow',FILTER='pnbrqk',INDEX='0',SEED='42'}=process.env
const frames=process.env.TIMES?.split(',').map(Number)||[.236,.355,.476,.61,.75]
await start(async p=>{
 const logs=[]
 for(const style of styles){
   await p.evaluate(({style,mode})=>setup(style,{slowCaptures:mode==='slow',speed:mode==='fast'?'fast':'normal'}),{style,mode:MODE})
   for(const a of FILTER){
     const picks=[...'pnbrq'].map(b=>({id:a+b,...positions[a+b][+INDEX]}))
     const {data,info}=await p.evaluate(({picks,frames,seed})=>{
       const strip=sheet(5,frames.length,game.main.canvas,338)
       const info=[]
       for(const [i,item] of picks.entries()){
         const before=rules.fromFen(item.fen)
         const result=rules.play(before,{from:item.from,to:item.to})
         const main=game.main
         main.clear(before,game.options,new Map())
         const duration=main.move({before,result,interlude:true,seed,board:0},null,0)
         const {angle,spec}=main.motion
         const moments=[]
         for(const [j,t] of frames.entries()){
           main.tick(t*duration)
           strip.put(i,j,[item.id,item.move,t,Math.round(t*duration)+'ms'].join('  '))
           const head=(piece)=>{
             const {model}=stage.actors.get(piece.id)
             const center=model.head.getWorldPosition(stage.camera.position.clone())
             const {x,y}=stage.project(center)
             return [Math.round(x),Math.round(y),model.root.visible]
           }
           moments.push({t,action:choreo.actionTime(t,spec.slow),lead:head(result.piece),partner:head(result.captured)})
         }
         info.push({id:item.id,style:stage.style,seed,item,duration,angle,spec,moments,w:stage.width,h:stage.height})
       }
       return {data:strip.get(),info}
     },{picks,frames,seed:+SEED})
     logs.push(...info); save('live-'+MODE+'.json',logs); image('live-'+MODE+'-'+style+'-'+a,data)
     console.log(style,a,info[0].w,info[0].h)
   }
 }
})
