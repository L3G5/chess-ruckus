import { readFileSync, readdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { join, relative } from 'node:path'
import ts from 'typescript'
import { personalTitles } from './index.ts'
import { courtParts } from '../ru-personal-court/index.ts'
import { medievalParts } from '../ru-personal-medieval/index.ts'
import { modernParts } from '../ru-personal-modern/index.ts'

const root = fileURLToPath(new URL('../../', import.meta.url))
const roster = readFileSync(join(root,'work/ru-identity/roster.md'), 'utf8')
const names = new Set(roster.trim().split('\n').slice(2).flatMap(row => row.split(' | ').slice(1, 3)))
const norm = s => s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'')
const known = new Map()
let scanned = 0
for (const folder of ['work', 'src']) {
  for (const path of readdirSync(join(root,folder),{recursive:true})) {
    if (/^critic-|^ru-personal-titles|node_modules|\.test\.ts$/.test(path) || !path.endsWith('.ts')) continue
    scanned++
    const srcPath = join(root,folder,path)
    const source = ts.createSourceFile(srcPath,readFileSync(srcPath,'utf8'),ts.ScriptTarget.Latest)
    function collect(node){
      if (ts.isStringLiteralLike(node) && norm(node.text)) known.set(norm(node.text), relative(root,srcPath))
      ts.forEachChild(node,collect)
    }
    collect(source)
  }
}
console.log('Scanned', scanned, 'other TS sources for collisions with', known.size, 'normalised strings.')
const titles = new Map()
let max = 0, long = 0, warnings = 0
const books = { court: courtParts, medieval: medievalParts, modern: modernParts }
assert.deepEqual(Object.keys(books),Object.keys(personalTitles))
for (const [book,entries] of Object.entries(personalTitles)){
  assert.deepEqual(Object.keys(entries), Object.keys(books[book]))
  assert.equal(Object.keys(entries).length,64)
  for (const [who,pair] of Object.entries(entries)) {
    assert.equal(pair.length,2)
    assert.match(pair[0],/[А-ЯЁ]/)
    assert.doesNotMatch(pair[0],/[a-z]/i)
    assert.match(pair[1],/[A-Z]/)
    assert.doesNotMatch(pair[1],/[а-яё]/i)
    for(const title of pair){
      const context = book+' '+who+' '+title
      max = Math.max(max,title.length)
      assert.equal(title.trim(), title)
      assert.ok(title.length<=24 && !title.includes('  '),context)
      assert.ok(!titles.has(norm(title)), context+' = '+titles.get(norm(title)))
      titles.set(norm(title),context)
      for (const word of title.split(/[^а-яёa-z]+/i))if (names.has(word)) {
        console.log('Actor name',context,word)
        warnings++
      }
      if (known.has(norm(title))) {
        console.log('Other source',context,known.get(norm(title)))
        warnings++
      }
      if (title.length>=20) {
        if (process.argv.includes('--list')) console.log('Length',title.length,context)
        long++
      }
    }
  }
}
console.log(titles.size,'distinct titles. Maximum length',max+'.',long,'titles >=20. Warnings',warnings+'.')
assert.equal(warnings,0)

// Check keys assembled at runtime as well. This bundle stays in memory.
const { build } = await import('esbuild')
const { outputFiles } = await build({
  entryPoints: [join(root,'src/i18n/index.ts')],
  platform: 'node', bundle: true, write: false, format: 'esm',
})
const code = Buffer.from(outputFiles[0].contents).toString('base64')
const { translations } = await import('data:application/javascript;base64,' + code)
for (const entries of Object.values(personalTitles)){
  for (const [ru,en] of Object.values(entries)) {
    if (Object.hasOwn(translations,en)) assert.equal(translations[en],ru,en)
  }
}
console.log('Checked',Object.keys(translations).length,'live English translation keys.')
