import {run,styles,save,plan} from './harness.mjs'
const times=process.env.TIMES?.split(',').map(Number)??Array.from({length:Math.round(76/(Number(process.env.DT)||1))+1},(_,i)=>+(.13+i*(Number(process.env.DT)||1)*.01).toFixed(5))
const masks=process.env.MASKS?.split(',').map(Number)??[.22,.28,.34,.38,.42,.45,.48,.51,.54,.56,.58,.60,.62,.64,.66,.7,.74,.79,.82]
const chosen=(process.env.SEEDS??'42,43').split(',').map(Number)
const sizes=(process.env.SIZES??'desktop').split(',')
const what={full:!!process.env.FULL,grip:!!process.env.GRIP,shell:!!process.env.SHELL,head:!!process.env.HEAD}
const keys=(process.env.KEYS??'dense-pq').split(',')
const trial=process.env.VIEW??'near'
const cam=process.env.ZOOM!=='off'
const slow=process.env.SLOW!=='off'
const title=process.env.NAME??plan
await run(async({p,fit})=>{
  for(const size of sizes){
    await fit(size)
    const results=[]
    for(const style of styles){
      const start=Date.now()
      for(const key of keys)for(const seat of ['w','b'])for(const seed of chosen){
        const opt={style,seat,seed,key,trial,autoZoom:cam,slowCaptures:slow}
        const data=await p.evaluate(({opt,times,masks,what})=>{
          const meta=lab.start(opt)
          return {meta,at:times.map(t=>{
            const {q}=lab.at(t)
            const d=lab.details(what)
            return {t,q,...d,mask:masks.includes(t)?lab.mask():undefined}
          })}
        },{opt,times,masks,what})
        results.push(data)
      }
      save('sweep-'+title+'-'+size,results)
      console.log({style,size,n:results.length,seconds:(Date.now()-start)/1000})
      await p.waitForTimeout(180)
    }
  }
})
