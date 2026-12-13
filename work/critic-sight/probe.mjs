import {run,save} from './harness.mjs'
await run(async({p,fit,shot,bank})=>{
  console.log('Fixtures',bank.length)
  const results=[]
  for(const [size,style,key,seat,take,q] of [
    ['desktop','modern','toast','w','first',.423],
    ['desktop','court','queens','b','story',.465],
    ['desktop','medieval','scandi','w','story',.50],
    ['phone','festival','spanish','b','story',.43],
    ['phone','medieval','f7','b','story',.51],
    ['phone','modern','queen-file','b','story',.49],
    ['phone','medieval','packed-e3d4','w','story',.5],
    ['phone','court','packed-d3h7','b','story',.51],
  ]){
    await fit(size)
    const v=await p.evaluate(({opt,q})=>{
      const meta=study.start(opt)
      study.at(q)
      return {meta,view:study.visual()}
    },{opt:{style,key,seat,take,draw:true},q})
    await shot(['probe',size,key,style,seat].join('-'))
    results.push(v)
    console.log(v.meta,v.view.buffer,v.view.caption)
    save('probe',results)
  }
})
