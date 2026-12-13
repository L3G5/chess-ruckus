import {run,load,waitTurn,tap} from './board.mjs'
import assert from 'node:assert/strict'

// A thirteen-ply legal prefix from live.mjs. The next two computer plies
// are fixed to real recaptures, leaving normal animation and dialogue timing.
const immediate=process.argv[2]!=='slow'
const score='e2e4 e7e6 g1f3 g8e7 d2d4 g7g6 b1c3 b8c6 f1c4 d7d5 e4d5 e6d5 c3d5'
await run(async(page,shot,save)=>{
  await load(page,score)
  await page.evaluate(async immediate=>{
    const {parseSquare,legalMoves}=await import('/work/chess/index.ts')
    game.bots[0].choose=async pos=>{
      const from=game.match.turns.length===13?'e7':'d8'
      const m=legalMoves(pos).find(m=>m.from===parseSquare(from)&&m.to===parseSquare('d5'))
      if(!m)throw Error('Expected a legal recapture from '+from)
      return m
    }
    const perform=game.perform
    const draws=[.2,.90]
    game.director.random=()=>draws.shift()??.99
    game.perform=function(board,move){return perform.call(this,board,move,2)}
    // Reproduce an immediate recapture, even if the test runner is slow
    // to deliver the two taps. Only stop time between legal moves.
    let stamp=game.previous
    if(immediate)Object.defineProperty(game,'previous',{
      get(){return game.match.turns.length===14&&!game.main.busy?0:stamp},
      set(value){stamp=value}
    })
    game.plan(0,120)
  },immediate)
  await waitTurn(page,14)
  if(!immediate)await page.waitForFunction(()=>!game.voice.current)
  await tap(page,'c4')
  await tap(page,'d5')
  await waitTurn(page,16)
  await shot('spoons-finish')
  await page.waitForTimeout(1500)
  await save('spoons')
  const result=await page.evaluate(()=>({
    moves:game.match.turns.slice(13).map(t=>t.result.san),
    text:game.match.turns[13].remarks.map(r=>r.text),
    frames:events.filter(e=>e.n>=14&&!e.busy).map(e=>[e.at,e.san,e.spoken])
  }))
  console.log(result)
  assert.deepEqual(result.moves,['Nxd5','Bxd5','Qxd5'])
  assert.deepEqual(result.text,['Why wooden spoons?','The silver ones wake the cook.'])
  const words='От серебряных повар просыпается.'
  assert.ok(result.frames.some(([,m,s])=>m==='Nxd5'&&s.includes(words)))
  assert.ok(result.frames.every(([,m,s])=>m==='Nxd5'||!s.includes(words)))
  await page.locator('#last').tap()
  const prev=page.locator('[data-film="prev"]')
  await prev.tap()
  await prev.tap()
  assert.ok((await page.locator('#billing').innerText()).includes('7… Nxd5'))
  const lines=await page.locator('#exchange').textContent()
  assert.ok(lines.includes(words),lines)
})
