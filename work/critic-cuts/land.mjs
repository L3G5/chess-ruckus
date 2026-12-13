import {run,save} from './harness.mjs'
import assert from 'node:assert/strict'
const big=process.argv.includes('--many')
await run(async p=>{
  await p.evaluate(async()=>window.land=await import('/work/critic-cuts/land.js'))
  const data=[],checks=[]
  for(const [layout,width,height] of [['desktop',1024,660],['phone',390,844]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>game.resize())
    for(const delta of [0,15,45,90])for(const style of big?['court','modern','festival','medieval']:['court','modern']){
      const group=await p.evaluate(([s,a,mode])=>land.verify(s,a,mode),[style,delta,big?(layout==='phone'?'thin':delta===0?'many':'turn'):'small'])
      data.push(...group.map(x=>({...x,layout})))
      if(!delta)checks.push(...await p.evaluate(s=>land.manual(s),style))
      save(big?'land-all':'land',{data,checks})
      console.log(layout,style,delta,group.filter(x=>x.base<0).length,'=>',group.filter(x=>x.top<0).length,'/',group.length)
    }
  }
  const bad=data.filter(x=>x.top<-.001||x.label<0)
  if(bad.length)console.log('worst',bad.sort((a,b)=>a.top-b.top).slice(0,3))
  console.log('manual and near checks',checks.length,checks.filter(x=>!x.fixed||!x.restored))
  assert.equal(bad.length,0)
  assert(checks.every(x=>x.fixed&&x.restored))
  console.log('OK',data.length,'launches and returns checked')
})
