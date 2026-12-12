import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { edits } from './edits.ts'
import { specials } from '../ru-variants/index.ts'
import { shows } from '../ru-variant-foley/rehearsal.ts'

// Rebuild the draft in memory so reruns after adoption still compare both takes.
const original = JSON.parse(readFileSync(new URL('original.json', import.meta.url), 'utf8'))
const turn = ({id, line}) => specials.find(s => s.id === id).lines[line - 1]
for (const {id,line,ru,en} of original) turn({id,line}).splice(2,2,ru,en)

function take() {
  return [shows(42), shows(76,2,true), shows(57,.75,true)].map(batch =>
    batch.map(s => ({
      id: s.id,
      ms: s.ms,
      beats: s.beats.map(({speaker,start,duration}) => [speaker,start,duration]),
      withVoice: s.mix(),
      silentActors: s.mix(false),
    })))
}

const before = take()
const roles = () => specials.map(s => [s.id,s.cast,s.lines.map(([actor,gesture]) => [actor,gesture])])
const originalRoles = structuredClone(roles())
const seen = new Set()
const longest = pair => Math.max(...pair.map(s => s.length))
for (const {id,line,ru,en} of edits) {
  const key = id+' #'+line
  assert(!seen.has(key))
  seen.add(key)
  const record = turn({id,line})
  const old = record.slice(2)
  assert.notDeepEqual([ru,en],old,key)
  assert.equal(longest([ru,en]),longest(old),key)
  assert(longest([ru,en]) <= 41,key)
  record.splice(2,2,ru,en)
  console.log(key,'RU',ru.length,'EN',en.length,'max',longest(old))
}
assert.deepEqual(roles(),originalRoles)
assert.deepEqual(take(),before)
console.log('All 67 turns keep the same actor, gesture, start, duration, voice and sound events at 0.75×, 1× and 2×.')
await import('../ru-variants/variants.test.ts')
await import('../ru-variant-acting/acting.test.ts')
await import('../ru-variant-props/props.test.ts')
await import('../ru-variant-foley/foley.test.ts')
