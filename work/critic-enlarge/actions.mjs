export default async function({p,tap,press,shot,measure,clip,key,touch}){
  const state=async label=>{
    const out=await p.evaluate(()=>{
      const a=game.menu.library,el=document.activeElement
      return [!!a,a?.expanded,el.dataset.film||el.id||el.dataset.do,a?.clip.id,Math.round(a?.position*1000),a?.playing,a?.rate,a?.loop,a?.theatre.framing]
    })
    console.log(key,label,JSON.stringify(out))
  }
  await p.locator('#play-rate').selectOption('.25')
  await tap('[data-film=loop]')
  await tap('[data-film=restart]')
  if(touch)await tap('[data-film=enlarge]'); else await press('f')
  await state('playing')
  await tap('[data-film=play]')
  await state('pause')
  const box=await p.locator('#preview').boundingBox()
  const x=box.x+box.width/2,y=box.y+box.height/2
  if(touch){
    const cd=await p.context().newCDPSession(p)
    const gesture=async (type,...touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
    await gesture('touchStart',{x:x-40,y,id:0},{x:x+40,y,id:1})
    await gesture('touchMove',{x:x-46,y,id:0},{x:x+46,y,id:1})
    await gesture('touchEnd')
    await gesture('touchStart',{x,y,id:0})
    await gesture('touchMove',{x:x-20,y:y+10,id:0})
    await gesture('touchEnd')
  }else{
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-20,y+10);await p.mouse.up();await p.mouse.wheel(0,-120)
  }
  await p.waitForTimeout(130)
  await state('zoom')
  await press('t')
  await state('compare')
  await press('Escape')
  await state('restore')
  await tap('[data-film=reset]')
  await state('reset')
  await tap('[data-film=search]')
  await p.locator('#query').fill('royal')
  await p.keyboard.type('f')
  await state('search F')
  await p.locator('#query').fill('royal')
  await press('Enter')
  await press('f')
  await state('search enter F')
  await press('/')
  await state('search again')
  await tap('[data-film=clear]')
  await tap('[data-reel=rivals]')
  await tap('[data-film=enlarge]')
  await shot('rivals')
  await tap('[data-film=next]')
  await state('next')
  await tap('.close')
  await state('close')
}
