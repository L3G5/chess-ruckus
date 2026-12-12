import {test,snap,save} from './launch.mjs'
await test('check',async(p,out)=>{
 for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1280,800]]){
   await p.setViewportSize({width,height})
   for(const variant of ['standard','bughouse']){
     const key=width+'-'+variant
     const state=out[key]={start:await p.evaluate(variant=>beginTake({opt:{variant}}),variant)}
     await p.evaluate(async()=>{await document.fonts.ready;game.resize()})
     for(const t of [.42,.63,1.001]){
       const pt=state[t]=await p.evaluate(t=>at(t),t)
       console.log(key,t,pt.height,pt.cap,pt.overlaps,pt.actors)
       await snap(p,key+'-'+Math.round(t*100))
     }
     save('check',out)
   }
 }
})
