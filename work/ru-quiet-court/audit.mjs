import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lines } from './lines.ts'

const room = dirname(fileURLToPath(import.meta.url))
const root = resolve(room, '../..')
const source = readFileSync(resolve(room,'../choreography/routines.ts'), 'utf8')
const normalize = text => text.toLowerCase().normalize('NFC').replaceAll('ё','е').replace(/[^\p{L}\d]+/gu,'')
const inventory = new Map()
for (const [role, roleName] of [['k','king'], ['b','bishop']]) {
  const body = source.split('const ' + roleName + ': Routine[] = [')[1].split('\n]')[0]
  const moves = [...body.matchAll(/^  \['([^']+)', \d+,/gm)]
  assert.equal(moves.length, 12)
  for(const [variant, [,name]] of moves.entries()) inventory.set(role+variant, name)
}
assert.deepEqual(Object.keys(lines), [...inventory.keys()])
const seen = new Map()
const lengths = [[],[]]
const errors = []
const addError = (id,reason,text) => errors.push({id,reason,text})
for (const [key,set] of Object.entries(lines)) {
  assert.equal(set.length,4)
  for (const [style,pair] of set.entries()) {
    assert.equal(pair.length,2)
    for(const [lang,text] of pair.entries()) {
      const id = [key, ['shared','court','medieval','modern'][style], ['ru','en'][lang]].join('.')
      lengths[lang].push(text.length)
      const max = [42,44][lang]
      if(text.length>max) addError(id,'length '+text.length,text)
      if(/[;:'"\[\]]|\s{2}|^\s|\s$|\s[!?,.]/.test(text)||!/[.?!…]$/.test(text)) addError(id,'punctuation',text)
      if((lang===0 ? /[A-Za-z]/ : /[А-Яа-яёЁ]/).test(text)) addError(id,'mixed alphabets',text)
      const compact = normalize(text)
      if(seen.has(compact)) addError(id,'same as '+seen.get(compact),text)
      seen.set(compact,id)
    }
  }
}
function *sources(dir) {
  for(const e of readdirSync(dir,{withFileTypes:true})){
    const file=resolve(dir,e.name)
    if(e.name.startsWith('.')||file===room||['dist','node_modules','screens','vite-probe'].includes(e.name))continue
    if(e.isDirectory()) yield *sources(file)
    if(e.isFile() && /\.(ts|tsx|ru|js|mjs)$/.test(file) && !/\.(test|spec)\./.test(file))yield file
  }
}
let files=0, phrases=0
for (const tree of ['src','work']) for(const file of sources(resolve(root,tree))) {
  files++
  const data=readFileSync(file,'utf8')
  const records=file.endsWith('.ru')?data.split(/[\n|]/):[...data.matchAll(/(["'`])((?:\\.|(?!\1)[^\n\\]){1,180})\1/g)].map(m=>m[2])
  for(const record of records) {
    const val=normalize(record)
    if(!val)continue
    phrases++
    if(seen.has(val))addError(seen.get(val),'same as '+relative(root,file),record)
  }
}
for(const [lang,l] of lengths.entries()){
  assert.equal(l.length,96)
  console.log(['ru','en'][lang],l.length,'min',Math.min(...l),'max',Math.max(...l),'mean',(l.reduce((a,b)=>a+b,0)/l.length).toFixed(1))
}
console.log('Routines',inventory.size,'unique strings',seen.size,'files scanned',files,'literal fields',phrases)
if(errors.length)console.table(errors)
assert.equal(errors.length,0)
