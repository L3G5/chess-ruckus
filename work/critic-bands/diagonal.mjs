import {test,snap} from './launch.mjs'

await test('diagonal',async(p,out)=>{
  out.scene=await p.evaluate(()=>beginTake({id:'br',row:3,pick:0,lang:'ru',
    opt:{style:'medieval',autoZoom:false,cheeky:true,language:true},view:[1.22,.51,1.75]}))
  await p.evaluate(async()=>{await document.fonts.ready;game.resize()})
  for(const q of [.1,.2,.225,.24,.28,.32,.45,.63,.8]){
    const value=await p.evaluate(q=>{
      const frame=at(q)
      const projected=show.speakingPath().filter((_,i)=>i%2===0).map(a=>[Math.round(a.x+frame.canvas[0]),Math.round(a.y+frame.canvas[1])])
      return {...frame,projected}
    },q)
    out[q]=value
    const {lead,victim,rect}=value
    console.log(q,lead,victim,rect)
    if(q===.24||q===.63)await snap(p,'crossing-'+q)
  }
})
