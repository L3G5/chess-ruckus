// node --import tsx work/critic-russian/check.mjs [--write]
// The only generated file is alternates.ts in this directory.
import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {anecdotes} from '../anekdot/index.ts'
import {interludes} from '../ru-captures/index.ts'
import {liveBits} from '../ru-live/index.ts'
import {classicRu} from '../ru-classic/index.ts'
import {modernRu} from '../ru-modern/index.ts'
import {medievalRu} from '../ru-medieval/index.ts'
import {libraryRu} from '../ru-library/index.ts'

const local = path => new URL(path, import.meta.url)
const read = path => readFileSync(local(path), 'utf8').trim().split(/\r?\n/)
function notes(lang) {
  const sections = {}
  let section
  for (const line of read('reading.' + lang)) {
    if (!line || line.startsWith('#')) continue
    if (line.startsWith('[')) {
      section = sections[line.slice(1, -1)] = {}
      continue
    }
    const [key, ...words] = line.split('|')
    assert.ok(!section[key], key)
    section[key] = words
  }
  return sections
}

const ru = notes('ru')
const en = notes('en')
const scenes = {anecdotes: structuredClone(Object.fromEntries(anecdotes.map(x=>[x.id,x]))), interludes: structuredClone(interludes)}
const output = ['// Zero-based suggestions. Match the entire tuple to the same cue in the indicated script.']
const budgets = {anecdotes:48, interludes:42, legacy:42}
const pairs = {legacy:68, interludes:72}
const originals = []
const norm = t => t.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/g,'')
const present = new Set([classicRu, modernRu, medievalRu, libraryRu].flatMap(dict=>Object.entries(dict).flat()).map(norm))
for(const [, ...line] of Object.values(liveBits).flat()) for (const word of line.slice(0,4)) present.add(norm(word))
const format = value => typeof value==='number' ? value : "'" + value.replaceAll("'", "\\'") + "'"
const strong = /хрен|ч[её]рт|задниц|сволоч|дерьм|бляд|сука|гр[её]бан|\b(ass|hell|shit|fuck|damn|bloody|arse|piss)\b/iu
const max = row => row.reduce((a,b)=>Math.max(a,b.length),0)
for (const key of Object.keys(ru)) {
  assert.deepEqual(Object.keys(ru[key]), Object.keys(en[key]))
  const excerpt = []
  let peak = [0,0]
  output.push('export const ' + key + 'Suggestions = {')
  for (const id of Object.keys(ru[key])) {
    const words = [ru[key][id],en[key][id]]
    for (const [lang, line] of words.entries()) {
      assert.equal(line.length, words[0].length, id)
      for (const s of line) {
        assert.ok(s.length <= budgets[key], [id,s,s.length].join(' '))
        assert.match(s, lang ? /[A-Za-z]/ : /[А-Яа-яёЁ]/u)
        assert.doesNotMatch(s, lang ? /[А-Яа-яёЁ]/u : /[A-Za-z]/)
        assert.doesNotMatch(s, strong)
        assert.equal(s.trim(),s)
        assert.doesNotMatch(s,/\s{2}/)
      }
      if (key in pairs && !id.includes('/cast/') && !id.includes('/retinue/')) assert.ok(line.join('').length <= pairs[key], [id,line.join('').length,line].join(' '))
      peak[lang] = Math.max(peak[lang],max(line))
    }
    const entries = words[0].flatMap((r,i)=>[r,words[1][i]])
    let tuple = entries
    if (key==='legacy') {
      const [folder, file, index] = id.split('/')
      const before = read('../' + folder + '/' + file + '.ru').find(row=>row.startsWith(index+'|'))
      assert.ok(before,id)
      const previous = before.split('|').slice(1)
      assert.equal(previous.length, words[0].length, id)
      for(const [i, line] of words[0].entries()) {
        if (line!==previous[i]) assert.ok(!present.has(norm(line)), id + ' repeats ' + line)
      }
    } else {
      const [scene, n] = id.split('.')
      const row = scenes[key][scene].lines[+n]
      if (key==='anecdotes') {
        for(const s of row.slice(2)) if (s.length>48) originals.push([id,s.length])
      }
      tuple = [...row.slice(0,key==='anecdotes'?2:1),...entries]
      assert.equal(tuple.length,row.length,id)
      scenes[key][scene].lines[+n] = tuple
    }
    excerpt.push('  ' + format(id) + ': [' + tuple.map(format).join(', ') + '],')
  }
  output.push(...excerpt, '} as const','')
  console.log(key, excerpt.length, 'suggested rows, maximum RU/EN', ...peak)
}
console.log('Source lines over 48 when checked:', originals)
const seen = new Set()
for (const [key,data] of Object.entries(scenes)) {
  let lengths=[[],[]], total=0
  for(const {lines} of Object.values(data)) for (const row of lines) {
    const body = row.slice(key==='anecdotes'?2:1)
    assert.equal(body.length,key==='anecdotes'?2:4)
    total++
    for (const [i,s] of body.entries()) {
      lengths[i%2].push(s)
      assert.ok(s.length<=budgets[key],s)
      if (s.length>10) assert.ok(!seen.has(norm(s)),s)
      if(key==='interludes') assert.ok(!present.has(norm(s)),s)
      seen.add(norm(s))
    }
  }
  console.log(key, 'after all edits', Object.keys(data).length, 'pieces of dialogue,', total, 'rows. Maximum RU/EN', ...lengths.map(max))
}
const generated = output.join('\n')
if(process.argv.includes('--write')) writeFileSync(local('alternates.ts'),generated)
assert.equal(readFileSync(local('alternates.ts'),'utf8'),generated)

const reviewed = read('stages.md').filter(row=>row.startsWith('| ') && !row.includes('Editorial call') && !row.includes('Pair and visual cue'))
const sketchIds = reviewed.filter(row=>row.split('|').length===5).map(row=>row.split('|')[1].trim())
const captureIds = reviewed.filter(row=>row.split('|').length===6).map(row=>row.split('|')[1].trim().split(',')[0])
assert.deepEqual(sketchIds, Object.keys(scenes.anecdotes))
assert.deepEqual(captureIds, Object.keys(scenes.interludes))
for (const file of ['VERDICT.md','stages.md','legacy.md']) {
  const links = read(file).join('\n').matchAll(/\]\(([^)]+)\)/g)
  for(const [, link] of links) read(link)
}
console.log('Stage notes cover every sketch and capture pair in order. Local links resolve.')
