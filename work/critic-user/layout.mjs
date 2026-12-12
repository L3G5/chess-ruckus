import {play,inspectLayout} from './player.mjs'

await play(async ({page,shot,start,tab,key,turn,info,wait})=>{
  await tab()
  await key('Enter','ArrowUp','ArrowUp','Enter')
  await turn()
  await key('u')
  console.log('undo',await info())
  await shot('undo')
  await key('y')
  await shot('redo')
  await start('Bughouse','Fantasy')
  await tab(true)
  await key('Enter')
  console.log('selection',await info())
  for (const [width,height] of [[1366,768],[1040,680],[1024,600],[900,600],[768,600],[720,580],[960,800],[900,760],[820,1024],[768,1024],[650,948],[600,860],[360,780],[375,667],[320,568],[280,653],[480,320],[568,320],[600,340],[800,390],[930,405]]){
    await page.setViewportSize({width,height})
    await wait(220)
    const issues = await page.evaluate(inspectLayout)
    console.log(width,height,JSON.stringify(issues))
    if(issues.length||[1366,768,375,320,390,960,1024].includes(width)) await shot('bug-'+width+'x'+height)
  }
})
