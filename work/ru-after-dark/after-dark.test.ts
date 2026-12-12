import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { trios } from '../ru-trios'
import { afterDark } from './index'

type Exchange = readonly [0 | 1, string, string, string, string]
type Pair = keyof typeof interludes
const scenes: Record<Pair, Record<'language' | 'cheeky', Exchange>> = afterDark
const rows = Object.values(scenes).flatMap(scene => Object.values(scene))
const normalize = (line: string) => line.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/gu, '')

test('all 30 interludes have two independent optional takes with the same speaker order in both languages', () => {
  assert.deepEqual(Object.keys(scenes).sort(), Object.keys(interludes).sort())
  assert.equal(rows.length, 60)
  for (const scene of Object.values(scenes)) {
    assert.deepEqual(Object.keys(scene).sort(), ['cheeky', 'language'])
    for (const row of Object.values(scene)) {
      assert.equal(row.length, 5)
      assert.ok(row[0] === 0 || row[0] === 1)
    }
  }
})

test('all captions use the right alphabet and fit 36 characters per turn', () => {
  for (const [,ru,en,ruReply,enReply] of rows) {
    for (const line of [ru,ruReply,en,enReply]) {
      assert.ok(line.trim() === line && line.length <= 36, line)
      assert.doesNotMatch(line, /\s{2}|[\r\n]/u)
    }
    for (const line of [ru,ruReply]) {
      assert.match(line, /[а-яё]/iu)
      assert.doesNotMatch(line, /[a-z]/iu)
    }
    for (const line of [en,enReply]) {
      assert.match(line, /[a-z]/iu)
      assert.doesNotMatch(line, /[а-яё]/iu)
    }
  }
})

test('both translations reserve strong language for the language switch', () => {
  const russian = /(?<![а-яё])(?:блин|дерьм|засран|задниц|охрен|стерва|сволоч|хер|хрен|ч[её]рт|гр[её]бан|скотин|сука|говн|бляд|пизд|хуй)/iu
  const english = /\b(hell|damn|bastard|pissed|screw|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i
  for (const {language,cheeky} of Object.values(scenes)) {
    for (const [rule,first,reply] of [[russian,1,3],[english,2,4]] as const) {
      assert.match(language[first] + ' ' + language[reply], rule)
      assert.doesNotMatch(cheeky[first] + ' ' + cheeky[reply], rule)
    }
  }
})

test('240 distinct captions, including comparisons with the previous repertoires', () => {
  const texts = new Set<string>()
  function collect(source: unknown) {
    if (typeof source === 'string') texts.add(normalize(source))
    else if (source && typeof source === 'object') Object.values(source).forEach(collect)
  }
  for (const table of [classicRu,medievalRu,modernRu,libraryRu]) collect(Object.entries(table))
  collect([interludes,anecdotes,finales,liveBits,serials,trios])
  const initial = texts.size
  for (const [, ...captions] of rows) {
    for (const line of captions) {
      const id = normalize(line)
      assert.ok(!texts.has(id), line)
      texts.add(id)
    }
  }
  assert.equal(texts.size - initial, 240)
})
