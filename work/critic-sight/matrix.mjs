import {run,styles,save} from './harness.mjs'
const variants=process.argv.slice(2)
if(!variants.length)throw Error('Specify camera trials')
const times=process.env.TIMES?.split(',').map(Number)??[.26,.34,.42,.5,.56,.62]
const ppu=Number(process.env.PPU??100)
const name=process.env.NAME??''
await run(async({p,fit,bank})=>{
  await p.evaluate(async()=>{
    window.masks=await import('/work/critic-sight/masks.js')
    window.trials=await import('/work/critic-sight/trials.js')
  })
  const selected=bank.filter(i=>!process.env.SELECT||process.env.SELECT.split(',').includes(i.key))
  for(const size of process.env.SIZES?.split(',')??['desktop']){
    await fit(size)
    const results=Object.fromEntries(variants.map(k=>[k,[]]))
    for(const style of process.env.STYLES?.split(',')??styles){
      const opts=[]
      for(const rec of selected)for(const seat of ['w','b'])for(const take of process.env.TAKES?.split(',')??['story']){
        opts.push({key:rec.key,seat,take,style})
      }
      const start=Date.now()
      let computed=0
      while(opts.length){
        const batch=opts.splice(0,12)
        const values=await p.evaluate(({batch,times,variants,ppu})=>batch.map(opt=>{
          study.start(opt)
          const cache=new Map(),all={}
          const angles=variants.map(key=>key==='base'?game.main.motion.angle:trials.view(key))
          variants.forEach((key,index)=>{
            const angle=angles[index],s=angle.yaw.toFixed(4)+'/'+angle.elevation.toFixed(4)
            if(!cache.has(s)){
              const meta=study.start({...opt,trial:key==='base'?undefined:key})
              const frames=times.map(q=>{study.at(q);return {q,...masks.measure(ppu)}})
              cache.set(s,{...meta,frames})
            }
            all[key]=cache.get(s)
          })
          return {all,count:cache.size}
        }),{batch,times,variants,ppu})
        for(const {all,count} of values){
          computed+=count
          for(const k of variants)results[k].push(all[k])
        }
        await p.waitForTimeout(80)
      }
      console.log(size,style,computed,'angles simulated',(Date.now()-start)/1000,'s this cast')
      for(const k of variants)save(name+k+'-'+size,results[k])
    }
  }
})
