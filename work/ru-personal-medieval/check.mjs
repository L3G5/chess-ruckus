// From the repository root, run node --import tsx work/ru-personal-medieval/check.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { medievalParts } from './index.ts'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const cast = Array.from(read('../writers-room/cast.ts').matchAll(/\bcast\('([A-Za-z]+)'/g), m => m[1])
const retinue = Array.from(read('../eras/retinue.ts').matchAll(/^  (\w+): part\(/gm), m => m[1])
const notes = Array.from(read('BEATS.md').matchAll(/^\| (\w+) \| (.+) \|$/gm), m => m[1]).filter(n => n !== 'Actor')
const translated = read('../ru-medieval/retinue.ru').split('\n').filter(Boolean).map(row => row.split('|')[0])
assert.equal(cast.length, 64)
assert.equal(new Set(cast).size, 64)
for (const roster of [retinue, translated, Object.keys(medievalParts), notes]) assert.deepEqual(roster, cast)

const canonical = line => line.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
const existing = new Set(['medieval','retinue','medieval-captures'].flatMap(stem => [
  ...read('../ru-medieval/' + stem + '.ru').split(/\r?\n/).flatMap(row => row.split('|').slice(1)),
  ...Array.from(read('../eras/' + stem + '.ts').matchAll(/'([^'\n]+)'/g), m => m[1]),
]).map(canonical))
const lines = new Set()
const lengths = [[], []]
for (const [name, turns] of Object.entries(medievalParts)) {
  assert.equal(turns.length, 3, name)
  for (const turn of turns) {
    assert.equal(turn.length, 2, name)
    for (const [lang, line] of turn.entries()) {
      assert.equal(line, line.trim(), name)
      assert.match(line, lang === 0 ? /[а-яё]/i : /[a-z]/i, line)
      assert.doesNotMatch(line, lang === 0 ? /[a-z]/i : /[а-яё]/i, line)
      assert.doesNotMatch(line, /[\n\r\t{}<>\[\]|]|  /, line)
      assert.match(line, /[.!?…][»”]?$/, line)
      assert.ok(line.length <= 40, line)
      lengths[lang].push(line.length)
      assert.ok(!existing.has(canonical(line)), 'Existing medieval line ' + line)
      assert.ok(!lines.has(canonical(line)), 'Repeated line ' + line)
      lines.add(canonical(line))
    }
  }
}
for (const [lang, counts] of lengths.entries()) {
  console.log(lang ? 'EN' : 'RU', counts.length, 'lines, max', Math.max(...counts), 'over target', counts.filter(c => c > 32).length)
}
console.log(cast.length, 'actors and cues,', lines.size, 'unique lines.')
