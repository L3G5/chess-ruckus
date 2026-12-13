import {run,styles,save} from './harness.mjs'
await run(async({p,fit,shot})=>{
  await p.evaluate(async()=>{window.idmask=await import('/work/critic-sight/verify.js')})
  let rows=[]
  for(const style of styles){
    for(const [key,seat,q] of [['packed-e3d4','w',.50],['dense-bb','w',.42],['dense-pq','b',.34],['corner','b',.56],['dense-rr','w',.50],['f7','b',.5]]){
      const result=await p.evaluate(({key,seat,q,style})=>{
        const meta=study.start({key,style,seat})
        study.at(q)
        const masks=idmask.verify()
        return {key,seat,q,style,seed:meta.seed,masks}
      },{key,seat,q,style})
      rows.push(result)
      save('verify',rows)
      await p.waitForTimeout(100)
    }
  }
  const differences=rows.flatMap(r=>r.masks.filter(m=>m.glBefore>100&&m.cpuBefore>100).map(m=>Math.abs(m.glLoss-m.cpuLoss))).sort((a,b)=>a-b)
  console.log('Comparisons',differences.length,'median difference',differences[Math.floor(differences.length/2)],'max',differences.at(-1))
})
