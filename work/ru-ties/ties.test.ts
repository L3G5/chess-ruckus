import assert from 'node:assert/strict'
import test from 'node:test'
import { uiRu } from '../../src/i18n/interface'
import { roomRu } from '../../src/i18n/rooms'
import { classicRu } from '../ru-classic'
import { libraryRu } from '../ru-library'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { chorusTranslations } from '../russian-comedy/chorus'
import { finaleTranslations } from '../russian-comedy/finales'
import { captureTranslations, dialogue, registerLines } from '../russian-comedy/pairs'
import { personalTranslations } from '../russian-comedy/personal'
import { serialTranslations } from '../russian-comedy/serials'
import { sceneTranslations, schedule } from '../russian-comedy/stories'
import { streetTranslations } from '../russian-comedy/street'
import { trioTranslations } from '../russian-comedy/trios'
import { variantTranslations } from '../russian-comedy/variants'
import { ensembleTakes } from '../ru-ensemble'
import { tieBits } from './index'

const plays = Object.values(tieBits)
const pairs = plays.flatMap(({ lines }) => [...lines])
const segmenter = new Intl.Segmenter('ru', { granularity: 'grapheme' })
const count = (line: string) => Array.from(segmenter.segment(line)).length

test('each draw gives the last side’s king four openings and the other king four replies', () => {
  assert.deepEqual(Object.keys(tieBits), ['stalemate', 'threefold', 'fifty-move', 'insufficient'])
  const translations: Record<string, string> = {}
  for (const { lines } of plays) {
    assert.equal(lines.length, 4)
    registerLines(translations, lines)
  }
  assert.equal(Object.keys(translations).length, 32)
  for (const row of pairs) {
    const [lead, ru, en, answerRu, answerEn] = row
    assert.equal(lead, 0)
    assert.deepEqual(dialogue(row), { lead: 'actor', line: en, reply: answerEn })
    assert.equal(translations[en], ru)
    assert.equal(translations[answerEn], answerRu)
    const { duration } = schedule([[0, ru, en], [1, answerRu, answerEn]])
    assert.ok(duration >= 3000 && duration <= 5000, `${duration} ms for ${ru}`)
    for (const line of [ru, en, answerRu, answerEn]) {
      assert.ok(count(line) >= 5 && count(line) <= 36, line)
      assert.equal(line, line.trim())
      assert.doesNotMatch(line, /\s\s|[\r\n\t]/u)
    }
  }
})

test('the two readings and titles are distinct from each other and the earlier repertory', () => {
  const clean = (s: string) => s.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  const seen = new Set<string>()
  for (const book of [classicRu, libraryRu, medievalRu, modernRu, uiRu, roomRu, sceneTranslations,
    chorusTranslations, captureTranslations, finaleTranslations, personalTranslations, serialTranslations,
    streetTranslations, trioTranslations, variantTranslations]) {
    for (const [en, ru] of Object.entries(book)) {
      seen.add(clean(en))
      seen.add(clean(ru))
    }
  }
  for (const { title } of ensembleTakes) for (const text of title) seen.add(clean(text))
  for (const [ru, en] of [...plays.map(({ title }) => title), ...pairs.flatMap(([, a, b, c, d]) => [[a, b], [c, d]])]) {
    assert.match(ru, /[а-яё]/iu)
    assert.match(en, /[a-z]/iu)
    assert.doesNotMatch(ru, /[a-z]/iu)
    assert.doesNotMatch(en, /[а-яё]/iu)
    for (const text of [ru, en]) {
      assert.ok(!seen.has(clean(text)), text)
      seen.add(clean(text))
    }
  }
})
