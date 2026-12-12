export default async function({p,tap,press,shot,measure,clip,key,touch}){
  const cases=await p.evaluate(async()=>{
    const {scriptsFor}=await import('/src/library/catalogue.ts')
    const a=game.menu.library,out={}
    for(const c of a.clips) {
      const lines=scriptsFor(c,game.options)
      lines.forEach((s,i)=>{
        const length=(s.line?.length||0)+(s.reply?.length||0)
        if(!out[c.group]||length>out[c.group].length) out[c.group]={id:c.id,i,length}
      })
    }
    return out
  })
  console.log(key,cases)
  await tap('[data-film=enlarge]')
  for(const [group,{id,i}] of Object.entries(cases)){
    await p.evaluate(({id,i})=>{const a=game.menu.library;a.load(a.find(id),undefined,42,false,i,.55)},{id,i})
    await measure(group)
    await shot(group)
  }
  await p.locator('#play-rate').selectOption('.5')
  await press('f')
  await measure('rate F')
  await p.locator('#playhead').focus()
  await press('f')
  await measure('dial F')
  await shot('restore')
}
