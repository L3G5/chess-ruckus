// Four browser tabs on the local BroadcastChannel transport. No public peer connections.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const root = 'work/critic-crossing'
const vite = await createServer({configFile:false, cacheDir:root + '/vite', server:{host:'127.0.0.1', port:0, hmr:false}, logLevel:'error'})
await vite.listen()
const base = vite.resolvedUrls.local[0]
const b = await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
const pages = [], errors = []
try {
  const ctx = await b.newContext({viewport:{width:880,height:660}})
  await ctx.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort())
  await ctx.routeWebSocket('**/*', ws => ws.close())
  const page = async () => {
    const p = await ctx.newPage()
    p.on('pageerror', e => errors.push(e.message))
    p.setDefaultTimeout(30000)
    await p.goto(base + '?lang=ru')
    await p.waitForFunction(() => window.game)
    await p.evaluate(async () => {
      const {Room} = await import('/src/online/room.ts')
      const {crowdedPocket,crownBack} = await import('/work/critic-crossing/fixtures.ts')
      Object.assign(window,{Room,route:crowdedPocket(),second:crownBack('q',0)})
      window.prefs = {...game.options, ...route.match.options, players:'online', speed:'reduced', sound:false, frequency:'off'}
      window.overlap = []
      const audit = () => {
        if (game.partner) for (const id of game.main.stage.actors.keys()) {
          if (game.partner.stage.actors.has(id)) overlap.push([game.match.turns.length, id])
        }
        requestAnimationFrame(audit)
      }
      requestAnimationFrame(audit)
      window.placement = () => {
        const m = game.match
        const pos = m.positions.map((p, idx) => {
          const show = idx === m.view ? game.main : game.partner
          const visible = [...show.stage.actors].map(([id,{square,model}]) => [id,model.piece.role,model.piece.color,square]).sort()
          const board = p.board.flatMap((piece, i) => piece ? [[piece.id,piece.role,piece.color,i]] : []).sort()
          if (JSON.stringify(visible) !== JSON.stringify(board)) throw Error('3D figure does not match board ' + idx)
          return [visible, p.pockets, p.turn]
        })
        const events = m.turns.map(t => [t.board,t.result.san,t.seed,t.result.piece.id])
        return {pos,events,overlap}
      }
    })
    pages.push(p)
    return p
  }
  const host = await page()
  const code = await host.evaluate(() => {
    const room = Room.host(prefs)
    game.join(room,prefs,new Map())
    return room.code
  })
  for (let i=0; i<3; i++) {
    const guest = await page()
    await guest.evaluate(code => game.join(Room.join(code),prefs,new Map()), code)
    await guest.waitForFunction(() => game.room.frame?.you)
  }
  await host.waitForFunction(() => game.room.complete)
  await host.evaluate(() => game.room.act({type:'start'}))
  const tabs = {}
  for (const p of pages) {
    await p.waitForFunction(() => game.match.online && game.room.complete && !game.menu.open)
    tabs[await p.evaluate(() => game.room.frame.you)] = p
  }
  console.log('Local tabs joined', Object.keys(tabs))
  const all = async n => {
    await Promise.all(pages.map(p => p.waitForFunction(n => game.match.turns.length === n &&
      game.room.record.turns.length === n && !game.main.busy && !game.partner.busy && !game.match.waiting, n)))
    const positions = await Promise.all(pages.map(p => p.evaluate(() => placement())))
    assert.deepEqual(positions[0].overlap, [])
    for (const position of positions.slice(1)) assert.deepEqual(position, positions[0])
    console.log('Host and three guests agree on both 3D casts, pockets, moves and seeds at', n, 'plies')
  }
  const play = async name => {
    const moves = await host.evaluate(name => window[name].match.turns.map(t => ({
      who:(t.board ? 'B' : 'A') + t.before.turn, move:t.result.move, san:t.result.san,
    })), name)
    const wait = (p,i) => p.waitForFunction(i => !game.main.busy && game.match.playersTurn &&
      game.match.turns.length === i && !game.menu.open, i)
    for (const [i, {who,move,san}] of moves.entries()) {
      const p = tabs[who]
      if (name === 'route' && i === 6) {
        await all(6)
        await tabs.Bb.evaluate(() => game.menu.show('moves'))
      }
      if (name === 'route' && i === 10) {
        await tabs.Bb.waitForFunction(() => game.room.record.turns.length === 10)
        assert.equal(await tabs.Bb.evaluate(() => game.match.turns.length),6)
        await tabs.Bb.evaluate(() => game.menu.returnToGame())
        await all(10)
        console.log('A guest paused on the move list caught up through a drop and two transfers')
      }
      if (name === 'route' && i === 17) {
        await all(17)
        await tabs.Bw.locator('#my-pocket [data-drop="1"]').click()
        assert.equal(await tabs.Bw.evaluate(() => game.selection.reserve.id),'A:e2')
      }
      await wait(p,i)
      if (move.drop) {
        if (name === 'route' && i === 18) {
          assert.deepEqual(await p.evaluate(() => game.match.home.pockets.w.map(x => x.id)), ['A:c2','A:e2','A:a2'])
          assert.equal(await p.locator('#my-pocket [aria-pressed=true]').getAttribute('data-drop'),'1')
          console.log('Pocket retained selected A:e2 through another incoming pawn')
        } else {
          const index = await p.evaluate(id => game.match.home.pockets[game.match.movable].findIndex(x => x.id === id),move.dropId)
          assert.ok(index >= 0)
          await p.locator('#my-pocket [data-drop="' + index + '"]').click()
        }
        const proposal = await p.evaluate(to => game.activeMoves.get(to)[0], move.to)
        assert.equal(proposal.dropId, move.dropId)
        await p.evaluate(to => game.touch(to), move.to)
      } else {
        await p.evaluate(move => game.play(game.match.view,move), move)
      }
      await p.waitForFunction(i => game.match.turns.length === i + 1, i)
      assert.equal(await p.evaluate(() => game.match.turns.at(-1).result.san),san)
    }
    await all(moves.length)
    const end = await host.evaluate(name => {
      const fixture = window[name]
      return {wanted:fixture.match.positions, actual:game.match.positions, id:game.match.turns.at(-1).result.piece.id}
    },name)
    assert.deepEqual(end.actual,end.wanted)
    console.log('Last drop',moves.at(-1).san,end.id)
  }
  await play('route')
  await host.evaluate(() => game.room.act({type:'resign',round:game.room.frame.round}))
  await Promise.all(pages.map(p => p.waitForFunction(() => game.room.record.outcome?.reason === 'resign')))
  await Promise.all(pages.map(p => p.evaluate(() => game.room.act({type:'again',round:game.room.frame.round}))))
  await Promise.all(pages.map(p => p.waitForFunction(() => game.room.frame.round === 2 && !game.match.turns.length)))
  await play('second')
  assert.deepEqual(errors,[])
} catch (error) {
  for (const p of pages) console.log(await p.evaluate(() => ({seat:game.room?.frame?.you, count:game.match.turns.length,
    problem:game.room?.problem, visible:!document.hidden, last:game.match.turns.at(-1)?.result.san, mode:game.menu.mode})).catch(() => undefined))
  console.log(errors)
  throw error
} finally {
  await b.close()
  await vite.close()
}
