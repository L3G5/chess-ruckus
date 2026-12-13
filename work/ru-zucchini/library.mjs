import {run,styles,save,plan} from './harness.mjs'
const times=(process.env.TIMES??'.22,.28,.34,.38,.42,.45,.48,.51,.54,.56,.58,.6,.62,.64,.66,.7,.74,.79,.82').split(',').map(Number)
const chosen=(process.env.SEEDS??'42,43').split(',').map(Number)
const sizes=(process.env.SIZES??'desktop').split(',')
const title=process.env.NAME??plan
await run(async({p,fit})=>{
  await p.evaluate(async()=>{
    window.catalogMasks=await import('/work/critic-sight/masks.js?theatre')
    window.timing=await import('/work/choreography/timing.ts')
    game.begin({...game.options,players:'local',sound:false})
    game.menu.rehearse()
    window.library=game.menu.library
    window.clip=library.clips.find(c=>c.id==='pxq-story')
  })
  await p.waitForTimeout(240)
  for(const size of sizes){
    await fit(size)
    const results=[]
    for(const style of styles){
      const start=Date.now()
      for(const seed of chosen){
        const data=await p.evaluate(({style,seed,times})=>{
          library.style=style
          library.load(clip,undefined,seed,false,0)
          library.pause()
          const {duration,spec}=library.theatre
          const theatre=library.theatre
          const meta={style,seed,duration,spec,key:'library',seat:'front'}
          const at=times.map(t=>{
            const q=timing.clockTime(t,true)
            library.seek(q)
            const mask=catalogMasks.measure(140)
            return {t,q,...lab.details({full:true,grip:true,head:true},theatre),mask}
          })
          return {meta,at}
        },{style,seed,times})
        results.push(data)
      }
      save('sweep-'+title+'-library-'+size,results)
      console.log({style,size,n:results.length,seconds:(Date.now()-start)/1000})
      await p.waitForTimeout(180)
    }
  }
})
