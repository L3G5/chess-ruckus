import {run,play,waitTurn} from './board.mjs'
await run(async(page,shot,save)=>{
  await shot('initial')
  await play(page,'e2e4',()=>shot('picked'))
  await page.waitForFunction(()=>game.match.turns.length===2)
  await shot('reply')
  await page.locator('#last').tap()
  await shot('replay')
  console.log(await page.locator('dialog').innerText())
  await page.keyboard.press('Escape')
  await waitTurn(page,2)
  await shot('returned')
  await save('quick')
})
