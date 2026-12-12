import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {modernParts as parts} from './index.ts'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const actors = [...read('../writers-room/cast.ts').matchAll(/cast\('([A-Za-z]+)'/g)].map(row=>row[1])
const staff = [...read('../eras/staff.ts').matchAll(/^  (\w+): part\(/gm)].map(row=>row[1])
const beats = [...read('BEATS.md').matchAll(/^- \*\*(\w+)\*\*/gm)].map(row=>row[1])
assert.equal(actors.length,64)
for (const keys of [staff,beats,Object.keys(parts)]) assert.deepEqual(keys, actors)
const lines = Object.values(parts).flat(2)
const existing = ['../eras/staff.ts','../eras/modern.ts','../ru-modern/staff.ru','../ru-modern/modern.ru','../writers-room/cast.ts'].map(read).join('\n')
for(const part of Object.values(parts)) {
  assert.equal(part.length,3)
  for(const pair of part) {
    assert.equal(pair.length,2)
    assert.match(pair[0],/[А-Яа-яЁё]/u)
    assert.match(pair[1],/[a-z]/i)
    assert.doesNotMatch(pair[1],/[А-Яа-яЁё]/u)
    for(const line of pair) {
      assert.equal(line.trim(),line)
      assert.ok([...line].length<=40,line)
      assert.ok(!existing.includes(line),line)
    }
  }
}
assert.equal(new Set(lines).size,384)
console.log({actors:actors.length,beats:beats.length,lines:lines.length,max:Math.max(...lines.map(line=>line.length)),above32:lines.filter(line=>line.length>32)})
