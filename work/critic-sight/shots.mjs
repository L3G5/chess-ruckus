import {run,save} from './harness.mjs'
const cases=[
  ['desktop','packed-e3d4','w','medieval',.5],
  ['phone','packed-e3d4','w','festival',.5],
  ['phone','packed-e3d4','b','medieval',.5],
  ['desktop','corner','b','medieval',.56],
  ['phone','corner','b','court',.62],
  ['phone','corner','w','court',.62],
  ['desktop','dense-bb','w','festival',.42],
  ['phone','dense-bb','w','court',.5],
  ['desktop','dense-pq','b','medieval',.42],
  ['phone','dense-pq','b','festival',.26],
  ['desktop','dense-bq','w','court',.5],
  ['phone','dense-kq','w','modern',.42],
  ['phone','promotion','b','festival',.5],
  ['phone','dense-rn','w','modern',.15],
  ['desktop','loose-rr','w','court',.56],
  ['phone','loose-rr','b','court',.56],
  ['desktop','toast','w','modern',.423,'first'],
  ['phone','toast','w','modern',.562,'first'],
  ['phone','f7','b','medieval',.34],
  ['desktop','queen-file','b','modern',.49],
  ['phone','queen-file','b','modern',.49],
  ['desktop','ep','w','medieval',.42],
  ['phone','shuffled','b','modern',.5],
]
const select=process.env.SELECT?.split(',')
const name=process.env.NAME??'shots'
const variants=process.argv.slice(2)
if(!variants.length)variants.push('live')
const opts=JSON.parse(process.env.OPTIONS??'{}')
const set=process.env.CASES?JSON.parse(process.env.CASES):cases
await run(async({p,fit,shot})=>{
  await p.evaluate(async()=>{window.masks=await import('/work/critic-sight/masks.js')})
  const rows=[]
  for(const [size,key,seat,style,q,take='story'] of set.slice().sort((a,b)=>a[0].localeCompare(b[0])||a[3].localeCompare(b[3]))){
    if(select&&!select.includes(key))continue
    await fit(size)
    for(const pick of variants){
      const trial=pick==='live'?undefined:pick.includes(',')?pick.split(',').map(Number):pick
      const tag=[name,pick,size,key,seat,style,Math.round(q*1000)].join('-')
      const data=await p.evaluate(({params,q})=>{
        const meta=study.start({...params,draw:true})
        if(q>.5)study.at(.5001)
        study.at(q)
        return {meta,display:study.visual(),read:masks.measure(160)}
      },{params:{key,seat,style,take,trial,...opts},q})
      await shot(tag)
      rows.push({tag,...data})
      console.log(tag,data.meta.yaw,data.meta.elev,data.read.block)
      save(name,rows)
    }
  }
})
