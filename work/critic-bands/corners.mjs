import {test,snap} from './launch.mjs'

await test('corners',async(page,out)=>{
  for(const [name,width,height,opt,view] of [
    ['classic',320,568,{style:'court'}],
    ['narrow',320,568,{style:'festival',variant:'bughouse'}],
    ['short',568,320,{style:'court',variant:'bughouse'}],
    ['reverse',568,320,{style:'medieval',variant:'bughouse'},[Math.PI,1.50,.66]],
    ['wide',320,568,{style:'court',autoZoom:false}],
    ['tall',390,844,{variant:'bughouse',autoZoom:false}],
  ]){
    await page.setViewportSize({width,height})
    for(const [id,row,pick] of [['br',0,0],['rp',0,0],['rp',1,43],['rb',1,45],['qp',2,10]]){
      if(opt.autoZoom===false&&!(id==='rp'&&row===1||id==='br'))continue
      const info=await page.evaluate(async settings=>{
        const start=beginTake(settings)
        await document.fonts.ready
        game.resize()
        return {item:start.item,lines:start.lines,first:info()}
      },{id,row,pick,opt,view})
      const label=name+'-'+id+row
      const frames=out[label]={info}
      for(const q of [.01,.05,.1,.145,.175,.19,.4,.64,.925,.94,.985,.99,1.001]){
        const value=await page.evaluate(q=>at(q),q)
        const {rect,lead,victim,band}=value
        frames[q]={rect,lead,victim,band}
        if(process.env.SHOTS==='yes'&&(q===.1||q===.175||q===.94)&&(
            (name==='short'&&id==='rp'&&!row)||(name==='wide'&&id==='rp')||
            (name==='tall'&&id==='br')||(name==='classic'&&id==='br')))await snap(page,label+'-'+q)
      }
    }
  }
})
