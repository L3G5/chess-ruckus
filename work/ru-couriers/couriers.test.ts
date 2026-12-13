import assert from 'node:assert/strict'
import test from 'node:test'
import { uiRu } from '../../src/i18n/interface'
import { roomRu } from '../../src/i18n/rooms'
import { anecdotes } from '../anekdot'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { clubBits } from '../ru-club'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { courtParts } from '../ru-personal-court'
import { medievalParts } from '../ru-personal-medieval'
import { modernParts } from '../ru-personal-modern'
import { personalTitles } from '../ru-personal-titles'
import { serials } from '../ru-serials'
import { street } from '../ru-street'
import { trios } from '../ru-trios'
import { specials } from '../ru-variants'
import { titles } from '../russian-comedy/stories'
import { courierBits } from './index'
import { courierTitles } from './titles'

const roles = ['P', 'N', 'B', 'R', 'Q'] as const
const groups = Object.keys(courierTitles) as (keyof typeof courierTitles)[]

test('every courier has a first visit, a matching return and a checking entrance', () => {
  const bill = ['deliverAgain', 'crownBack', ...roles.flatMap(role =>
    ['arrival', 'repeat', 'entryCheck'].map(prefix => prefix + role))]
  assert.deepEqual([...groups].sort(), bill.sort())
  assert.deepEqual(Object.keys(courierBits).sort(), bill)
  assert.equal(courierBits.deliverAgain.length, liveBits.deliver.length)
  for (const key of groups) {
    const [, , role, king, friends] = courierTitles[key]
    const drop = key === 'deliverAgain' || key === 'crownBack' ? 'p' : key.slice(-1).toLowerCase()
    assert.deepEqual([role, king, friends], [drop, 'k', !key.startsWith('entryCheck')], key)
    assert.equal(courierBits[key].length, key === 'deliverAgain' ? 8 : 6, key)
    assert.deepEqual(new Set(courierBits[key].map(([lead]) => lead)), new Set([0, 1]), key)
    for (const row of courierBits[key]) assert.equal(row.length, 5, key)
  }
  assert.equal(Object.values(courierBits).flat().length, 104)
})

const captionPairs = groups.flatMap(key => {
  const [ru, en] = courierTitles[key]
  return [[ru, en], ...courierBits[key].flatMap(([, a, b, c, d]) => [[a, b], [c, d]])]
})

test('clean captions in both languages fit short speech bubbles', () => {
  assert.equal(captionPairs.length, 17 + 104 * 2)
  for (const key of groups) {
    for (const title of courierTitles[key].slice(0, 2)) assert.ok(String(title).length <= 23, String(title))
  }
  for (const [ru, en] of captionPairs) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]|ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука/iu)
    assert.doesNotMatch(en, /[а-яё]|\b(?:black|white|damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu)
    for (const line of [ru, en]) {
      assert.equal(line, line.trim(), line)
      assert.doesNotMatch(line, /[\t\r\n]|\s\s/u)
      assert.ok(line.length <= 34, line)
    }
  }
})

test('no courier lines or titles collide with one another or existing scripts and bilingual keys', () => {
  const normalize = (line: string) => line.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  const seen = new Set<string>()
  function register(data: unknown) {
    if (typeof data === 'string') seen.add(normalize(data))
    else if (data && typeof data === 'object') Object.values(data).forEach(register)
  }
  register([anecdotes, afterDark, interludes, clubBits, finales, liveBits, serials, street, trios, specials,
    courtParts, medievalParts, modernParts, personalTitles])
  for (const [key, pair] of Object.entries(titles)) if (!(key in courierTitles)) register(pair)
  for (const dict of [uiRu, roomRu, classicRu, libraryRu, medievalRu, modernRu]) register(Object.entries(dict))
  const duplicates: string[] = []
  for (const line of captionPairs.flat()) {
    const id = normalize(line)
    if (seen.has(id)) duplicates.push(line)
    seen.add(id)
  }
  assert.deepEqual(duplicates, [])
})
