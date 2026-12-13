import {probe} from './setup.mjs'

await probe(async page=>{
  if(process.env.PLAYBACK){
    console.log(await page.evaluate(async()=>{
      document.body.appendChild(document.createElement('canvas'))
      return (await import('/work/ru-rook-bureau/playback.mjs')).checkPlayback()
    }))
    return
  }
  const list=(name,d)=>(process.env[name]||d).split(',').map(Number)
  if(process.env.LANE) {
    const styles=(process.env.STYLES||'court,festival,medieval,modern').split(',')
    const results=await page.evaluate(async({styles,seeds,rank,photo})=>{
      const {Stage}=await import('/src/art/stage.ts')
      const {lane}=await import('/work/ru-rook-bureau/lane.mjs')
      const stage=new Stage(document.body.appendChild(document.createElement('canvas')))
      const results=[]
      for (const seed of seeds) results.push({seed,...lane(stage,{styles,seed,rank,photo})})
      stage.dispose()
      return results
    },{styles,seeds:list('SEEDS','42,43'),rank:!!process.env.RANK,photo:!!process.env.PHOTO})
    for(const {seed,count,separation} of results){
      console.log(seed,count)
      for(const [name,[gap,at,who]] of Object.entries(separation)) {
        console.log(name,gap,at,who)
        if(gap<=0)process.exitCode=1
      }
    }
    return
  }
  const n=Number(process.env.STEPS||80),seeds=list('SEEDS','42,43'),angles=list('ANGLES','0,.348')
  const routes=process.env.ROUTES?JSON.parse(process.env.ROUTES):[[0,16],[56,40]]
  const variants=list('VARIANTS','6,8')
  await page.evaluate(async()=>window.scan=await import('/work/ru-rook-bureau/inspect.mjs'))
  for(const style of (process.env.STYLES||'court,festival,medieval,modern').split(',')){
    const result=await page.evaluate(args=>scan.check(...args),[style,n,seeds,angles,routes,variants])
    console.log(style,result.count)
    for(const [name,value] of Object.entries(result.metrics).sort()){
      console.log(name,value,result.times[name])
      if(/ (floor|contact|photo|badge)$/.test(name)&&value<=0)process.exitCode=1
    }
  }
  await page.evaluate(()=>scan.done())
})
