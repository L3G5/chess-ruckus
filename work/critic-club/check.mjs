import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {clubBits} from '../ru-club/index.ts'
import {clubTitles} from '../ru-club/titles.ts'
import {scenes} from '../ru-club-acting/index.ts'
import {clubSheets} from '../ru-club-foley/index.ts'
import {edits} from './edits.ts'

const file = name => new URL(name,import.meta.url)
const source = file('original.json')
if (!existsSync(source)) writeFileSync(source, JSON.stringify(clubBits,null,2))
const readings = JSON.parse(readFileSync(source,'utf8'))
const changed = new Set()
const columns = ['id','ru1','en1','ru2','en2']
let count=0
for (const {key,row,...fields} of edits) {
  assert(!changed.has(key+row))
  changed.add(key+row)
  for (const [col,line] of Object.entries(fields)) {
    const ix=columns.indexOf(col)
    assert(ix>0)
    assert.notEqual(readings[key][row][ix],line)
    readings[key][row][ix]=line
    count++
  }
}
const all=[]
let script=''
for (const [key,rows] of Object.entries(readings)) {
  const [ru,en,a,b,friendly]=clubTitles[key]
  assert.equal(friendly,!['pin','opposition','mirror'].includes(key))
  assert.equal(rows.length,6)
  assert.equal(3,rows.filter(([id])=>id===1).length)
  for (const [row,[lead,ru1,en1,ru2,en2]] of rows.entries()) {
    assert(scenes[key][row])
    assert.equal(clubSheets[key][row][0].length,2)
    assert.equal(clubBits[key][row][0],lead)
    all.push(ru1,en1,ru2,en2)
    script += [key+'['+row+']',lead?'B':'A',changed.has(key+row)?'*':' ','— '+ru1+' — '+ru2,'— '+en1+' — '+en2].join('   ')+'\n'
  }
}
assert.equal(all.length,288)
assert(Math.max(...all.map(x=>x.length))<=32)
writeFileSync(file('readings.txt'),script)
console.log({lines:all.length,changedRows:changed.size,changedLines:count,maxChars:Math.max(...all.map(x=>x.length))})

// Apply the current publisher's full collection, language and clean-mode tests to the review copy.
const test=readFileSync(file('../ru-club/club.test.ts'),'utf8')
  .replace("import { clubBits } from './index'", 'const clubBits = '+JSON.stringify(readings)+' as const')
  .replace("from './titles'", "from '../ru-club/titles'")
  .replace('line.length <= 36','line.length <= 32')
writeFileSync(file('review-check.ts'),test)
await import('./review-check.ts')
