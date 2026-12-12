import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createPosition, fromFen, legalMoves, parseSquare as sq, play, transfer,
  type Position,
} from '../chess/index'
import { Director, type BanterSettings } from './index'
import { companyFor } from './cast'
import { captures, flirt } from './captures'
import { conversation, rivals } from './rivals'
import * as book from './repertoire'
import type { Script } from './scripts'

const normal: BanterSettings = {
  frequency: 'normal', language: false, cheeky: false, antics: true,
}
const mute: BanterSettings = { ...normal, frequency: 'off' }
const off: BanterSettings = { ...mute, antics: false }
const saucy: BanterSettings = { ...normal, cheeky: true }
const zero = () => 0
const move = (pos: Position, from: string, to: string) =>
  play(pos, { from: sq(from), to: sq(to) })

function allScripts(section: unknown): Script[] {
  if (!section || typeof section !== 'object') return []
  return 'line' in section ? [section as Script] : Object.values(section).flatMap(allScripts)
}

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
}

test('the same actors keep their roles in all 960 arrangements', () => {
  const getCompany = (p: Position) => {
    const director = new Director(p)
    return p.board.flatMap(piece => piece
      ? [piece.color + piece.role + director.actor(piece).name] : []).sort()
  }
  const ensemble = getCompany(createPosition())
  assert.equal(ensemble.length, 32)
  for (let i = 0; i < 960; i++) {
    assert.deepEqual(getCompany(createPosition('chess960', i)), ensemble)
  }
})

test('editorial guardrails cover every script and both complete companies', () => {
  const actors = [...companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')]).values()]
  assert.equal(new Set(actors.map(p => p.name)).size, 64)
  const strong = /\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i
  const lines = actors.flatMap(p => [p.sample, p.move, p.takes, p.exits])
  for (const line of lines) assert.doesNotMatch(line, strong)
  for (const script of allScripts([book, captures, flirt, rivals])) {
    const beats = [script.line, script.reply, script.callback].filter(Boolean) as string[]
    assert.ok(beats.join('').length <= 72, script.line)
    if (!script.language) for (const line of beats) assert.doesNotMatch(line, strong)
    lines.push(...beats)
  }
  assert.equal(new Set(lines).size, lines.length, 'line appears in two scripts')
  for (const line of lines) {
    assert.equal(line.trim(), line)
    assert.ok(line.length > 0 && line.length <= 44, line)
  }
})

test('named rivalries keep the same speaking order whichever piece wins', () => {
  const cast = companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')])
  const names = new Set([...cast.values()].map(p => p.name))
  for (const [first, targets] of Object.entries(rivals)) {
    assert.ok(names.has(first), first)
    for (const [second, script] of Object.entries(targets)) {
      assert.ok(names.has(second), second)
      assert.equal(conversation(first, second), script)
      assert.deepEqual(conversation(second, first), { ...script, lead: 'other' })
    }
  }
  const pos = createPosition()
  const afterE4 = move(pos, 'e2', 'e4').position
  const afterD5 = move(afterE4, 'd7', 'd5').position
  const afterCapture = move(afterD5, 'e4', 'd5')
  const scene = new Director(pos, () => 0.5).afterMove(afterD5, afterCapture, 3, normal)
  assert.equal(scene?.lines[0].text, rivals.Len.Jem.line)
})

test('all 30 legal ordered capture pairs have bespoke clean and strong material', () => {
  for (const role of ['p', 'n', 'b', 'r', 'q', 'k'] as const) {
    for (const victim of ['p', 'n', 'b', 'r', 'q'] as const) {
      const scripts = captures[role][victim]
      assert.ok(scripts.filter(s => !s.language).length >= 5)
      assert.ok(scripts.some(s => s.language))
      assert.ok(scripts.some(s => s.reply))
      const start = role === 'n' ? 'c2' : role === 'r' ? 'd3' : 'c3'
      const third = role === 'r' ? '3R4' : role === 'n' ? '8' : '2' + role.toUpperCase() + '5'
      const rank2 = role === 'n' ? '2N5' : '8'
      const rank1 = role === 'k' ? '8' : 'K7'
      const pos = fromFen('7k/7p/8/8/3' + victim + '4/' + third + '/' + rank2 + '/' + rank1 + ' w - - 0 1')
      const before = JSON.stringify(pos)
      const result = move(pos, start, 'd4')
      const scene = new Director(pos, zero).afterMove(pos, result, 1, normal)
      assert.equal(scene?.lines[0].text, scripts[0].line)
      assert.equal(JSON.stringify(pos), before)
    }
  }
})

test('adjacent pawns may miss, exchange words, stay silent or do nothing', () => {
  const pos = move(createPosition(), 'e2', 'e4').position
  const result = move(pos, 'd7', 'd5')
  const run = (settings: BanterSettings, rng = zero) =>
    new Director(pos, rng).afterMove(pos, result, 2, settings)
  const scene = run(normal)
  assert.equal(scene?.stunt?.kind, 'slap')
  assert.equal(scene?.stunt?.actor.id, 'A:d7')
  assert.equal(scene?.stunt?.target.id, 'A:e2')
  assert.equal(scene?.lines.length, 2)
  assert.equal(run(mute)?.stunt?.kind, 'slap')
  assert.deepEqual(run(mute)?.lines, [])
  const wordsOnly = run({ ...normal, antics: false })
  assert.ok(wordsOnly?.lines.length)
  assert.equal(wordsOnly?.stunt, undefined)
  assert.equal(run(off), null)
  assert.equal(run(normal, () => 0.99), null)
})

test('after a miss, a pawn can land a rematch or see their rival taken by a teammate', () => {
  const settings = { ...normal, frequency: 'often' as const }
  const initial = createPosition()
  const p1 = move(initial, 'b1', 'c3').position
  const p2 = move(p1, 'a7', 'a6').position
  const before = move(p2, 'e2', 'e4').position
  const approach = move(before, 'd7', 'd5')
  for (const start of ['e4', 'c3']) {
    const director = new Director(initial, zero)
    assert.equal(director.afterMove(before, approach, 4, settings)?.stunt?.kind, 'slap')
    const result = move(approach.position, start, 'd5')
    const scene = director.afterMove(approach.position, result, 5, settings)
    assert.equal(scene?.lines[0].speaker.id, 'A:e2')
    assert.equal(scene?.lines[0].text, (start === 'e4' ? book.rematch : book.interrupted)[0].line)
  }
})

test('the queen catches a nearby pawn only with the right settings', () => {
  const p = move(createPosition(), 'e2', 'e4').position
  const pos = move(p, 'a7', 'a6').position
  const result = move(pos, 'd1', 'e2')
  const run = (settings: BanterSettings) =>
    new Director(pos, zero).afterMove(pos, result, 3, settings)
  const family = run(normal)
  assert.equal(family?.stunt?.kind, 'mock')
  assert.equal(family?.stunt?.actor.role, 'p')
  assert.equal(family?.stunt?.actor.id, 'A:d2')
  assert.equal(family?.stunt?.target.role, 'q')
  assert.equal(run({ ...normal, language: true })?.stunt?.kind, 'mock')
  assert.equal(run(saucy)?.stunt?.kind, 'rude')
  assert.equal(run({ ...saucy, antics: false })?.stunt, undefined)
  assert.equal(run({ ...saucy, frequency: 'off' })?.stunt?.kind, 'rude')
  assert.equal(run({ ...saucy, frequency: 'off' })?.lines.length, 0)
})

test('a heckler in the second row needs a clear view of the queen', () => {
  for (const [rank, clear] of [['2P5', true], ['2PB4', false]] as const) {
    const pos = fromFen('7k/8/8/8/8/8/' + rank + '/3Q3K w - - 0 1')
    const result = move(pos, 'd1', 'e2')
    const scene = new Director(pos, zero).afterMove(pos, result, 3, normal)
    assert.equal(!!scene?.stunt, clear)
  }
})

test('knight and queen capture flirtation is opt-in in both directions, even when muted', () => {
  const turns = [
    [fromFen('7k/7p/8/3q4/8/2N5/8/K7 w - - 0 1'), 'c3', 'd5', 'n'],
    [fromFen('7k/7p/8/8/3q4/2N5/8/K7 b - - 0 1'), 'd4', 'c3', 'q'],
  ] as const
  for (const [pos, from, to, role] of turns) {
    const result = move(pos, from, to)
    const run = (settings: BanterSettings) =>
      new Director(pos, zero).afterMove(pos, result, 1, settings)
    assert.equal(run(saucy)?.flirt, true)
    assert.equal(run(saucy)?.lines[0].text, flirt[role][0].line)
    assert.ok(!run(normal)?.flirt)
    assert.ok(!run({ ...normal, language: true })?.flirt)
    assert.ok(!run({ ...saucy, antics: false })?.flirt)
    assert.deepEqual(run({ ...saucy, frequency: 'off' }), { flirt: true, lines: [] })
  }
})

test('Chess960 reacts to stationary kings, stationary rooks and swaps', () => {
  for (const [rank, rights, scripts] of [
    ['6KR', 'H', book.standingKing],
    ['4KR2', 'F', book.standingRook],
    ['5KR1', 'G', book.shuffledCastle],
  ] as const) {
    const pos = fromFen('k7/7p/8/8/8/8/8/' + rank + ' w ' + rights + ' - 0 1', 'chess960')
    const castle = legalMoves(pos).find(m => m.castle)!
    const scene = new Director(pos, zero).afterMove(pos, play(pos, castle), 1, normal)
    assert.equal(scene?.lines[0].text, scripts[0].line)
    for (const line of scene!.lines) assert.equal(line.square, line.speaker.role === 'r' ? sq('f1') : sq('g1'))
  }
})

test('en passant anchors the exiting speaker on the actual captured square', () => {
  const pos = fromFen('7k/8/8/3pP3/8/8/8/K7 w - d6 0 1')
  const result = move(pos, 'e5', 'd6')
  const scene = new Director(pos, zero).afterMove(pos, result, 1, normal)
  assert.equal(scene?.lines[0].text, book.enPassant[0].line)
  assert.deepEqual(scene?.lines.map(l => l.square), [sq('d5'), sq('d6')])
  const last = (settings: BanterSettings) => {
    const choices = [0, 0.999]
    return new Director(pos, () => choices.shift()!).afterMove(pos, result, 1, settings)?.lines[0].text
  }
  assert.equal(last({ ...normal, language: true }), book.enPassant.at(-1)!.line)
  assert.notEqual(last(saucy), book.enPassant.at(-1)!.line)
})

test('promotion preserves actor identity and picks a script for the new role', () => {
  const pos = fromFen('7k/P6p/8/8/8/8/8/K7 w - - 0 1')
  for (const promotion of ['n', 'b', 'r', 'q'] as const) {
    const director = new Director(pos, zero)
    const result = play(pos, { from: sq('a7'), to: sq('a8'), promotion })
    const scene = director.afterMove(pos, result, 1, normal)
    assert.equal(scene?.lines[0].speaker.role, promotion)
    assert.equal(scene?.lines[0].text, book.promotion[promotion][0].line)
    assert.equal(director.actor(scene!.lines[0].speaker), director.actor(result.piece))
  }
})

test('bughouse transfers the original actor, then cues a drop for the receiving board', () => {
  const a = createPosition('bughouse')
  const b = createPosition('bughouse', 518, 'B')
  const director = new Director([a, b], zero)
  const original = director.actor(a.board[sq('d7')]!)
  const p = move(a, 'e2', 'e4').position
  const taking = move(move(p, 'd7', 'd5').position, 'e4', 'd5')
  const other = transfer(move(b, 'e2', 'e4').position, taking.captured!)
  const drop = play(other, { from: null, to: sq('d4'), drop: 'p' })
  const scene = director.afterMove(other, drop, 4, normal)
  assert.equal(scene?.lines[0].text, book.drop.p[0].line)
  assert.equal(director.actor(scene!.lines[0].speaker), original)
})

test('checkmate gets the last word through a cooldown, but honors mute', () => {
  const initial = createPosition()
  let pos = initial
  const director = new Director(pos, zero)
  assert.ok(director.opening(pos, normal))
  for (const [i, [a, b]] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4']].entries()) {
    const result = move(pos, a, b)
    const scene = director.afterMove(pos, result, i + 1, normal)
    if (i === 2) assert.ok(scene?.lines.length)
    pos = result.position
  }
  const result = move(pos, 'd8', 'h4')
  assert.equal(result.status.reason, 'checkmate')
  const scene = director.afterMove(pos, result, 4, normal)
  assert.equal(scene?.lines[0].text, book.mate[0].line)
  assert.equal(scene?.lines[0].speaker.role, 'k')
  assert.equal(new Director(initial).afterMove(pos, result, 4, mute), null)
})

test('a discovered check credits the revealed rook, a double check gets its own scene', () => {
  const pos = fromFen('4k3/7p/8/8/8/8/4B3/K3R3 w - - 0 1')
  const run = (to: string) => new Director(pos, zero).afterMove(pos, move(pos, 'e2', to), 1, normal)
  const single = run('f3')
  assert.equal(single?.lines[0].text, book.uncovered[0].line)
  assert.equal(single?.lines[1].speaker.role, 'r')
  assert.equal(run('b5')?.lines[0].text, book.doubleCheck[0].line)
})

test('a callback must have had a setup from the same performer', () => {
  const pos = createPosition()
  const options = book.moves.n.filter(script => !script.language)
  const i = options.findIndex(s => s.callback)
  const choices = [0, (i + 0.5) / (options.length + 2)]
  const director = new Director(pos, () => choices.shift() ?? 0)
  const often = { ...normal, frequency: 'often' as const }
  const first = move(pos, 'g1', 'f3')
  const a = director.afterMove(pos, first, 1, often)
  assert.equal(a?.lines[0].text, options[i].line)
  const second = move(first.position, 'e7', 'e5')
  director.afterMove(first.position, second, 2, off)
  const back = move(second.position, 'f3', 'g1')
  const b = director.afterMove(second.position, back, 3, often)
  assert.equal(b?.lines[0].text, options[i].callback)
  assert.equal(b?.lines[0].speaker.id, a?.lines[0].speaker.id)
  // Undoing the setup discards its unplayed cues.
  const rewound = director.afterMove(second.position, back, 1, often)
  assert.notEqual(rewound?.lines[0].text, options[i].callback)
})

test('random games keep line ownership, spacing, no repeats, and monotone frequency', () => {
  const frequencies = ['off', 'rare', 'normal', 'often'] as const
  const totals = { off: 0, rare: 0, normal: 0, often: 0 }
  let plies = 0
  for (let game = 0; game < 30; game++) {
    let pos = createPosition(game < 15 ? 'standard' : 'chess960', game * 31)
    const rng = random(game + 1)
    const casts = frequencies.map(frequency => {
      const settings = { ...normal, frequency }
      const director = new Director(pos, random(game + 301))
      const intro = director.opening(pos, settings)
      const heard = new Set(intro?.lines.map(l => l.text))
      if (frequency === 'off') assert.equal(intro, null)
      return { settings, director, heard, last: intro ? 0 : -Infinity }
    })
    for (let i = 1; i <= 70; i++) {
      plies++
      const moves = legalMoves(pos)
      const result = play(pos, moves[Math.floor(rng() * moves.length)])
      for (const cast of casts) {
        const { frequency } = cast.settings
        const scene = cast.director.afterMove(pos, result, i, cast.settings)
        if (!scene) continue
        assert.ok(!scene.flirt)
        assert.notEqual(scene.stunt?.kind, 'rude')
        assert.ok(scene.lines.length <= 2)
        if (!scene.lines.length) continue
        totals[frequency]++
        assert.ok(result.status.over || i - cast.last >= { off: Infinity, rare: 5, normal: 3, often: 1 }[frequency])
        cast.last = i
        for (const line of scene.lines) {
          assert.ok(!cast.heard.has(line.text), line.text)
          cast.heard.add(line.text)
          assert.ok(result.position.board[line.square]?.id === line.speaker.id ||
            (result.captured?.id === line.speaker.id && result.move.capture === line.square))
        }
      }
      pos = result.position
      if (result.status.over) break
    }
  }
  assert.equal(totals.off, 0)
  assert.ok(totals.rare > 0 && totals.rare < totals.normal && totals.normal < totals.often)
  assert.ok(totals.normal > plies * 0.09 && totals.normal < plies * 0.26)
})
