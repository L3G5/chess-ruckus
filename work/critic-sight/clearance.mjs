import {run,styles,save} from './harness.mjs'
let rows=[]
await run(async({p,fit})=>{
  await p.evaluate(async()=>{window.physical=await import('/work/critic-sight/clearance.js')})
  for(const style of styles){
    const values=await p.evaluate(style=>{
      const list=[]
      for(const key of ['corner','dense-pq','dense-bb','toast'])for(const seat of ['w','b'])for(const trial of ['baseline','near']){
        const meta=study.start({style,key,seat,take:key==='toast'?'first':'story',trial})
        const hits=[]
        for(let i=10;i<=80;i+=1){
          const q=i/100
          study.at(q)
          const h=physical.clearance()
          if(h.length)hits.push({q,h})
        }
        list.push({style,key,seat,trial,seed:meta.seed,hits})
      }
      return list
    },style)
    rows.push(...values)
    save('clearance',rows)
    await p.waitForTimeout(120)
  }
})
for(const {style,key,seat,trial,hits} of rows)if(hits.length)console.log(style,key,seat,trial,hits.length,hits[0].q,hits.at(-1).q,[...new Set(hits.flatMap(e=>e.h.map(h=>h.who+' '+h.name)))])
