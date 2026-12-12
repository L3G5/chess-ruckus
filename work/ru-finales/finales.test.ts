import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { interludes } from '../ru-captures'
import { classicRu } from '../ru-classic'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { trios } from '../ru-trios'
import { finales } from './index'

const castById = {
  'mate-p': 'pk', 'mate-n': 'nk', 'mate-b': 'bk', 'mate-r': 'rk', 'mate-q': 'qk',
  smother: 'nk', scholar: 'qk', fool: 'qk', hatch: 'nk', castle: 'rk', double: 'kk',
  rush: 'kk', quiet: 'kk', repeat: 'kk', fifty: 'kk', bare: 'kk', resign: 'kk',
}

test('each ending gets one two-person script with the right leads and supported gestures', () => {
  const cues = new Set(anecdotes.flatMap(scene => scene.lines.map(([, cue]) => cue)))
  assert.deepEqual(finales.map(s => s.id).sort(), Object.keys(castById).sort())
  for (const scene of finales) {
    const { id, cast, lines } = scene
    assert.deepEqual(Object.keys(scene).sort(), ['cast', 'id', 'lines', 'title'])
    assert.equal(cast.join(''), castById[id], id)
    assert.ok(lines.length >= 4 && lines.length <= 6, id)
    assert.deepEqual(new Set(lines.map(([speaker]) => speaker)), new Set([0, 1]), id)
    for (const line of lines) {
      assert.equal(line.length, 4, id)
      assert.ok(cues.has(line[1]), id + ' ' + line[1])
    }
  }
})

test('Russian first, English second, short captions without assumed colors or strong language', () => {
  for (const { id, title, lines } of finales) {
    for (const [ru, en] of [title, ...lines.map(([, , ru, en]) => [ru, en])]) {
      assert.match(ru, /[а-яё]/iu, id)
      assert.doesNotMatch(ru, /[a-z]|белы[емх]|ч[её]рны[емх]/iu, id)
      assert.match(en, /[a-z]/iu, id)
      assert.doesNotMatch(en, /[а-яё]|\b(?:white|black)\b/iu, id)
      for (const text of [ru, en]) {
        assert.ok(text.length <= 46, id + ' ' + text)
        assert.equal(text.trim(), text)
        assert.doesNotMatch(text, /[\t\r\n]|\s\s/u)
        assert.doesNotMatch(text, /ч[её]рт|хрен|бляд|говн|сука|дерьм|задниц|\b(damn|hell|ass|arse|bloody|bastard|\w*shit\w*|fuck\w*)\b/iu)
      }
    }
  }
})

test('fresh titles and dialogue across the stage shows, interludes and three era dictionaries', () => {
  const norm = (s: string) => s.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  const used = new Set<string>()
  function collect(data: unknown) {
    if (typeof data === 'string') used.add(norm(data))
    else if (data && typeof data === 'object') Object.values(data).forEach(collect)
  }
  collect([anecdotes, interludes, liveBits, serials, trios])
  for (const dict of [classicRu, libraryRu, medievalRu, modernRu]) collect(Object.entries(dict))
  for (const {id, title, lines} of finales) {
    function fresh(s: string) {
      const normalized = norm(s)
      if (normalized.length > 6) assert.ok(!used.has(normalized), id + ' ' + s)
      used.add(normalized)
    }
    title.forEach(fresh)
    lines.forEach(([, , ru, en], i) => {
      if (id === 'resign' && i === 2) {
        // The king repeats his resignation at full volume.
        assert.equal(ru, lines[0][2].toUpperCase().replace('.', '!'))
        assert.equal(en, lines[0][3].toUpperCase().replace('.', '!'))
      } else {
        fresh(ru)
        fresh(en)
      }
    })
  }
})
