// Regenerate with --write. Without it this checks the committed dictionary in place.
// Each table row identifies one speech or exchange by number within its source file.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { namesRu } from './names.ts'

const file = name => new URL(name, import.meta.url)
const read = name => fs.readFileSync(file(name), 'utf8')
const listing = process.argv.includes('--list')
const writing = process.argv.includes('--write')
const names = new Set()
const texts = new Set()
const russian = new Map()
const out = ["import { namesRu } from './names'", '', 'export const classicRu: Record<string, string> = {', '  ...namesRu,']
let longest = 0
let issue = false
function warn(...message) {
  issue = true
  console.warn(...message)
}
for (const module of ['cast', 'rivals', 'captures', 'repertoire', 'index', 'scripts', 'types']) {
  const src = read('../writers-room/' + module + '.ts')
  const tree = ts.createSourceFile(module + '.ts', src, ts.ScriptTarget.Latest, true)
  const rows = []
  function walk(node) {
    if (ts.isCallExpression(node) && ['cast', 'say', 'other', 'seed'].includes(node.expression.getText(tree))) {
      const args = [...node.arguments]
      const cast = node.expression.getText(tree) === 'cast'
      const name = cast ? args.shift().text : String(rows.length + 1)
      if (cast) names.add(name)
      const strings = args.filter(ts.isStringLiteral).map(a => a.text)
      if (strings.length) {
        assert.equal(strings.length, args.length)
        rows.push({ name, strings, strong: node.parent.expression?.getText(tree) === 'strong' })
        return
      }
    }
    if (ts.isStringLiteralLike(node) && /[A-Za-z]+\s+[A-Za-z]+/.test(node.text)) warn('Review additional literal', node.text)
    ts.forEachChild(node, walk)
  }
  walk(tree)
  if (!rows.length) continue
  console.log(module, rows.length, rows.reduce((n, row) => n + row.strings.length, 0))
  if (listing) {
    for (const row of rows) console.log(row.name + (row.strong ? '!' : ''), row.strings.join(' | '))
    continue
  }
  out.push('', '  // ' + module)
  const input = new Map(read(module + '.ru').trim().split(/\n+/).map(line => {
    const [id, ...parts] = line.split('|').map(part => part.trim())
    return [id, parts]
  }))
  assert.equal(input.size, rows.length, module)
  for (const { name, strings, strong } of rows) {
    const key = name + (strong ? '!' : '')
    const translated = input.get(key)
    assert.equal(translated?.length, strings.length, key + ' in ' + module)
    strings.forEach((en, i) => {
      const ru = translated[i]
      const bio = module === 'cast' && i === 0
      const len = ru.length
      if (len > (bio ? 58 : 42)) warn(module, key, 'long', len, ru)
      if (!bio) longest = Math.max(longest, len)
      if (!/[а-яё]/i.test(ru) || /[a-z]/i.test(ru.replace(/\bh\b/, ''))) warn('check Russian', en, ru)
      if (/\s{2,}|\s[,.!?…]|\.{2}/.test(ru)) warn('punctuation', en, ru)
      if (texts.has(en)) warn('repeated source', en)
      if (russian.has(ru)) warn('same translated text', ru, en, russian.get(ru))
      if (!strong && /(?<![а-яё])хер|сука|блин|дрянь|бля|чёрт|хрен|говн|дерьм|жоп|задниц|сволоч/i.test(ru)) warn('check rating', en, ru)
      texts.add(en)
      russian.set(ru, en)
      out.push('  ' + JSON.stringify(en) + ': ' + JSON.stringify(ru) + ',')
    })
  }
}
assert.deepEqual(names, new Set(Object.keys(namesRu)))
assert.equal(new Set(Object.values(namesRu)).size, names.size)
if (!listing) {
  const expected = [...out, '}', ''].join('\n')
  if (writing) fs.writeFileSync(file('index.ts'), expected)
  assert.equal(read('index.ts'), expected, 'Dictionary has drifted. Check the tables and regenerate.')
  const { classicRu } = await import('./index.ts')
  assert.deepEqual(new Set(Object.keys(classicRu)), new Set([...names, ...texts]))
  for (const [en, ru] of Object.entries(classicRu)) {
    assert.notEqual(en, ru)
    assert.match(ru, /[а-яё]/i)
    if (!names.has(en)) assert.equal(russian.get(ru), en)
  }
  console.log(names.size, 'names,', texts.size, 'bios and spoken lines,', longest, 'characters in the longest line')
}
if (issue) process.exitCode = 1
