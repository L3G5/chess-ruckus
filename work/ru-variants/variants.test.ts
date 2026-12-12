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
import { specials } from './index'

const bill = [
  ['postcard-pawn', 'pk', 'ABABA'],
  ['postcard-knight', 'nk', 'ABABA'],
  ['postcard-bishop', 'bk', 'BABABA'],
  ['postcard-rook', 'rk', 'BABABA'],
  ['postcard-queen', 'qk', 'BABABA'],
  ['postcard-again', 'pk', 'ABABA'],
  ['house-king', 'kr', 'ABABA'],
  ['house-rook', 'kr', 'BABABA'],
  ['house-swap', 'kr', 'ABABAB'],
  ['house-across', 'kr', 'BABAAB'],
  ['house-long', 'kr', 'ABABA'],
  ['house-standard', 'kr', 'BABABA'],
]

test('variant stage cues follow the cast, order, speakers and gestures of the twelve performances', () => {
  const cues = new Set<string>(anecdotes.flatMap(scene => scene.lines.map(([, cue]) => cue)))
  const cast = specials.map(({ id, cast, lines }) =>
    [id, cast.join(''), lines.map(([n]) => 'AB'[n]).join('')])
  assert.deepEqual(cast, bill)
  for (const { id, kind, lines } of specials) {
    assert.equal(kind, id.startsWith('postcard-') ? 'bughouse' : 'chess960')
    for (const [, cue] of lines) assert.ok(cues.has(cue), id + ' ' + cue)
  }
})

test('short Russian and English captions fit either side and all four costumes', () => {
  for (const { id, title, lines } of specials) {
    for (const [ru, en] of [title, ...lines.map(([, , ru, en]) => [ru, en])]) {
      assert.match(ru, /[а-яё]/iu, id)
      assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]/iu, id)
      assert.match(en, /[a-z]/iu, id)
      assert.doesNotMatch(en, /[а-яё]|\b(?:white|black)\b/iu, id)
      for (const text of [ru, en]) {
        const note = id + ' ' + text
        assert.ok(text.length <= 42, note)
        assert.equal(text.trim(), text, note)
        assert.doesNotMatch(text, /[\t\r\n]|\s\s/u, note)
      }
    }
  }
})

test('new variant titles and lines stand apart from other stage and board captions', () => {
  const seen = new Set<string>()
  const normalize = (text: string) => text.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  function add(data: unknown) {
    if (typeof data === 'string') seen.add(normalize(data))
    else if (data && typeof data === 'object') Object.values(data).forEach(add)
  }
  add([anecdotes, afterDark, interludes, finales, liveBits, serials, street, trios])
  for (const dict of [classicRu, libraryRu, medievalRu, modernRu]) add(Object.entries(dict))
  for (const {id, title, lines} of specials) {
    for (const text of [...title, ...lines.flatMap(([, , ru, en]) => [ru, en])]) {
      const key = normalize(text)
      if (key.length > 6) assert.ok(!seen.has(key), id + ' ' + text)
      seen.add(key)
    }
  }
})
