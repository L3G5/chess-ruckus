import {run,save} from './harness.mjs'
const presets=[
 ['packed-e3d4','w','medieval'],['packed-e3d4','w','festival'],['corner','b','medieval'],['dense-pq','b','festival'],
 ['dense-bb','w','festival'],['dense-bq','w','court'],['dense-kq','w','modern'],['toast','w','modern','first'],
 ['f7','b','medieval'],['queen-file','b','modern'],['promotion','b','festival'],
]
const choice=process.env.SELECT?.split(',')
const opts=presets.filter(([key])=>!choice||choice.includes(key))
const samples=[]
await run(async({p,fit})=>{
  await fit('phone')
  await p.evaluate(async()=>{window.masks=await import('/work/critic-sight/masks.js')})
  for(const [key,seat,style,take='story'] of opts){
    const result=await p.evaluate(({key,seat,style,take})=>{
      const meta=study.start({key,seat,style,take})
      const candidates=[]
      for(let yaw=-60;yaw<=60;yaw+=10){
        for(const elevation of [34,41,48,55,62]){
          candidates.push({yaw,elevation,frames:[]})
        }
      }
      const deg=Math.PI/180
      for(const q of [.34,.423,.50,.562,.62])for(const c of candidates){
        game.main.motion.angle={yaw:stage.yaw+deg*c.yaw,elevation:deg*c.elevation}
        study.at(q)
        c.frames.push({q,...masks.measure(100)})
      }
      return {...meta,candidates}
    },{key,seat,style,take})
    samples.push(result)
    console.log(key,style,result.candidates.length)
    save(process.env.NAME??'angles',samples)
    await p.waitForTimeout(200)
  }
})
