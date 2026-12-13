import assert from 'node:assert/strict'
import {run,ready,play,summary,setup,desk,phone,tiny,nav,dlg} from './lab.mjs'

await run(async({open})=>{
  const p=await open(null,'ru',phone)
  const scan=async name=>{
    const view=await p.evaluate(()=>{
      const side=(id)=>document.querySelector(id).dataset.color
      return {facing:Math.cos(stage.yaw)<0?'b':'w',localNear:game.nearBlack,below:side('#player'),above:side('#opponent'),lower:side('#my-pocket'),upper:side('#them-pocket')}
    })
    console.log(name,view)
    assert.equal(view.facing,view.below)
    assert.equal(view.lower,view.facing)
    assert.notEqual(view.upper,view.facing)
    assert.equal(view.upper,view.above)
    await summary(p,name)
  }
  await setup(p,'local','four')
  await play(p,'e2','e4')
  await play(p,'d7','d5')
  await play(p,'e4','d5')
  await ready(p)
  await p.keyboard.press('b')
  await ready(p)
  await scan('before')
  await nav(p,'resign')
  await dlg(p,'giveup')
  await p.waitForSelector('dialog.result[open]')
  await p.keyboard.press('Escape')
  await ready(p)
  await scan('after')
  await p.locator('#locale').click()
  await scan('after-lang')
},5474)
