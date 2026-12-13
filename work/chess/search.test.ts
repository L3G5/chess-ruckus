import assert from 'node:assert/strict'
import test from 'node:test'
import { createBot, createPosition, fromFen, legalMoves, parseSquare, play, transfer } from './index'
import { analyze, bestMove } from './search'
import type { Level, Move, Position } from './types'

const levels: Level[] = ['casual', 'intermediate', 'strong']

function assertLegal(position: Position, move: Move | null) {
  assert.ok(move)
  assert.ok(legalMoves(position).some(m => JSON.stringify(m) === JSON.stringify(move)))
}

test('opening repertoire offers seeded variety and reproducible lines', () => {
  const pos = createPosition()
  const choices = new Set<string>()
  for (let seed = 0; seed < 128; seed++) {
    const report = analyze(pos, 'intermediate', { seed })
    assert.equal(report.source, 'opening')
    assert.deepEqual(report.move, bestMove(pos, 'intermediate', { seed }))
    choices.add(play(pos, report.move!).san)
  }
  assert.deepEqual(choices, new Set(['e4', 'd4', 'c4', 'Nf3', 'g3']))
  assert.equal(analyze(createPosition('bughouse'), 'casual').source, 'opening')
  const reserve = transfer(createPosition('bughouse'), { id: 'B:f8', color: 'b', role: 'b' })
  assert.equal(analyze(reserve, 'casual', { depth: 1 }).source, 'search')
})

test('all levels find mate by underpromotion and by reserve drop', () => {
  const under = fromFen('1B6/6P1/5N1k/8/8/5KR1/4n3/8 w - - 0 1')
  const drop = fromFen('7k/8/5K2/8/8/8/8/8[Q] w - - 0 1', 'bughouse')
  for (const level of levels) {
    assert.equal(play(under, bestMove(under, level)!).san, 'g8=N#')
    const mate = play(drop, bestMove(drop, level)!)
    assert.equal(mate.san, 'Q@g7#')
    assert.equal(bestMove(mate.position, level), null)
  }
})

test('search prefers a useful partner delivery over greed on the local board', () => {
  const local = fromFen('7k/8/8/6n1/5P2/8/1r6/2B1K3 w - - 0 1', 'bughouse')
  const partner = fromFen('8/5N2/8/n7/8/8/1b3rk1/RK6 b - - 0 1', 'bughouse', 'B')
  const options = { timeMs: 1000, depth: 3, seed: 9 }
  const solo = play(local, bestMove(local, 'intermediate', options)!)
  assert.equal(solo.san, 'Bxb2+')
  const teamed = play(local, bestMove(local, 'intermediate', { ...options, partner })!)
  assert.equal(teamed.san, 'fxg5')
  const delivered = transfer(partner, teamed.captured!)
  assert.equal(play(delivered, bestMove(delivered, 'intermediate', options)!).san, 'N@c3#')
  assert.equal(partner.pockets.b.length, 0)
})

test('root variety never turns a failing bound into a better mate', () => {
  const local = fromFen('6k1/5ppp/8/8/3q4/8/6PP/3R2RK[BNRn] w - - 0 18', 'bughouse')
  for (const level of ['intermediate', 'strong'] as const) {
    const report = analyze(local, level, { depth: 2, seed: 31, timeMs: 5000 })
    assert.equal(report.score, 29995)
    assert.ok(report.move)
    const reply = play(local, report.move).position
    assert.equal(legalMoves(reply).some(m => play(reply, m).status.reason === 'checkmate'), false)
  }
})

test('a legal stable fallback exists for every position even with zero think time', () => {
  const boards = [
    createPosition(),
    createPosition('chess960', 411),
    fromFen('4k3/8/8/8/8/8/8/5KR1 w G - 0 1', 'chess960'),
    fromFen('k3r3/8/8/8/8/8/8/4K3[N] w - - 0 1', 'bughouse'),
    fromFen('3q1r1k/ppp2ppp/4b3/3p4/2PP4/2N2N2/PP3PPP/3Q1RK1[QBPNRnqbrp] w - - 0 18', 'bughouse'),
  ]
  for (const pos of boards) {
    const before = structuredClone(pos)
    for (const level of levels) assertLegal(pos, bestMove(pos, level, { timeMs: 0, book: false }))
    assert.deepEqual(pos, before)
  }
})

test('iterative search completes its requested depth in a small tactical position', () => {
  const pos = fromFen('7k/8/8/8/3q4/8/8/3QK3 w - - 0 1')
  const result = analyze(pos, 'strong', { depth: 3, seed: 14, timeMs: 2000 })
  assert.equal(result.depth, 3)
  assert.ok(result.nodes > 0)
  assert.equal(play(pos, result.move!).san, 'Qxd4+')
  assert.equal(bestMove(fromFen('7k/8/8/8/8/8/8/1K6 w - - 0 1'), 'casual'), null)
})

test('bot cancellation, replacement and disposal resolve stale requests cleanly', async () => {
  const bot = createBot()
  const pos = createPosition()
  const first = bot.choose(pos, 'strong')
  const second = bot.choose(pos, 'casual')
  assert.equal(await first, null)
  assertLegal(pos, await second)
  const third = bot.choose(pos, 'strong', { book: false })
  bot.cancel()
  assert.equal(await third, null)
  bot.dispose()
  assert.equal(await bot.choose(pos, 'intermediate'), null)
})

test('an opening capture that supplies mate gets a search for either color',()=>{
  const line=(board:'A'|'B',moves:string)=>{
    let pos=createPosition('bughouse',518,board)
    for(const m of moves.split(' ')) {
      pos=play(pos,{from:parseSquare(m.slice(0,2)),to:parseSquare(m.slice(2))}).position
    }
    return pos
  }
  for(const [a,b,capture,drop] of [
    ['e2e4 e7e5 g1f3 b8c6','f2f4 e7e5 a2a3 f8c5 a3a4','Nxe5','P@f2#'],
    ['d2d4 d7d5 c2c4','e2e4 f7f5 f1c4 a7a6','dxc4','P@f7#'],
  ]){
    const pos=line('A',a),partner=line('B',b)
    for(const level of levels){
      const opts={depth:2,seed:2,timeMs:1000}
      assert.equal(analyze(pos,level,opts).source,'opening')
      const report=analyze(pos,level,{...opts,partner})
      assert.equal(report.source,'search')
      const sent=play(pos,report.move!)
      assert.equal(sent.san,capture)
      const receiving=transfer(partner,sent.captured!)
      assert.equal(play(receiving,bestMove(receiving,level,opts)!).san,drop)
      assert.equal(partner.pockets[partner.turn].length,0)
    }
  }
})
