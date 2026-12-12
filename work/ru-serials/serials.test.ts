import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from './index'

const roles = ['p', 'n', 'b', 'r', 'q', 'k'] as const
const cues = new Set(anecdotes.flatMap(scene => scene.lines.map(([, cue]) => cue)))
const beats = serials.flatMap(s => [s.setup, s.middle, s.move, s.take, s.role === 'k' ? s.check : s.taken])
const normalize = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/gu, '')

test('each role has three serials with three distinct legal endings', () => {
  assert.equal(serials.length, 18)
  assert.equal(new Set(serials.map(s => s.id)).size, serials.length)
  for (const role of roles) assert.equal(serials.filter(s => s.role === role).length, 3, role)
  for (const story of serials) {
    const last = story.role === 'k' ? 'check' : 'taken'
    assert.deepEqual(Object.keys(story).sort(),
      ['id', 'title', 'role', 'setup', 'middle', 'move', 'take', last].sort(), story.id)
    assert.match(story.id, /^[a-z]+$/)
    assert.equal(story.title.length, 2)
  }
  assert.equal(beats.length, 90)
  for (const [ru, , cue] of beats) assert.ok(cues.has(cue), ru + ' ' + cue)
})

test('serial titles and spoken lines fit both languages with mild wording', () => {
  const strong = /ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука|\b(damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu
  for (const row of [...serials.map(s => s.title), ...beats]) {
    const [ru, en] = row
    const limit = row.length === 2 ? 26 : 42
    for (const text of [ru, en]) {
      assert.ok(text.trim() === text && text.length <= limit, text)
      assert.doesNotMatch(text, /\s{2}|[\t\r\n]/u)
      assert.doesNotMatch(text, strong)
    }
    assert.match(ru, /[а-яё]/iu)
    assert.doesNotMatch(ru, /[a-z]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(en, /[а-яё]/iu)
  }
})

test('serial dialogue is unique across both languages and earlier collections', () => {
  const earlier = [
    ...[classicRu, medievalRu, modernRu, libraryRu].flatMap(c => Object.entries(c).flat()),
    ...anecdotes.flatMap(s => [...s.title, ...s.lines.flatMap(([, , ru, en]) => [ru, en])]),
    ...Object.values(interludes).flatMap(s => [...s.title, ...s.lines.flatMap(([, ...pair]) => pair)]),
    ...Object.values(liveBits).flatMap(s => s.flatMap(([, ru1, en1, ru2, en2]) => [ru1, en1, ru2, en2])),
  ]
  const seen = new Set(earlier.map(normalize))
  const repeats: string[] = []
  for (const [ru, en] of [...serials.map(s => s.title), ...beats]) {
    for (const text of [ru, en]) {
      const key = normalize(text)
      if (seen.has(key)) repeats.push(text)
      seen.add(key)
    }
  }
  assert.deepEqual(repeats, [])
})
