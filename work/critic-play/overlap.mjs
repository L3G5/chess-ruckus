import {launch,go,point,click,drag,state,shot} from './lab.mjs'
await launch(async p=>{
  const fen='3R4/6k1/8/8/3q4/8/8/7K w - - 0 1'
  const test=async ele=>{await go(p,{},[fen],{yaw:0,elevation:ele*Math.PI/180})}
  for(const e of [54,52,49,46,43,40,37,34,31,29]){
    await test(e)
    const a=await point(p,'d5'),c=await point(p,'d4',.7)
    console.log('angle',e,'square behind queen',a,'queen',c)
  }
  for(const e of [54,46,29]){
    await test(e)
    const d8=await point(p,'d8',.35),dest=await point(p,'d5')
    await p.mouse.move(d8.x,d8.y)
    await p.mouse.down()
    await p.mouse.move(dest.x,dest.y,{steps:3})
    console.log('before',e,await state(p),await p.evaluate(()=>({hover:game.hover,title:game.main.canvas.title})))
    await shot(p,'drag'+e)
    await p.mouse.up()
    console.log('after',e,await state(p))
  }
  await go(p,{},[fen])
  const d8=await point(p,'d8',.35),dest=await point(p,'d4',.74)
  await p.mouse.move(d8.x,d8.y)
  await p.mouse.down()
  await p.mouse.move(dest.x,dest.y,{steps:3})
  console.log('before default',await state(p),dest,await p.evaluate(()=>({hover:game.hover,title:game.main.canvas.title})))
  await shot(p,'dragqueen')
  await p.mouse.up()
  console.log('after default',await state(p))
  await go(p,{},['7k/8/8/8/8/4q3/8/4R2K w - - 0 1'])
  console.log('queen capture',await click(p,'e1',.3),await state(p))
})
