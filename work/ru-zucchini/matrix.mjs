import {run,styles,save,plan} from './harness.mjs'
const chosen=(process.env.SEEDS??'42,43').split(',').map(Number)
const times=process.env.TIMES?.split(',').map(Number)??[.25,.28,.31,.34,.37,.40,.425,.45,.49,.51,.525,.54,.55,.56,.57,.58,.59,.60,.61,.62,.63,.64,.65,.66,.67,.68,.69,.70,.71,.72,.73,.74,.76,.79,.80,.81]
const origin=process.env.NAME??'trial'
const variants=process.env.TRIALS?JSON.parse(process.env.TRIALS):Object.fromEntries(process.argv.slice(2).map(k=>[k,k]))
if(!Object.keys(variants).length)throw Error('Choose a trial')
const masks=process.env.MASKS?.split(',').map(Number)??[]
const what={room:!!process.env.ROOM,full:!!process.env.FULL,grip:!!process.env.GRIP,head:!!process.env.HEAD}
const trial=process.env.VIEW??'near'
const cam=process.env.ZOOM!=='off'
const slow=process.env.SLOW!=='off'
const keys=(process.env.KEYS??'dense-pq').split(',')
await run(async({p,fit})=>{
  await fit('desktop')
  await p.evaluate(async file=>{
    window.alt=await import('/work/ru-zucchini/drafts/'+file+'.js')
    window.room=await import('/work/ru-zucchini/space.js')
  },process.env.POSE??'try')
  const results=Object.fromEntries(Object.keys(variants).map(v=>[v,[]]))
  for(const style of styles)for(const [tag,variant]of Object.entries(variants)){
    const start=Date.now()
    for(const key of keys)for(const seat of ['w','b'])for(const seed of chosen){
      const opt={style,seat,seed,key,trial,autoZoom:cam,slowCaptures:slow}
      const data=await p.evaluate(({opt,times,masks,what,variant})=>{
        alt.use(variant)
        const meta=lab.start(opt)
        return {meta,at:times.map(t=>{
          const {q}=lab.at(t)
          return {t,q,...lab.details(what),room:what.room?room.clearance():undefined,mask:masks.includes(t)?lab.mask():undefined}
        })}
      },{opt,times,masks,what,variant})
      results[tag].push(data)
    }
    save('sweep-'+origin+'-'+tag,results[tag])
    console.log(style,tag,results[tag].length,(Date.now()-start)/1000)
    await p.waitForTimeout(120)
  }
})
