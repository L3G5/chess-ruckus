import {start,save,image,styles} from './harness.mjs'
await start(async p=>{
 const names=await p.evaluate(()=>{
   setup('court')
   game.menu.rehearse()
   window.l=game.menu.library
   return l.clips.filter(c=>c.interlude).map(c=>c.id)
 })
 const seed=+process.env.SEED||42
 const logs=[]
 console.log(names)
 await p.waitForTimeout(750)
 for(const style of styles)for(let start=0;start<names.length;start+=5){
   const batch=names.slice(start,start+5)
   const {data,info}=await p.evaluate(({batch,style,seed})=>{
     const src=document.querySelector('#preview')
     const strip=sheet(batch.length,5,src,310)
     const info=[]
     for(const [i,id] of batch.entries()){
       const clip=l.clips.find(c=>c.id===id)
       l.style=style
       l.load(clip,undefined,seed,false,0);l.pause()
       const frames=[.23,pace.posterPose(clip),.479,.61,.745]
       for(const [j,t] of frames.entries()){
         l.seek(t)
         strip.put(i,j,id+' '+t+' '+Math.round(l.theatre.duration*t)+'ms')
       }
       info.push({style,id,frames,duration:l.theatre.duration,spec:l.theatre.spec,width:src.width,height:src.height,lines:document.querySelector('#exchange').innerText})
     }
     return {data:strip.get(),info}
   },{batch,style,seed})
   logs.push(...info);save('theatre.json',logs);image('theatre-'+style+'-'+batch[0][0],data)
   console.log('finished',style,batch[0][0],info[0].width,info[0].height)
 }
})
