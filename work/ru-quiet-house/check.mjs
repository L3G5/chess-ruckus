import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { lines } from './lines.ts'
import { variantCount, moveName, sampleMove } from '../choreography/index.ts'

const clean = s => s.toLowerCase().replaceAll('ё', 'е').replace(/[^a-zа-я0-9]+/gu, ' ').trim()
const names = []
const keys = ['r', 'q'].flatMap(role => Array.from({length:variantCount(role)}, (_, i) => {
  const spec = {role, seed:42, distance:1, variant:i}
  names.push(clean(moveName(spec)))
  for (const seed of [42,43]) for (const distance of role === 'r' ? [1,7] : [1,Math.SQRT2,7]) {
    const test = {...spec, distance, seed}
    assert.equal(sampleMove(test,0).advance, 0)
    assert.ok(sampleMove(test,0.5).advance > 0)
    assert.equal(sampleMove(test,1).advance, 1)
  }
  return role+i
}))
assert.deepEqual(keys,Object.keys(lines))
const seen = new Set()
const lengths = [[],[]]
for (const [k, rows] of Object.entries(lines)) {
  assert.equal(rows.length,4,k)
  rows.forEach((pair,i) => {
    assert.equal(pair.length,2,k+i)
    pair.forEach((s,lang) => {
      const msg = k+' '+i+' '+s
      assert.equal(s,s.trim(),msg)
      assert.ok(s.length <= [42,44][lang],msg)
      assert.doesNotMatch(s,/[';:()\[\]"<>]| {2}|\.{2}| [–-] /u,msg)
      assert.match(s,lang ? /^[A-Z][^а-яА-ЯёЁ]+[.!?…]$/u : /^[А-ЯЁ][^a-zA-Z]+[.!?…]$/u,msg)
      const form = clean(s)
      assert.ok(!names.includes(form),msg)
      assert.ok(!seen.has(form),msg)
      seen.add(form)
      lengths[lang].push(s.length)
    })
  })
}
assert.equal(seen.size,192)
let files = 0
for(const folder of ['src','work']){
  for(const f of readdirSync(folder,{recursive:true})){
    if (/^(ru-quiet-house\/)|(^|\/)(\.|vite-probe|node_modules)/u.test(f) || !/\.(ts|ru|js|json|tsx)$/u.test(f)) continue
    const src = readFileSync(folder+'/'+f,'utf8')
    files++
    for (const part of src.split(/[\n'"`|]+/u)){
      if (part.length<8) continue
      const form = clean(part)
      assert.ok(!seen.has(form),f+' '+part)
    }
  }
}
console.log(keys.length, 'routines,',seen.size,'unique normalized texts,',files,'source files checked')
for (const [lang,a] of lengths.entries()) console.log(lang ? 'EN' : 'RU',a.length,'texts, max',Math.max(...a),'mean',(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1))
