import assert from 'node:assert/strict'
import test from 'node:test'
import { uiRu } from '../../src/i18n/interface'
import { roomRu } from '../../src/i18n/rooms'
import { anecdotes } from '../anekdot'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { clubBits } from '../ru-club'
import { courierBits } from '../ru-couriers'
import { ensembleTakes } from '../ru-ensemble'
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
import { chorusBits } from './index'

type Row = readonly [0 | 1, string, string, string, string]
const acts: Record<'check' | 'mate', readonly Row[]>[] = Object.values(chorusBits)
const rows = acts.flatMap(({ check, mate }) => [...check, ...mate])
const lines = rows.flatMap(([,ru,en,replyRu,replyEn]) => [[ru,en],[replyRu,replyEn]])

test('all five takes have four checks and four mates, each actor opening twice', () => {
  assert.deepEqual(Object.keys(chorusBits), ensembleTakes.map(take => take.id))
  assert.equal(rows.length, 40)
  for (const act of acts) {
    assert.deepEqual(Object.keys(act), ['check', 'mate'])
    for (const group of Object.values(act)) {
      assert.deepEqual(group.map(([lead]) => lead).sort(), [0, 0, 1, 1])
      for (const row of group) assert.equal(row.length, 5)
    }
  }
})

test('both readings fit the speech bubbles and work with default language settings', () => {
  assert.equal(lines.length, 80)
  for (const [ru, en] of lines) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]|ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука/iu)
    assert.doesNotMatch(en, /[а-яё]|\b(black|white|damn|ass|arse|hell|bastard|bloody|bitch|\w*shit\w*|fuck\w*)\b/iu)
    for (const line of [ru, en]) {
      assert.equal(line, line.trim())
      assert.doesNotMatch(line, /\s\s|[\n\t\r]/u)
      assert.ok(line.length <= 32, line)
    }
  }
})

test('neither side of a caption repeats a prior line, title or translation key', () => {
  const normalize = (line: string) => line.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  const seen = new Set<string>()
  function register(data: unknown) {
    if (typeof data === 'string') seen.add(normalize(data))
    else if (data && typeof data === 'object') Object.values(data).forEach(register)
  }
  // Read the original tables directly. The in-game translation map may already include this cast.
  register([titles, ensembleTakes, anecdotes, afterDark, interludes, liveBits, clubBits, courierBits, finales,
    serials, street, trios, specials, courtParts, medievalParts, modernParts, personalTitles])
  for (const dict of [uiRu, roomRu, classicRu, libraryRu, medievalRu, modernRu]) register(Object.entries(dict))
  const repeats: string[] = []
  for (const line of lines.flat()) {
    const key = normalize(line)
    if (seen.has(key)) repeats.push(line)
    seen.add(key)
  }
  assert.deepEqual(repeats, [])
})
