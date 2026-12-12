import {play} from './player.mjs'

// Regular keyboard input and the board's public accessible label.
await play(async({page,key,turn,action,tab,shot,info,start})=>{
  async function choose(square){
    const label=await page.locator('#board').getAttribute('aria-label')
    const from=label.match(/board\. ([a-h][1-8])/)[1]
    const dx=square.charCodeAt(0)-from.charCodeAt(0)
    const dy=Number(square[1])-Number(from[1])
    for(let i=0;i<Math.abs(dx);i++)await key(dx<0?'ArrowLeft':'ArrowRight')
    for(let i=0;i<Math.abs(dy);i++)await key(dy<0?'ArrowDown':'ArrowUp')
    const here=await page.locator('#board').getAttribute('aria-label')
    if(!here.includes('board. '+square+',')) throw new Error('Lost focus navigating from '+from+' to '+square+': '+here)
    await key('Enter')
  }
  await action('Settings')
  await action('Comedy')
  await action('Often')
  await action('Apply')
  let finished=false
  for(let attempt=0;attempt<7&&!finished;attempt++){
    await start('Medium')
    await tab(true)
    await choose('f2')
    await choose('f3')
    await turn()
    const reply=(await info()).last
    console.log(attempt,reply)
    if(!reply?.match(/(e[56]|Nc6)$/)&&attempt<6)continue
    await choose('g2')
    await choose('g4')
    await page.locator('#turn').filter({hasText:/Your move|You lose/}).waitFor({timeout:25000})
    console.log('second reply',await info())
    if(reply?.includes('Nc6') && (await info()).turn==='Your move'){
      await choose('a2')
      await choose('a3')
      await page.locator('#turn').filter({hasText:/Your move|You lose/}).waitFor({timeout:25000})
      console.log('third reply',await info())
    }
    if((await info()).turn==='You lose'){
      finished=true
      await shot('mate')
      await page.getByRole('dialog').waitFor({timeout:15000})
      await shot('result')
      console.log('result',(await page.getByRole('dialog').innerText()).slice(0,400))
      await page.getByRole('dialog').getByRole('button',{name:'Moves',exact:true}).click()
      await shot('final-moves')
      await action('Banter')
      await shot('final-banter')
      await key('Escape')
      await action('Result')
      await action('Rematch')
      await turn()
      await shot('rematch')
    }
  }
  if(!finished)console.log('No forced mate found in these openings')
})
