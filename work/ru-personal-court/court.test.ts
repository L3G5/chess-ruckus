import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createPosition } from '../chess'
import { namesRu } from '../ru-classic/names'
import { companyFor } from '../writers-room/cast'
import { courtParts } from './index'

test('both court companies have exactly one script and one performance note per actor', () => {
  const boards = [createPosition('bughouse'), createPosition('bughouse', 518, 'B')]
  const company = companyFor(boards)
  const names = Object.keys(courtParts)
  assert.equal(names.length, 64)
  assert.deepEqual(new Set(names), new Set([...company.values()].map(actor => actor.name)))
  assert.deepEqual(names, Object.keys(namesRu))
  const notes = readFileSync(new URL('./BEATS.md', import.meta.url), 'utf8')
  const rows = [...notes.matchAll(/^\| ([A-Za-z]+) \| [^|\n]+ \| [^|\n]+ \|$/gm)]
  assert.deepEqual(rows.map(row => row[1]), names)
})

test('every court exchange and its solo tag have distinct, compact RU and EN lines', () => {
  const seen = new Set<string>()
  for (const [actor, lines] of Object.entries(courtParts)) {
    assert.equal(lines.length, 3, actor)
    for (const pair of lines) {
      assert.equal(pair.length, 2, actor)
      const [ru, en] = pair
      assert.match(ru, /[а-яё]/iu, actor)
      assert.doesNotMatch(ru, /[a-z]/iu, actor)
      assert.match(en, /[a-z]/iu, actor)
      assert.doesNotMatch(en, /[а-яё]/iu, actor)
      for (const line of pair) {
        assert.equal(line, line.trim(), actor)
        assert.doesNotMatch(line, /[\r\n\t]| {2}/u, actor)
        assert.ok(line.length <= 40, actor + ' ' + line)
        const words = line.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
        assert.ok(!seen.has(words), actor + ' ' + line)
        seen.add(words)
      }
    }
  }
  assert.equal(seen.size, 384)
})
