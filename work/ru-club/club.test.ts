import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { street } from '../ru-street'
import { trios } from '../ru-trios'
import { specials } from '../ru-variants'
import { clubBits } from './index'
import { clubTitles } from './titles'

const cast = {
  twins: 'pp', chain: 'pp', mirror: 'pp', rim: 'nk', stable: 'nn', fianchetto: 'bp',
  pin: 'bn', battery: 'bq', connected: 'rr', openFile: 'rk', opposition: 'kk', early: 'qn',
}
const keys = Object.keys(cast) as (keyof typeof cast)[]

test('all twelve club pairs have six two-turn dialogues, both leads and the right colors', () => {
  for (const collection of [clubTitles, clubBits]) {
    assert.deepEqual(Object.keys(collection).sort(), [...keys].sort())
  }
  for (const key of keys) {
    const [, , a, b, friendly] = clubTitles[key]
    assert.equal(a + b, cast[key], key)
    assert.equal(friendly, !['pin', 'mirror', 'opposition'].includes(key), key)
    const rows = clubBits[key]
    assert.equal(rows.length, 6, key)
    assert.deepEqual(new Set(rows.map(([lead]) => lead)), new Set([0, 1]), key)
    for (const row of rows) assert.equal(row.length, 5, key)
  }
})

const textPairs = keys.flatMap(key => {
  const [titleRu, titleEn] = clubTitles[key]
  return [[titleRu, titleEn], ...clubBits[key].flatMap(([, a, b, c, d]) => [[a, b], [c, d]])]
})

test('club lines and titles are short, clean and work for either color', () => {
  assert.equal(textPairs.length, 12 + 72 * 2)
  for (const [ru, en] of textPairs) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]|ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука/iu)
    assert.doesNotMatch(en, /[а-яё]|\b(?:black|white|damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu)
    for (const line of [ru, en]) {
      assert.ok(line.length <= 36, line)
      assert.equal(line, line.trim(), line)
      assert.doesNotMatch(line, /[\t\r\n]|\s\s/u)
    }
  }
})

test('both club readings and titles are unique across the previous dialogue collections', () => {
  const seen = new Set<string>()
  const normalize = (line: string) => line.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  function collect(value: unknown) {
    if (typeof value === 'string') seen.add(normalize(value))
    else if (value && typeof value === 'object') Object.values(value).forEach(collect)
  }
  collect([anecdotes, afterDark, interludes, finales, liveBits, serials, street, trios, specials])
  for (const catalog of [classicRu, libraryRu, medievalRu, modernRu]) collect(Object.entries(catalog))
  const duplicates: string[] = []
  for (const line of textPairs.flat()) {
    const id = normalize(line)
    if (seen.has(id)) duplicates.push(line)
    seen.add(id)
  }
  assert.deepEqual(duplicates, [])
})
