// --list prints the source rows. --write regenerates index.ts.
// With no flag the command compares the checked-in dictionary with the rehearsal tables.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
import { namesRu } from '../ru-classic/names.ts'
import { productionFor } from '../eras/index.ts'

export async function auditEra(era, profile, directory, existing) {
  const file = name => new URL(name, directory)
  const read = name => fs.readFileSync(file(name), 'utf8')
  const listing = process.argv.includes('--list')
  const writing = process.argv.includes('--write')
  const show = productionFor(era)
  const language = new Set()
  function flag(section) {
    if (!section || typeof section !== 'object') return
    if ('line' in section) {
      if (section.language) {
        language.add(section.line)
        if (section.reply) language.add(section.reply)
      }
      return
    }
    Object.values(section).forEach(flag)
  }
  flag([show.book, show.captures, show.flirt])

  const all = new Map()
  const shared = new Set()
  const out = ["import { namesRu } from '../ru-classic/names'", '', `export const ${era}Ru: Record<string, string> = {`, '  ...namesRu,']
  const stringsIn = node => {
    if (ts.isStringLiteral(node)) return [node.text]
    const text = []
    ts.forEachChild(node, child => { text.push(...stringsIn(child)) })
    return text
  }

  for (const module of [profile, era, era + '-captures']) {
    const tree = ts.createSourceFile(module + '.ts', read('../eras/' + module + '.ts'), ts.ScriptTarget.Latest, true)
    const rows = new Map()
    function add(key, node) {
      const text = stringsIn(node)
      if (text.some(line => language.has(line))) key += '!'
      assert.ok(text.length > 0 && !rows.has(key), key)
      rows.set(key, text)
    }
    function walk(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
      if (ts.isCallExpression(node)) {
        const fn = node.expression.getText(tree)
        if (fn === 'part') return add(node.parent.name.getText(tree), node)
        if (fn === 'dub') {
          const path = node.arguments[0].getText(tree).replace(/^b\./, '').replace(/^c\./, '').replace(/^f\./, 'flirt.').replace(/!$/, '')
          for (const property of node.arguments[1].properties) add(path + '.' + property.name.getText(tree), property.initializer)
          return
        }
      }
      if (ts.isArrayLiteralExpression(node)) {
        return add(node.parent.parent.parent.name.getText(tree) + '.' + node.parent.name.getText(tree), node)
      }
      if (ts.isStringLiteralLike(node)) throw new Error('Unassigned string ' + node.text)
      ts.forEachChild(node, walk)
    }
    walk(tree)
    if (listing) {
      console.log('# ' + module, rows.size, 'rows')
      for (const [key, source] of rows) console.log(key, ...source.map(line => '| ' + line + (existing[line] ? ' → ' + existing[line] : '')))
      continue
    }
    const lines = read(module + '.ru').trim().split(/\n+/)
    const translated = new Map(lines.map(row => {
      const [id, ...parts] = row.split('|').map(s => s.trim())
      return [id, parts]
    }))
    assert.equal(lines.length, translated.size)
    assert.deepEqual(new Set(translated.keys()), new Set(rows.keys()))
    out.push('', '  // ' + module)
    for (const [key, source] of rows) {
      const ru = translated.get(key)
      assert.equal(ru.length, source.length, key)
      source.forEach((en, i) => {
        const text = ru[i] === '=' ? existing[en] : ru[i]
        assert.ok(text && /[а-яё]/i.test(text) && !/[a-z]/i.test(text), en + ' → ' + text)
        assert.ok(!all.has(en))
        if (existing[en]) {
          assert.equal(existing[en], text)
          shared.add(en)
        }
        all.set(en, text)
        out.push('  ' + JSON.stringify(en) + ': ' + JSON.stringify(text) + ',')
      })
    }
  }
  if (!listing) {
    const expected = [...out, '}', ''].join('\n')
    if (writing) fs.writeFileSync(file('index.ts'), expected)
    assert.equal(read('index.ts'), expected)
    const { [era + 'Ru']: catalog } = await import(file('index.ts'))
    assert.deepEqual(new Set(Object.keys(catalog)), new Set([...all.keys(), ...Object.keys(namesRu)]))
    console.log(all.size, 'source lines,', shared.size, 'shared with earlier catalogues,', Object.keys(namesRu).length, 'names')
  }
}
