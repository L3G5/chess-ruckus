import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition, fromFen, parseSquare, play } from '../chess'
import { productionFor } from '../eras'
import { Director } from '../writers-room'
import { companyFor } from '../writers-room/cast'
import { rivals } from '../writers-room/rivals'
import { encoreFor, encoreScripts } from './index'

const victims = ['p', 'n', 'b', 'r', 'q'] as const
const roles = [...victims, 'k'] as const
const pairs = roles.flatMap(a => victims.map(b => ({ name: a + b, scripts: encoreScripts[a][b] })))
const scripts = pairs.flatMap(pair => pair.scripts)
const lines = scripts.flatMap(s => [s.line, s.reply!])

test('each legal capture has three clean exchanges and both pieces speak', () => {
  assert.deepEqual(Object.keys(encoreScripts).sort(), [...roles].sort())
  for (const role of roles) assert.deepEqual(Object.keys(encoreScripts[role]).sort(), [...victims].sort())
  for (const { name, scripts } of pairs) {
    assert.ok(scripts.filter(s => !s.language).length >= 3, name)
    for (const s of scripts) {
      assert.ok(s.lead === 'actor' || s.lead === 'other', name)
      assert.ok(s.line && s.reply && !s.callback, name)
      assert.ok(s.line.length + s.reply.length <= 72, name)
    }
  }
  for (const text of lines) {
    assert.equal(text.trim(), text)
    assert.ok(text.length <= 42, text)
    assert.doesNotMatch(text, /[\r\n]| {2}/)
  }
})

test('strong language is gated across both halves of a duet', () => {
  const strong = /\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i
  assert.ok(scripts.some(s => s.language))
  for (const s of scripts) {
    assert.equal(!!s.language, strong.test(s.line) || strong.test(s.reply!), s.line)
  }
})

test('the director casts every encore in order, with opt-in ratings and mute', () => {
  const settings = { frequency: 'normal' as const, language: false, antics: true, cheeky: false }
  for (const role of roles) {
    const start = role === 'r' ? 'd3' : role === 'n' ? 'b3' : 'c3'
    const rank = role === 'r' ? '3R4' : role === 'n' ? '1N6' : '2' + role.toUpperCase() + '5'
    const back = role === 'k' ? '8' : 'K7'
    for (const victim of victims) {
      // Keep a distant pawn so captures by a minor piece don't end in a draw.
      const before = fromFen(`7k/7p/8/8/3${victim}4/${rank}/8/${back} w - - 0 1`)
      const result = play(before, { from: parseSquare(start), to: parseSquare('d4') })
      const muted = new Director(before, () => 0)
      assert.equal(muted.afterMove(before, result, 1, { ...settings, frequency: 'off' },{encore:true}), null)
      for (const language of [false, true]) {
        const available = encoreFor(role,victim,'court').filter(s => language || !s.language)
        for (const [slot, s] of available.entries()) {
          // Pass the frequency check, then choose this exact script.
          const dice = [0, (slot + 0.5) / available.length]
          const director = new Director(before, () => dice.shift() ?? 0)
          const scene = director.afterMove(before, result, 1, { ...settings, language },{encore:true})
          assert.deepEqual(scene?.lines.map(l => l.text), [s.line, s.reply])
          const speakers = [result.piece.id, result.captured!.id]
          assert.deepEqual(scene?.lines.map(l => l.speaker.id), s.lead === 'actor' ? speakers : speakers.reverse())
          assert.equal(!!scene?.language, !!s.language)
        }
      }
    }
  }
})

function key(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]/g, '')
}

test('encores do not repeat a line from another routine, profile or named pairing', () => {
  const seen = new Set<string>()
  function collect(value: unknown) {
    if (typeof value === 'string') seen.add(key(value))
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  const cast = companyFor([createPosition('bughouse'), createPosition('bughouse', 518, 'B')])
  for (const era of ['court', 'festival', 'medieval', 'modern'] as const) {
    const show = productionFor(era)
    collect([show.book, show.captures, show.flirt])
    for (const person of cast.values()) collect(show.performer(person))
    for (const [first, partners] of Object.entries(rivals)) {
      for (const second of Object.keys(partners)) collect(show.conversation(first, second))
    }
  }
  for (const text of lines) {
    assert.ok(!seen.has(key(text)), text)
    seen.add(key(text))
  }
})
