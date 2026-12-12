import assert from 'node:assert/strict'
import { suggestions } from './suggestions.ts'
import { street } from '../ru-street/index.ts'
const scenes = [...street.slap, ...street.mock]
const source = structuredClone(scenes)
const edits = new Set()
for (const { id, index, row } of suggestions) {
  const scene = scenes.find(s => s.id === id)
  assert.ok(scene?.lines[index], id)
  assert.notDeepEqual(scene.lines[index], row, id)
  const key = id + '/' + index
  assert.ok(!edits.has(key))
  edits.add(key)
  scene.lines[index] = row
}
{
  const rows = scenes.flatMap(s => s.lines)
  assert.equal(rows.length, 42)
  console.log('Merged in memory', edits.size, 'of', rows.length)
  for (const [language, i] of [['RU',1],['EN',2]]) {
    const max = Math.max(...rows.flatMap(r => [r[i].length, r[i+2].length]))
    const longest = Math.max(...rows.map(r => r[i].length+r[i+2].length))
    console.log(language, 'longest caption', max, 'longest pair', longest)
    assert.ok(max <= 32)
  }
  // Verify that the source project's tests import this same module instance.
  const actual = (await import('../ru-street/index.ts')).street
  for (const { id, index, row } of suggestions) {
    assert.equal([...actual.slap,...actual.mock].find(s=>s.id===id).lines[index], row)
  }
  await import('../ru-street/street.test.ts')
}
