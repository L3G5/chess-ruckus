import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {finales} from '../ru-finales/index.ts'
import {shows} from '../ru-finale-foley/rehearsal.ts'
const input = p => JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'))
const patches = {...input('pairs.json'), ...(process.argv.includes('--alt')?input('alt.json'):{})}
const shots = () => [shows(),shows(79,2,true)].flatMap(batch=>batch.map(s=>({beats:s.beats,total:s.totalMs,audio:s.mix(),effects:s.mix(false)})))
// Restore the second draft in this process only, even as the game evolves.
for(const [id,lines] of Object.entries(input('before.json'))){
  const scene=finales.find(s=>s.id===id)
  for(const [n,pair] of Object.entries(lines))scene.lines[n-1].splice(2,2,...pair)
}
const before = shots()
let entries = 0
for (const [id,lines] of Object.entries(patches)) {
  const scene=finales.find(s=>s.id===id)
  assert.ok(scene,id)
  for(const [n,pair] of Object.entries(lines)) {
    const line=scene.lines[n-1]
    assert.ok(line)
    const from=line.slice(2)
    const length=pair=>Math.max(...pair.map(s=>s.length))
    assert.equal(pair.length,2)
    assert.notDeepEqual(from,pair)
    assert.equal(length(from),length(pair),id+' line '+n)
    line.splice(2,2,...pair)
    entries++
  }
}
assert.deepEqual(shots(),before)
console.log(entries+' lines in '+Object.keys(patches).length+' scenes. All longer language lengths, beat times, voice and effect events unchanged.')
await import('../ru-finales/finales.test.ts')
await import('../ru-finales/positions.test.ts')
if(process.argv.includes('--full')){
  await import('../ru-finale-foley/foley.test.ts')
  await import('../ru-finale-acting/acting.test.ts')
  await import('../ru-finale-props/props.test.ts')
}
