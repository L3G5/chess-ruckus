import assert from 'node:assert/strict'
import fs from 'node:fs'
import { catalogue } from '../../src/library/catalogue.ts'
import { captureName } from '../choreography/index.ts'
import { encoreScripts } from '../encore-writing/index.ts'
import { gagLines } from '../gag-lines/index.ts'
import { classicRu } from '../ru-classic/index.ts'
import { medievalRu } from '../ru-medieval/index.ts'
import { modernRu } from '../ru-modern/index.ts'
import { labelsRu } from './labels.ts'

const existing = { ...classicRu, ...medievalRu, ...modernRu }
const file = name => new URL(name, import.meta.url)
const read = name => fs.readFileSync(file(name), 'utf8')
const listing = process.argv.includes('--list')
const writing = process.argv.includes('--write')
const out = ["import { labelsRu } from './labels'", '', 'export const libraryRu: Record<string, string> = {', '  ...labelsRu,']
const source = { titles: new Map(), encore: new Map(), gags: new Map() }

for (const { id, name } of catalogue(true)) {
  if (!(name in labelsRu)) source.titles.set(id, [name])
}
// The animation has its own internal title, in addition to the library's “En passant”.
source.titles.set('pass-motion', [captureName({ role: 'p', captured: 'p', special: 'enPassant' })])

function script(group, key, { line, reply, language }) {
  const row = key + (language ? '!' : '')
  assert.ok(!group.has(row))
  group.set(row, [line, reply].filter(Boolean))
}
for (const [lead, partners] of Object.entries(encoreScripts)) {
  for (const [partner, scenes] of Object.entries(partners)) {
    scenes.forEach((cue, index) => script(source.encore, lead + partner + (index + 1), cue))
  }
}
for (const kind of ['slap', 'mock']) {
  for (const variant of [1,2]) {
    for (const style of ['court', 'medieval', 'modern']) {
      const section = kind + variant + '.' + style + '.'
      gagLines(kind, variant, style).forEach((cue, i) => script(source.gags, section + (i + 1), cue))
    }
  }
}

const mapped = new Map()
for (const [module, cues] of Object.entries(source)) {
  console.log('# ' + module + ' ' + cues.size)
  if (listing) {
    for (const [id, row] of cues) console.log([id, ...row].join(' | '))
    continue
  }
  out.push('', '  // ' + module)
  const rows = read(module + '.ru').trim().split(/\n+/)
  const translations = new Map(rows.map(line => {
    const [id, ...text] = line.split('|').map(s => s.trim())
    return [id, text]
  }))
  assert.equal(translations.size, rows.length)
  assert.deepEqual(new Set(cues.keys()), new Set(translations.keys()))
  for (const [key, strings] of cues) {
    const row = translations.get(key)
    assert.equal(row.length, strings.length, key)
    strings.forEach((en, i) => {
      const ru = row[i]
      assert.match(ru, /[а-яё]/iu, en)
      assert.doesNotMatch(ru, /[a-z]|\s{2,}|\s[,.!?…]|\.{2}/iu, en)
      if (existing[en]) assert.equal(existing[en], ru)
      if (mapped.has(en)) {
        assert.equal(mapped.get(en), ru, en)
        return
      }
      assert.ok(!(en in labelsRu))
      mapped.set(en, ru)
      out.push('  ' + JSON.stringify(en) + ': ' + JSON.stringify(ru) + ',')
    })
  }
}
if (!listing) {
  const expected = [...out, '}', ''].join('\n')
  if (writing) fs.writeFileSync(file('index.ts'), expected)
  assert.equal(read('index.ts'), expected)
  const { libraryRu } = await import('./index.ts')
  assert.deepEqual(libraryRu, { ...labelsRu, ...Object.fromEntries(mapped) })
  console.log(mapped.size, 'unique titles and dialogue,', Object.keys(labelsRu).length, 'names and billing labels')
}
