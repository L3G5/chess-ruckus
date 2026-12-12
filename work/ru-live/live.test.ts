import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { libraryRu } from '../ru-library'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { liveBits } from './index'

type Exchange = readonly [0 | 1, string, string, string, string, 'language'?]
const expected = [
  'castle', 'shuffle', 'pass', 'near', 'mock', 'rude', 'deliver', 'check', 'mate',
  'repetition', 'draw', 'promotion', 'fork', 'race', 'reversal', 'home',
] as const
const scenes: Record<typeof expected[number], readonly Exchange[]> = liveBits
const all = Object.values(scenes).flat()
const normalize = (text: string) => text.toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]/gu, '')

test('each live situation has both possible leads and eight exchanges without strong language', () => {
  assert.deepEqual(Object.keys(scenes).sort(), [...expected].sort())
  for (const [cue, rows] of Object.entries(scenes)) {
    const mild = rows.filter(row => row.length === 5)
    assert.equal(mild.length, 8, cue)
    assert.deepEqual(new Set(mild.map(row => row[0])), new Set([0,1]), cue)
    for (const [lead,,,,,rating] of rows) {
      assert.ok(lead === 0 || lead === 1)
      assert.ok(rating === undefined || rating === 'language')
    }
  }
})

test('live captions fit both language budgets and contain the intended script', () => {
  for (const [,ru1,en1,ru2,en2] of all) {
    for (const [first,last] of [[ru1,ru2], [en1,en2]]) {
      assert.ok(first.length + last.length <= 74, first + ' / ' + last)
      for (const line of [first,last]) {
        assert.ok(line.trim() === line && line.length <= 42, line)
        assert.doesNotMatch(line, /\s{2}|[\r\n]/u)
      }
    }
    for(const ru of [ru1,ru2]) {
      assert.match(ru, /[а-яё]/iu)
      assert.doesNotMatch(ru, /[a-z]/iu)
    }
    for(const en of [en1,en2]) {
      assert.match(en, /[a-z]/iu)
      assert.doesNotMatch(en, /[а-яё]/iu)
    }
  }
})

test('earthier phrases are reserved for the language setting', () => {
  for (const [,ru1,en1,ru2,en2,flag] of all) {
    const strong = /ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука|\b(damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu
    if (!flag) for (const line of [ru1,en1,ru2,en2]) assert.doesNotMatch(line,strong)
  }
})

test('live lines have distinct wording across both languages and previous collections', () => {
  const earlier = [
    ...[classicRu,medievalRu,modernRu,libraryRu].flatMap(catalog => Object.entries(catalog).flat()),
    ...anecdotes.flatMap(scene => scene.lines.flatMap(([, ,ru,en]) => [ru,en])),
    ...Object.values(interludes).flatMap(scene => scene.lines.flatMap(([, ...text]) => text)),
  ]
  const seen = new Set(earlier.map(normalize))
  const repeats: string[] = []
  for (const [,ru1,en1,ru2,en2] of all) {
    for (const line of [ru1,ru2,en1,en2]) {
      const id = normalize(line)
      if (seen.has(id)) repeats.push(line)
      seen.add(id)
    }
  }
  assert.deepEqual(repeats, [])
})
