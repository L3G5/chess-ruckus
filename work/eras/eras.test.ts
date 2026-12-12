import test from 'node:test'
import assert from 'node:assert/strict'
import { createPosition, fromFen, legalMoves, parseSquare as sq, play, transfer } from '../chess/index'
import { Director, type BanterSettings } from '../writers-room/index'
import { companyFor } from '../writers-room/cast'
import { rivals } from '../writers-room/rivals'
import type { Script } from '../writers-room/scripts'
import { productionFor, type Production } from './index'
import * as medieval from './medieval'
import * as modern from './modern'

const boards = [createPosition('bughouse'), createPosition('bughouse', 518, 'B')]
const company = [...companyFor(boards).values()]
const original = productionFor('court')
const uniform = { medieval, modern }
const normal: BanterSettings = { language: false, cheeky: false, antics: true, frequency: 'normal' }
const strong = /\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i

function scriptsIn(object: unknown): Script[] {
  if (!object || typeof object !== 'object') return []
  return 'line' in object ? [object as Script] : Object.values(object).flatMap(scriptsIn)
}

function sameCues(source: unknown, current: unknown, path: string) {
  if (!source || typeof source !== 'object') return
  if ('line' in source) {
    const flags = ({ lead, callback, language, reply }: Script) =>
      ({ lead, language, reply: !!reply, tag: !!callback })
    assert.deepEqual(flags(current as Script), flags(source as Script), path)
    return
  }
  assert.deepEqual(Object.keys(current as object).sort(), Object.keys(source).sort(), path)
  for (const [key, group] of Object.entries(source)) {
    sameCues(group, (current as Record<string, unknown>)[key], path + '.' + key)
  }
}

function tableRead(show: Production) {
  const scripts = scriptsIn([show.book, show.captures, show.flirt])
  for (const [a, partners] of Object.entries(rivals)) {
    for (const b of Object.keys(partners)) scripts.push(show.conversation(a, b)!)
  }
  const lines = company.flatMap(person => {
    const { sample, move, takes, exits } = show.performer(person)
    return [sample, move, takes, exits]
  })
  const defects = lines.filter(s => strong.test(s))
  for (const s of scripts) {
    const beats = [s.line, s.reply, s.callback].filter(Boolean) as string[]
    if (!s.language) defects.push(...beats.filter(beat => strong.test(beat)))
    if (beats.join('').length > 72) defects.push(beats.join(' / '))
    lines.push(...beats)
  }
  defects.push(...lines.filter((t, i) => lines.indexOf(t) !== i ||
    t.trim() !== t || !t.length || t.length > 42))
  return { lines, defects, scripts }
}

const baseline = tableRead(original)
const heard = new Set(baseline.lines)

for (const era of ['medieval', 'modern'] as const) {
  const show = productionFor(era)
  test(era + ' keeps all performers, speakers, callbacks, language gates and rivalries', () => {
    sameCues(original.book, show.book, 'book')
    sameCues(original.captures, show.captures, 'captures')
    sameCues(original.flirt, show.flirt, 'flirt')
    for (const taker of ['p', 'n', 'b', 'r', 'q', 'k'] as const) {
      for (const victim of ['p', 'n', 'b', 'r', 'q'] as const) {
        const revised = show.captures[taker][victim]
        assert.notDeepEqual(original.captures[taker][victim], revised, taker + ' takes ' + victim)
      }
    }
    const { profiles, duets } = uniform[era]
    assert.deepEqual(Object.keys(profiles).sort(), company.map(p => p.name).sort())
    const bios = new Set<string>()
    for (const person of company) {
      const p = show.performer(person)
      assert.equal(p.name, person.name)
      assert.notEqual(p.bio, person.bio)
      assert.notEqual(p.sample, person.sample)
      assert.doesNotMatch(p.bio, strong)
      bios.add(p.bio)
    }
    assert.equal(bios.size, 64)
    for (const [a, targets] of Object.entries(duets)) {
      for (const b of Object.keys(targets)) {
        assert.ok(rivals[a]?.[b], a + '/' + b)
        const forward = show.conversation(a, b)!
        assert.equal(forward.lead, 'actor')
        assert.deepEqual(show.conversation(b, a), { ...forward, lead: 'other' })
      }
    }
  })

  test(era + ' fits bubbles, has no duplicate lines and keeps human proportions', t => {
    const { lines, defects, scripts } = tableRead(show)
    assert.deepEqual(defects, [])
    const revised = scripts.filter((s, i) => s.line !== baseline.scripts[i].line ||
      s.reply !== baseline.scripts[i].reply || s.callback !== baseline.scripts[i].callback)
    const newLines = lines.filter(line => !heard.has(line))
    t.diagnostic(`${revised.length} revised scripts, ${newLines.length} new lines, ${lines.length} lines total`)
    const text = [...lines, ...company.map(c => show.performer(c).bio)].join('\n')
    const wrongBody = /\b(hooves|hoofprints|four feet|three spares|I’m the horse|my tail|four toes|I’m a building|pony with|grab a tail|glove|I ate him)\b/i
    assert.deepEqual(text.split('\n').filter(line => wrongBody.test(line)), [])
    const wrongPeriod = era === 'modern'
      ? /\b(horse|saddle|horses|sermon|sermons|parish|congregation|hussar|cavalry|confessional)\b/i
      : /\b(email|office|bus|parking|cursor|cameras?|chat|stream|vending|replay|desks?|photo|ID|payroll|elevator|taxi|video|traffic|tow lot|timesheet|commute|badge|filter|stars? review)\b/i
    assert.deepEqual(text.split('\n').filter(line => wrongPeriod.test(line)), [])
  })
}

test('the traditional and fantasy sets retain the original playbook and actors', t => {
  assert.equal(original, productionFor('festival'))
  for (const actor of company) assert.equal(original.performer(actor), actor)
  const all = [original, productionFor('medieval'), productionFor('modern')]
  const distinct = new Set(all.flatMap(show => tableRead(show).lines))
  t.diagnostic(`${distinct.size} distinct lines across all four sets`)
})

function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 0x100000000
  }
}

test('the same dice give the same cues for all styles, even at high frequency', () => {
  const languages = [false, true]
  for (let game = 0; game < 20; game++) {
    const choose = seeded(game + 100)
    let pos = createPosition(game < 10 ? 'standard' : 'chess960', game * 17)
    const settings = {
      frequency: (['normal', 'often', 'off', 'rare', 'often'] as const)[game % 5],
      cheeky: languages[(game >> 1) & 1], antics: game % 3 !== 1, language: languages[game & 1],
    }
    const casts = ([undefined, 'court', 'festival', 'modern', 'medieval'] as const).map(era => {
      const director = new Director(pos, seeded(game + 1111), era)
      const intro = director.opening(pos, settings)
      return { director, intro, heard: new Set(intro?.lines.map(l => l.text)) }
    })
    assert.deepEqual(casts[0].intro, casts[2].intro)
    for (let ply = 1; ply <= 80; ply++) {
      const moves = legalMoves(pos)
      const takes = moves.filter(m => m.capture !== undefined)
      const pool = takes.length && choose() < 0.3 ? takes : moves
      const result = play(pos, pool[Math.floor(choose() * pool.length)])
      const scenes = casts.map(({ director, heard }) => {
        const scene = director.afterMove(pos, result, ply, settings)
        if (scene) {
          if (!settings.cheeky) assert.ok(!scene.flirt && scene.stunt?.kind !== 'rude')
          if (!settings.antics) assert.ok(!scene.flirt && !scene.stunt)
          if (settings.frequency === 'off') assert.equal(scene.lines.length, 0)
          for (const line of scene.lines) {
            if (!settings.language) assert.doesNotMatch(line.text, strong)
            assert.ok(!heard.has(line.text), line.text)
            heard.add(line.text)
          }
        }
        return scene
      })
      assert.deepEqual(scenes[1], scenes[0])
      assert.deepEqual(scenes[2], scenes[0])
      for (const scene of scenes.slice(3)) {
        assert.equal(scene?.flirt, scenes[0]?.flirt)
        assert.deepEqual(scene?.stunt, scenes[0]?.stunt)
        assert.deepEqual(scene?.lines.map(line => line.speaker.id), scenes[0]?.lines.map(line => line.speaker.id))
      }
      pos = result.position
      if (result.status.over) break
    }
  }
})

for (const era of ['medieval', 'modern'] as const) {
  test(era + ' keeps the two halves of a callback with the same knight and forgets on undo', () => {
    const pos = createPosition()
    const clean = productionFor(era).book.moves.n.filter(s => !s.language)
    const slot = clean.findIndex(s => s.callback)
    const rolls = [0, (slot + 0.5) / (clean.length + 2)]
    const director = new Director(pos, () => rolls.shift() ?? 0, era)
    const settings = { ...normal, frequency: 'often' as const }
    const out = play(pos, { from: sq('g1'), to: sq('f3') })
    const first = director.afterMove(pos, out, 1, settings)?.lines[0]
    assert.equal(first?.text, clean[slot].line)
    const reply = play(out.position, { from: sq('e7'), to: sq('e5') })
    director.afterMove(out.position, reply, 2, { ...normal, frequency: 'off' })
    const back = play(reply.position, { from: sq('f3'), to: sq('g1') })
    const last = director.afterMove(reply.position, back, 3, settings)?.lines[0]
    assert.equal(last?.text, clean[slot].callback)
    assert.equal(last?.speaker.id, first?.speaker.id)
    assert.notEqual(director.afterMove(reply.position, back, 1, settings)?.lines[0]?.text, last?.text)
  })

  test(era + ' keeps a visitor in character on the partner board and a promoted actor on stage', () => {
    const [a, b] = boards
    const director = new Director(boards, () => 0, era)
    const visitor = director.actor(a.board[sq('d7')]!)
    const e4 = play(a, { from: sq('e2'), to: sq('e4') })
    const d5 = play(e4.position, { from: sq('d7'), to: sq('d5') })
    const capture = play(d5.position, { from: sq('e4'), to: sq('d5') })
    const receiving = transfer(play(b, { from: sq('d2'), to: sq('d4') }).position, capture.captured!)
    const drop = play(receiving, { from: null, to: sq('e5'), drop: 'p' })
    const scene = director.afterMove(receiving, drop, 4, normal)!
    assert.equal(scene.lines[0].text, productionFor(era).book.drop.p[0].line)
    assert.equal(director.actor(scene.lines[0].speaker), visitor)
    const pos = fromFen('7k/P6p/8/8/8/8/8/K7 w - - 0 1')
    for (const promotion of ['n', 'b', 'r', 'q'] as const) {
      const promotionDirector = new Director(pos, () => 0, era)
      const actor = promotionDirector.actor(pos.board[sq('a7')]!)
      const move = play(pos, { from: sq('a7'), to: sq('a8'), promotion })
      const line = promotionDirector.afterMove(pos, move, 1, normal)!.lines[0]
      assert.equal(promotionDirector.actor(line.speaker), actor)
      assert.equal(line.text, productionFor(era).book.promotion[promotion][0].line)
    }
  })
}
