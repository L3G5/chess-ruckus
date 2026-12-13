// Browser confirmation that a real occupied speech bubble at 14 no longer
// prevents the offered reply from being played by the same pair at 24.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const server = await createServer({configFile:false,cacheDir:'work/critic-crossing/vite',server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await server.listen()
const b = await browser()
try {
  const p = await b.newPage({viewport:{width:880,height:680}})
  const problems = []
  p.on('pageerror', e => problems.push(e.message))
  await p.goto(server.resolvedUrls.local[0] + '?lang=ru')
  await p.waitForFunction(() => window.game)
  const visits = await p.evaluate(async () => {
    const {retryCrossing} = await import('/work/critic-crossing/fixtures.ts')
    const {match,first,repeat,retry} = retryCrossing()
    game.begin({...game.options,...match.options,frequency:'often',speed:'fast',sound:false,autoZoom:false,slowCaptures:false})
    game.openingAt = 0
    game.director.random = () => 0
    const trace = []
    for (const [i, t] of match.turns.entries()) {
      game.perform(t.board,t.result.move,t.seed)
      const end = Math.max(game.main.finalTime,game.partner.finalTime) + 1
      game.voice.tick(end - 2)
      const previous = game.voice.current?.line.speaker.id
      game.time = end
      game.main.tick(end)
      game.partner.tick(end)
      game.voice.tick(end)
      const turn = game.match.turns[i]
      if ([first,repeat,retry].includes(i)) {
        const act = turn.scene?.exchange
        const line = game.voice.current?.performance?.act
        trace.push({i,previous,offer:act?.key,row:act?.row,lines:turn.remarks?.length,
          speaking:line?.key,cast:line?.cast.map(x => x.id),
          gestures:line?.cast.map(x => game.main.bits.get(x.id)?.exchange?.act.key)})
      }
      // Play the move straight after g6 while the character is still
      // speaking. Elsewhere let both parts and the cooldown run through.
      if (i !== repeat - 1) for (let n = 0; n < 3; n++) {
        game.time += 4000
        game.voice.tick(game.time)
      }
    }
    return trace
  })
  console.log(JSON.stringify(visits,null,2))
  assert.deepEqual(visits.map(v => v.offer),['arrivalP','repeatP','repeatP'])
  assert.deepEqual(visits.map(v => v.row),[0,0,0])
  assert.ok(visits[1].previous)
  assert.deepEqual(visits.map(v => v.lines),[2,0,2])
  for (const v of [visits[0],visits[2]]) {
    assert.equal(v.speaking,v.offer)
    assert.deepEqual(v.cast,['A:e2','B:e1'])
    assert.deepEqual(v.gestures,[v.offer,v.offer])
  }
  assert.deepEqual(problems,[])
} finally {
  await b.close()
  await server.close()
}
