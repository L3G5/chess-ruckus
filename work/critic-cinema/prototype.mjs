import {start,styles,save,image} from './harness.mjs'
import {readFileSync} from 'node:fs'
const positions=JSON.parse(readFileSync('work/critic-cinema/positions.json'))
await start(async p=>{
 await p.evaluate(async()=>{
   window.director=await import('/work/critic-cinema/prototype.js')
   director.direct(stage)
   director.directZoom(game.main)
   setup('court')
   window.rehearse=()=>{
     game.menu.rehearse()
     window.l=game.menu.library
     director.direct(l.theatre.stage)
   }
 })
 const logs=[]
 for(const view of ['live','theatre']){
   if(view==='theatre')await p.evaluate(()=>rehearse())
   for(const style of styles){
     const picks=['nq','nn','nr','bq','pq'].map(id=>({id,...positions[id][0]}))
     const {data,info}=await p.evaluate(({picks,style,view})=>{
       const live=view==='live'
       if(live)setup(style)
       const screen=live?stage:l.theatre.stage
       const src=screen.renderer.domElement
       const strip=sheet(picks.length,4,src,live?339:379)
       const info=[]
       for(const [i,item] of picks.entries()){
         for(const [k,seed] of [42,43].entries()){
           const id=item.id
           const t={nq:.32,nn:.35,nr:.45,bq:.41,pq:.807}[id]
           let duration
           if(live){
             const before=rules.fromFen(item.fen)
             const result=rules.play(before,{from:item.from,to:item.to})
             const main=game.main
             main.clear(before,game.options,new Map())
             duration=main.move({before,result,interlude:true,seed,board:0},null,0)
           }else{
             const clip=l.clips.find(c=>c.id===id[0]+'x'+id[1]+'-story')
             l.style=style
             l.load(clip,undefined,seed,false,0);l.pause()
             duration=l.theatre.duration
           }
           for(const [j,after] of [false,true].entries()){
             window.newShot=after
             if(live)game.main.tick(t*duration)
             else l.seek(t)
             strip.put(i,2*k+j,[id,seed,t,after?'suggested':'original'].join('  '))
             const m=director.measure(screen)
             info.push({id,view,seed,style,t,after,...m})
           }
           window.newShot=false
         }
       }
       return {data:strip.get(),info}
     },{picks,style,view})
     logs.push(...info); save('prototype.json',logs); image('try-'+view+'-'+style,data)
     console.log(style,view)
   }
 }
})
