import {run,styles,save,plan} from './harness.mjs'
const times=(process.env.TIMES??'.28,.35,.4,.493,.53,.56,.58,.59,.6,.61,.62,.63,.64,.65,.66,.67,.68,.69,.7,.71,.72,.73,.74,.75,.76,.78').split(',').map(Number)
const chosen=(process.env.SEEDS??'42,43').split(',').map(Number)
const zoom=process.env.ZOOM!=='off'
await run(async({p})=>{
  await p.evaluate(async()=>window.room=await import('/work/ru-zucchini/space.js'))
  const rows=[]
  for(const style of styles)for(const seed of chosen)for(const seat of ['w','b']){
    const data=await p.evaluate(({times,opt})=>{
      const meta=lab.start(opt)
      const at=times.flatMap(t=>{
        lab.at(t)
        return room.clearance().map(r=>({...r,t}))
      })
      return {meta,at}
    },{times,opt:{style,seat,seed,autoZoom:zoom}})
    rows.push(data)
    await p.waitForTimeout(50)
  }
  save('space-'+(process.env.NAME??plan),rows)
  const summary={}
  for(const {meta:{seat,seed,style},at}of rows)for(const {key,gap,t}of at){
    const label=key+'-'+style
    if(!summary[label]||gap<summary[label].gap)summary[label]={gap,t,seat,seed}
  }
  console.table(summary)
})
