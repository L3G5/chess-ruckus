import assert from 'node:assert/strict'
import test from 'node:test'
import { anecdotes } from '../anekdot'
import { interludes } from '../ru-captures'
import { liveBits } from '../ru-live'
import { serials } from '../ru-serials'
import { trios } from './index'

test('every trio has three speaking roles, a supported gesture per line and a distinct id', () => {
  assert.equal(trios.length, 12)
  assert.equal(new Set(trios.map(t => t.id)).size, trios.length)
  assert.ok(trios.filter(t => t.mode === 'bughouse').length >= 3)
  assert.ok(trios.filter(t => t.mode === 'chess960').length >= 2)
  const cues = new Set(anecdotes.flatMap(t => t.lines.map(([, cue]) => cue)))
  for (const {id, cast, teams, lines, mode} of trios) {
    assert.match(id, /^[a-z]+(-[a-z]+)*$/u)
    assert.ok(['standard', 'bughouse', 'chess960'].includes(mode))
    assert.match(cast.join(''), /^[pnbrqk]{3}$/u)
    assert.match(teams.join(''), /^[wb]{3}$/u)
    assert.ok(lines.length >= 4 && lines.length <= 7, id)
    assert.deepEqual(new Set(lines.map(([i]) => i)), new Set([0, 1, 2]), id)
    for (const [, cue] of lines) assert.ok(cues.has(cue), id + ' ' + cue)
  }
})

test('both readings fit the caption budget and the default audience', () => {
  for (const {title, lines} of trios) {
    for (const [ru, en] of [title, ...lines.map(([, , ru, en]) => [ru, en])]) {
      assert.match(ru, /[а-яё]/iu)
      assert.doesNotMatch(ru.replace(/\b[a-h][1-8]\b/gu, ''), /[a-z]/iu)
      assert.match(en, /[a-z]/iu)
      assert.doesNotMatch(en, /[а-яё]/iu)
      for (const text of [ru, en]) {
        assert.ok(text.length <= 43 && text.trim() === text, text)
        assert.doesNotMatch(text, /[\t\r\n]|\s\s/u)
        assert.doesNotMatch(text, /ч[её]рт|хрен|бляд|говн|сука|дерьм|задниц|\b(damn|hell|ass|arse|bloody|bastard|\w*shit\w*|fuck\w*)\b/iu)
      }
    }
  }
})

test('no recycled speeches beyond short calls and the copycat’s two deliberate echoes', () => {
  const key = (s: string) => s.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]/gu, '')
  const used = new Set<string>()
  function collect(data: unknown) {
    if (typeof data === 'string') used.add(key(data))
    else if (data && typeof data === 'object') Object.values(data).forEach(collect)
  }
  collect([anecdotes, interludes, liveBits, serials])
  for (const {id, lines, title} of trios) {
    const fresh = (text: string) => {
      const normalized = key(text)
      if (normalized.length > 5) assert.ok(!used.has(normalized), text)
      used.add(normalized)
    }
    title.forEach(fresh)
    lines.forEach(([actor, cue, ru, en], i) => {
      if (id === 'mirror' && (i === 2 || i === 4)) {
        assert.equal(actor, 2)
        assert.deepEqual(lines[i - 1], [1, cue, ru, en])
      } else {
        fresh(ru)
        fresh(en)
      }
    })
  }
})
