import {run,styles,save,plan} from './harness.mjs'
const times=process.env.TIMES?.split(',').map(Number)??[.18,.22,.25,.28,.31,.34,.37,.40,.43,.46,.49,.52,.54,.56,.58,.60,.62,.64,.66,.68,.70,.72,.75,.78,.80,.82]
await run(async({p,fit,shot})=>{
  const seeds=await p.evaluate(()=>lab.seeds())
  console.log(seeds.slice(0,12))
  const chosen=process.env.SEEDS?.split(',').map(Number)??[42,seeds.find(t=>t.s!==seeds[0].s).seed]
  const results=[]
  for(const style of styles)for(const seat of ['w','b'])for(const seed of chosen){
    const opt={style,seat,seed}
    const data=await p.evaluate(({opt,times})=>{
      const meta=lab.start(opt)
      return {meta,at:times.map(lab.at)}
    },{opt,times})
    console.log(style,seat,seed,data.meta.s,data.meta.yaw,data.meta.elev)
    results.push(data)
  }
  save('probe-'+plan,results)
})
