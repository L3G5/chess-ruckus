import assert from 'node:assert/strict'

// Drive the real phone controls. The camera projects a square to screen
// coordinates even when a menu sits between it and the user.
export async function checkDismissal(p){
  await p.setViewportSize({width:320,height:568})
  const select=s=>p.locator(s)
  const tap=s=>select(s).tap()
  await tap('nav [data-do=new]')
  for(const [key,value] of [['players','local'],['variant','bughouse'],['lineup','four']])
    await tap('[data-field='+key+'][data-value='+value+']')
  await tap('dialog [data-do=apply]')
  const settle=()=>p.waitForFunction(()=>game.match.playersTurn&&!game.main.busy&&!game.tween&&!game.menu.open)
  const spot=(sq,lift=0)=>p.evaluate(([sq,lift])=>{
    const {stage,canvas}=game.main
    const loc=stage.where(sq.charCodeAt(0)-97+8*(Number(sq[1])-1),lift)
    const box=canvas.getBoundingClientRect()
    return [loc.x+box.x,loc.y+box.y]
  },[sq,lift])
  const count=()=>p.evaluate(()=>game.match.turns.length)
  const play=async uci=>{
    await settle()
    const n=await count()
    await p.touchscreen.tap(...await spot(uci.slice(0,2),.25))
    await p.touchscreen.tap(...await spot(uci.slice(2)))
    await p.waitForFunction(n=>game.match.turns.length>n,n)
  }
  for(const m of ['e2e4','d7d5','e4d5','e7e6','d5e6'])await play(m)
  await settle()
  await tap('#other')
  await p.waitForFunction(()=>game.match.view===1)
  await play('b1c3')
  await settle()
  const token='.playable [data-drop="0"]'
  await tap(token)
  const open=async()=>{
    await tap('#tray-open')
    await select('#reserve-card:popover-open').waitFor()
  }
  const stillYourMove=async()=>{
    await select('#reserve-card').waitFor({state:'hidden'})
    assert.equal(await count(),6)
    assert.equal(await p.evaluate(()=>game.match.view),1)
    assert.equal(await select(token).getAttribute('aria-pressed'),'true')
  }
  const a3=await spot('a3')
  const centre=async target=>{
    const {x,y,width,height}=await select(target).boundingBox()
    return [x+width/2,y+height/2]
  }
  for(const point of [a3,await centre('#other'),await centre('nav [data-do=undo]')]){
    await open()
    assert.equal(await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,point),'pop-shield')
    await p.touchscreen.tap(...point)
    await stillYourMove()
  }
  await open()
  const camera=()=>p.evaluate(()=>game.main.stage.view)
  const before=await camera()
  await p.mouse.move(...a3)
  await p.mouse.down()
  await p.mouse.move(a3[0]+(a3[0]>160?-72:72),a3[1]-22,{steps:5})
  await p.mouse.up()
  await stillYourMove()
  assert.deepEqual(await camera(),before)
  await open()
  await p.keyboard.press('Escape')
  await stillYourMove()
  await open()
  await tap('#reserve-card [data-pick="1"]')
  const second='.playable [data-drop="1"]'
  assert.equal(await select(second).getAttribute('aria-pressed'),'true')
  await p.touchscreen.tap(...a3)
  await p.waitForFunction(()=>game.match.turns.length===7)
  assert.equal(await p.evaluate(()=>game.match.turns.at(-1).result.san),'P@a3')
}
