import assert from 'node:assert/strict'
import {run,play,load,waitTurn} from './board.mjs'

const opera='e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5'
const finish='6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 1 36'

async function cast(page,seed,draws){
  await page.evaluate(({seed,draws})=>{
    const orig=game.perform,random=game.director.random
    game.perform=function(board,move){
      game.perform=orig
      game.director.random=()=>draws.shift()??.2
      try{ orig.call(this,board,move,seed) }finally{ game.director.random=random }
    }
  },{seed,draws})
}

const width=+process.argv[2]||390, locale=process.argv[3]??'ru-RU'
const prefix=width+'-'+locale+'-'
await run(async(page,shot,save)=>{
  const snap=name=>shot(prefix+name)
  const touch=q=>page.locator(q).first().tap()
  try{
    await load(page)
    await cast(page,42,[0,0,.28])
    const early=await play(page,'b1a3',()=>snap('early-highlight'))
    await page.waitForFunction(()=>game.match.turns.length===2)
    await snap('early-cpu')
    console.log('Opening',await page.evaluate(()=>game.match.turns.map(t=>[t.result.san,t.scene?.exchange,t.remarks?.length])))
    await touch('#last')
    const label=await page.locator('#billing').innerText()
    assert.match(label,/1…/)
    await snap('early-last')
    await touch('[data-film="prev"]')
    await snap('early-prev')
    if(await page.locator('[data-film="exchange"]').count()){
      await touch('[data-film="exchange"]')
      await snap('early-exchange')
    }
    await touch('dialog .close')
    await waitTurn(page,early+1)
    await snap('early-return')
    await save(prefix+'events')
    console.log('Midgame',await load(page,opera))
    await cast(page,1392106973,[.1,.2,.1])
    await waitTurn(page)
    await snap('middle')
    const mid=await play(page,'c3b5',()=>snap('middle-highlight'))
    await page.waitForTimeout(980)
    await snap('middle-capture')
    await page.waitForTimeout(620)
    await snap('middle-reply')
    await page.waitForFunction(n=>game.match.turns.length>n,mid)
    await page.waitForTimeout(800)
    await snap('middle-cpu')
    await waitTurn(page,mid+1)
    await snap('middle-return')
    await touch('#last')
    await snap('middle-last')
    await touch('[data-film="prev"]')
    await snap('middle-prev')
    await touch('dialog .close')
    await save(prefix+'events')
    console.log('Endgame',await load(page,'',{},finish))
    await cast(page,43,[.125,.24])
    await waitTurn(page)
    await snap('end')
    await play(page,'e1e8',()=>snap('end-highlight'))
    await page.waitForTimeout(1100)
    await snap('end-mate')
    await page.waitForTimeout(1700)
    await snap('end-reply')
    await page.waitForSelector('dialog[open]')
    await snap('end-result')
    assert.equal(await page.evaluate(()=>game.match.outcome.reason),'checkmate')
    if(await page.locator('[data-do="finale"]').count()){
      await touch('[data-do="finale"]')
      await page.waitForTimeout(1100)
      await snap('end-finale')
    }
  }finally{
    await save(prefix+'events')
  }
},{width,height:width===390?844:740,locale})
