export default async function({p,tap,press,shot,measure,clip,key,touch}){
  await press('f')
  await p.waitForTimeout(120)
  for(const [id,steps] of [['bxp-encore',[.5,.68,.8,.9,1]],['rxb-encore',[.0,.17,.34,.48,.85]],['r0',[0,.22,.45,.65,1]]]){
    await clip(id,0)
    console.log(key,id,await p.evaluate(()=>{
      const l=game.menu.library.theatre,s=l.stage
      return {ms:l.duration,values:Array.from({length:21},(_,i)=>{
        const {height,focus}=l.lens(i/20,s.width/s.height)
        return [Math.round(100*focus.x),Math.round(height*100)]
      })}
    }))
    for(const f of steps){
      await p.evaluate(f=>game.menu.library.seek(f),f)
      await shot(id+'-'+f)
    }
  }
  await p.locator('#play-rate').focus()
  await press('f')
  await measure('selectF')
  await tap('[data-film=enlarge]')
  await press('f')
  await press('Space')
  await measure('fSpace')
}
