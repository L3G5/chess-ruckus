import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { gagLines } from '../gag-lines'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { trios } from '../ru-trios'
import { street } from './index'

type Exchange = readonly [0 | 1, string, string, string, string]
type Sketch = {
  id: string
  title: readonly [string, string]
  lines: readonly [Exchange, Exchange, Exchange]
}
const scenes: readonly Sketch[] = [...street.slap, ...street.mock]
const rows = scenes.flatMap(s => s.lines)
const normalize = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/gu, '')

test('seven new routines per pairing with three takes and both opening speakers', () => {
  assert.equal(street.slap.length, 7)
  assert.equal(street.mock.length, 7)
  const ids = new Set(['slap', 'mock', 'clap', 'return', 'crown', 'bow'])
  for (const { id, lines } of scenes) {
    assert.match(id, /^[a-z][a-z0-9-]*$/)
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.equal(lines.length, 3, id)
    assert.deepEqual(new Set(lines.map(row => row[0])), new Set([0, 1]), id)
    for (const row of lines) assert.equal(row.length, 5, id)
  }
})

test('all captions fit the board and use clean Russian and English', () => {
  const pairs = [...scenes.map(s => s.title), ...rows.flatMap(([,a,b,c,d]) => [[a,b], [c,d]])]
  for (const [ru, en] of pairs) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]|ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука/iu)
    assert.doesNotMatch(en, /[а-яё]|\b(damn|hell|bastard|ass|arse|bloody|bitch|\w*shit\w*|fuck\w*)\b/iu)
    for (const line of [ru, en]) {
      assert.equal(line, line.trim())
      assert.doesNotMatch(line, /\s{2}|[\r\n\t]/u)
      assert.ok(line.length <= 32, line)
    }
  }
})

test('titles and 168 captions are unique across both languages and the existing collections', () => {
  const used = new Set<string>()
  function collect(source: unknown) {
    if (typeof source === 'string') used.add(normalize(source))
    else if (source && typeof source === 'object') Object.values(source).forEach(collect)
  }
  for (const table of [classicRu, medievalRu, modernRu, libraryRu]) collect(Object.entries(table))
  collect([interludes, afterDark, anecdotes, finales, liveBits, serials, trios])
  for (const kind of ['slap','mock'] as const) {
    for (const take of [1, 2] as const) {
      for (const era of ['court','medieval','modern'] as const) collect(gagLines(kind,take,era))
    }
  }
  const previous = used.size
  const repeats: string[] = []
  for (const {title, lines} of scenes) {
    for (const line of [...title, ...lines.flatMap(([, ...text]) => text)]) {
      const key = normalize(line)
      if (used.has(key)) repeats.push(line)
      used.add(key)
    }
  }
  assert.deepEqual(repeats, [])
  assert.equal(used.size - previous, 28 + 168)
})
