import {play,inspectLayout} from './player.mjs'
import assert from 'node:assert/strict'
await play(async({page,key,info,shot,turn,tab,width,height,profile})=>{
  async function focusButton(name){
    for(let i=0;i<32;++i) {
      const focus=await page.evaluate(()=> document.activeElement.getAttribute('aria-label')||document.activeElement.innerText.trim())
      if(name instanceof RegExp?name.test(focus):focus===name)return
      await key('Tab')
    }
    throw new Error('Cannot focus '+name)
  }
  async function choose(name){await focusButton(name); await key('Enter')}
  await tab()
  await key('n')
  await choose('Bughouse')
  await choose('Fantasy')
  await choose('Start game')
  await turn()
  await tab(true)
  console.log('start',await info())
  await key('Enter','ArrowUp','ArrowUp')
  await shot('e4')
  await key('Enter')
  await turn()
  console.log('after CPU',await info())
  await key('u')
  const undo=await info()
  console.log('undo',undo)
  await shot('undo')
  assert(!undo.square.includes('e4, White Pawn'))
  await key('y')
  await shot('redo')
  await choose('Enlarge partner board')
  await key('Tab','n','u','Shift+Tab','h')
  console.log('overlay',await info())
  assert.equal((await info()).label,'Shrink partner board')
  await shot('overlay')
  await key('Escape')
  assert.equal((await info()).label,'Enlarge partner board')
  await tab(true)
  await key('ArrowRight','ArrowRight','ArrowDown','ArrowDown','ArrowDown')
  if((await info()).square.includes('g1,')){
    await key('Enter','ArrowLeft','ArrowUp','ArrowUp','Enter')
    await turn()
  }
  await shot('knight')
  await page.locator('#my-pocket button:enabled').first().waitFor({timeout:60000})
  await choose(/^Drop /)
  console.log('selected reserve',await info())
  await shot('reserve')
  const selected=await info()
  assert.match(selected.label,/Chess board/)
  if(profile.includes('narrow')){
    for(const [w,h] of [[390,844],[360,780],[375,667],[320,568],[280,653],[480,320],[568,320]]){
      await page.setViewportSize({width:w,height:h})
      await shot('reserve-'+w)
      console.log(w,h,await page.evaluate(inspectLayout))
    }
    await page.setViewportSize({width,height})
  }
  if(selected.square.includes('f3,'))await key('ArrowRight')
  else if(selected.square.includes('g1,'))await key('ArrowUp','ArrowUp')
  if((await info()).square.includes('legal destination')) {
    await key('Enter')
    console.log('drop',await info())
    await turn()
    await shot('drop')
  }
  await key('n')
  await choose('Classic')
  await choose('Black')
  await choose('Start game')
  await turn()
  await tab(true)
  console.log('black',await info())
  assert.match((await info()).square,/e7, Black Pawn/)
  await shot('black')
})
