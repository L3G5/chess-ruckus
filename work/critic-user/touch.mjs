import { play, inspectLayout } from './player.mjs'
await play(async ({page,action,shot,turn,wait,width,height})=>{
  const sizes = width===390?[[390,844],[844,390],[375,667],[320,568],[568,320],[667,375]]:[[width,height]]
  const layout = async (label)=>{
    for (const [w,h] of sizes){
      await page.setViewportSize({width:w,height:h})
      await wait(450)
      console.log(label,w,await page.evaluate(inspectLayout))
      await shot(label+'-'+w)
    }
    await page.setViewportSize({width,height})
    await wait(500)
  }
  console.log('board',await page.locator('#board').boundingBox())
  await layout('default')
  await action('New game')
  await shot('match')
  await action('Bughouse')
  await action('21st century')
  await shot('setup')
  await action('Start game')
  await turn()
  await wait(2000)
  console.log('board',await page.locator('#board').boundingBox())
  await layout('bug')
  await action('Enlarge partner board')
  await shot('partner')
  await action('Shrink partner board')
  await action('Cast & photos')
  await shot('cast')
  await action('Comedy')
  await shot('comedy')
})
