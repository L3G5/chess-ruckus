import {test,snap} from './launch.mjs'
await test('extreme',async(p,out)=>{
 const plans=[
  ['far-rank',320,568,{id:'rn',row:1,pick:52},[.1,.175,.42,.94,1.001]],
  ['black-rook',320,568,{id:'rq',row:2,pick:19,lang:'en',opt:{autoZoom:false},view:[Math.PI,1.5,.66]},[.57,.64,.71]],
 ]
 for(const [key,width,height,opts,points] of plans) {
   await p.setViewportSize({width,height})
   const r=out[key]={start:await p.evaluate(opts=>beginTake(opts),opts)}
   await p.evaluate(async()=>{await document.fonts.ready;game.resize()})
   for(const q of points){
     r[q]=await p.evaluate(q=>at(q),q)
     await snap(p,key+'-'+Math.round(q*100))
   }
 }
})
