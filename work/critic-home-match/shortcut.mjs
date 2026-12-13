import assert from 'node:assert/strict'
import {run,play,load,waitTurn} from './board.mjs'

const engine=process.env.RUCKUS_BROWSER||'chromium'
const width=Number(process.argv[2]||390)
const height=width===320?568:width===360?740:844
await run(async(page,shot,save)=>{
  await load(page)
  await page.evaluate(async()=>{
    const {legalMoves}=await import('/work/chess/index.ts')
    const draws=[0,0,.28]
    game.director.random=()=>draws.shift()??.98
    game.bots[0].choose=async pos=>legalMoves(pos).find(m=>m.from===57&&m.to===42)
    const perform=game.perform
    game.perform=function(board,move){return perform.call(this,board,move,42)}
  })
  await play(page,'b1a3')
  await page.waitForFunction(()=>game.match.turns.length===2)
  const banner=page.locator('#last'),line=page.locator('#bubble')
  assert.match(await banner.innerText(),/1… Nc6/)
  assert.equal(await line.evaluate(e=>getComputedStyle(e).pointerEvents),'none')
  const film=id=>page.locator('[data-film='+id+']')
  const earlier=film('previous-story')
  const label=page.locator('#billing')
  const snap=name=>shot(engine+'-'+width+'-'+name)
  await banner.tap()
  assert.match(await label.innerText(),/1… Nc6/)
  assert.equal((await earlier.innerText()).trim(),'1. Na3 · На краешке')
  await snap('link')
  await earlier.tap()
  assert.match(await label.innerText(),/1\. Na3/)
  assert.equal(await page.locator('#clip-name').innerText(),'На краешке')
  assert.match(await page.locator('#exchange').textContent(),/Можно за край одним глазком/)
  await snap('heard')
  await film('locale').tap()
  assert.equal(await page.locator('#clip-name').innerText(),'Right on the Edge')
  assert.match(await page.locator('#exchange').textContent(),/Can I peek over the edge/)
  await film('next').tap()
  assert.match(await label.innerText(),/1… Nc6/)
  assert.equal((await earlier.innerText()).trim(),'1. Na3 · Right on the Edge')
  await snap('english')
  await earlier.tap()
  await page.locator('#playhead').evaluate(e=>{e.value='815';e.dispatchEvent(new Event('input',{bubbles:true}))})
  await page.waitForTimeout(230)
  await snap('retort')
  await page.locator('dialog .close').tap()
  await waitTurn(page,2)
  assert.match(await banner.innerText(),/1… Nc6/)
  assert.deepEqual(await page.evaluate(()=>game.match.turns.map(t=>t.result.san)),['Na3','Nc6'])
  // If the director proposed the line but another occupied the stage, it
  // has no recorded exchange. Turning the voices off hides it too.
  for(const mode of ['off','declined']){
    await page.evaluate(mode=>{
      game.options.frequency=mode==='off'?'off':'normal'
      if(mode==='declined')game.match.turns[0].remarks=[]
    },mode)
    await banner.tap()
    assert.equal(await earlier.count(),0)
    await page.locator('dialog .close').tap()
  }
  await save(engine+'-'+width+'-shortcut')
  console.log(engine,width,'1… Nc6 to Na3, both languages, next move, mute and declined exchange passed.')
},{width,height})
