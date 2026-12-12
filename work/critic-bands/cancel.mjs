import {test,snap,save} from './launch.mjs'
await test('cancel',async(p,out)=>{
 for(const [width,height,id,pick,mode,row=0] of [
   [320,568,'rp',0,'wide'],[320,568,'qp',1,'wide'],[320,568,'rp',0,'cancel'],[1280,800,'rp',0,'wide'],[1280,800,'qp',10,'wide',2],
   [390,844,'rp',0,'cancel'],[568,320,'rp',0,'wide'],[1280,800,'pn',0,'zoom']]){
   await p.setViewportSize({width,height})
   const key=width+'-'+id+'-'+mode
   const item=out[key]={start:await p.evaluate(({id,pick,mode,row})=>beginTake({id,pick,row,lang:mode==='zoom'?'en':'ru',opt:{autoZoom:mode!=='wide'}}),{id,pick,mode,row})}
   await p.evaluate(async()=>{await document.fonts.ready;game.resize()})
   if(mode==='cancel'){
     item.before=await p.evaluate(()=>at(.29))
     await p.locator('[data-do="in"]').click()
   }
   for(const q of [.42,.63,1.001]){
     const state=item[q]=await p.evaluate(q=>at(q),q)
     console.log(key,q,state.actors,state.overlaps)
     await snap(p,key+'-'+Math.round(q*100))
   }
   save('cancel',out)
 }
})
