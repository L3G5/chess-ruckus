import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { relative, join } from 'node:path'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { lines } from './lines.ts'

const here = fileURLToPath(new URL('./', import.meta.url))
const root = fileURLToPath(new URL('../../', import.meta.url))
const normalize = value => value.toLowerCase().replaceAll('ё','е').replaceAll(/[^\p{L}\p{N}]/gu,'')
const registry = new Map()
let checked = 0
function collect(text, path) {
  const key = normalize(text)
  if (key && !registry.has(key)) registry.set(key, relative(root, path))
}
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && path + '/' !== here && !/^node_modules|vite-|screens|dist/.test(entry.name)) walk(path)
      continue
    }
    if (!entry.isFile() || !/\.(ts|en|ru)$/.test(path)) continue
    const source = readFileSync(path, 'utf8')
    checked++
    if (path.endsWith('.ts')) {
      const tree = ts.createSourceFile(path, source, ts.ScriptTarget.Latest)
      function visit(node) {
        if (ts.isStringLiteralLike(node)) collect(node.text, path)
        ts.forEachChild(node, visit)
      }
      visit(tree)
    } else {
      for (const row of source.split(/[\n|\t]/)) collect(row.trim(), path)
    }
  }
}
walk(join(root,'work'))
walk(join(root,'src'))
console.log('Compared against',registry.size,'distinct normalized texts in',checked,'TypeScript and dialogue files outside this directory.')
const keys = ['p','n'].flatMap(role => Array.from({length:12},(_,i) => role+i))
assert.deepEqual(Object.keys(lines),keys)
const maxima = [0,0]
const sums = [0,0]
const own = new Set()
for (const [key, versions] of Object.entries(lines)) {
  assert.equal(versions.length,4)
  for (const pair of versions) {
    assert.equal(pair.length,2)
    assert.match(pair[0],/^[А-ЯЁ]/u)
    assert.doesNotMatch(pair[0],/[A-Za-z]|сука|блин|хрен|чёрт|дерьм|сволоч|задниц|жопа|говно/iu)
    assert.match(pair[1],/^[A-Z]/u)
    assert.doesNotMatch(pair[1],/[а-яё]|\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/iu)
    pair.forEach((line, i) => {
      const id = normalize(line)
      assert.ok(!own.has(id), key+' repeats another entry here')
      assert.ok(!registry.has(id), key+' already exists in '+registry.get(id))
      own.add(id)
      assert.equal(line,line.trim())
      assert.match(line,/[.?!…]$/)
      assert.doesNotMatch(line,/\s{2}|\s[,.!?…]|\.{2}|["':;«»“”]/u)
      assert.ok(line.length<=[42,44][i],key+' '+line.length)
      maxima[i]=Math.max(maxima[i],line.length)
      sums[i]+=line.length
    })
  }
}
assert.equal(own.size,192)
console.log(keys.length,'routines, 96 bilingual pairs, all distinct.')
console.log('Longest RU / EN',maxima.join(' / '),'mean',sums.map(n=>(n/96).toFixed(1)).join(' / '))
console.log('Alphabet, spacing, punctuation, length and language checks passed.')
