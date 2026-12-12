import assert from 'node:assert/strict'
import { afterDark } from '../ru-after-dark'
import { interludes } from '../ru-captures'
import { suggestions } from './suggestions'
import { anecdotes } from '../anekdot'
import { classicRu } from '../ru-classic'
import { finales } from '../ru-finales'
import { libraryRu } from '../ru-library'
import { liveBits } from '../ru-live'
import { medievalRu } from '../ru-medieval'
import { modernRu } from '../ru-modern'
import { serials } from '../ru-serials'
import { trios } from '../ru-trios'
import { productionFor } from '../eras'
import { encoreScripts } from '../encore-writing'

type Take = readonly [0 | 1, string, string, string, string]
type Scene = Record<'language' | 'cheeky', Take>
type Pair = keyof typeof interludes
const alternatives: Partial<Record<Pair, Partial<Scene>>> = suggestions
const used = new Set<string>()
const norm = (value: string) => value.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]/gu, '')
function add(book: unknown) {
  if (typeof book === 'string') used.add(norm(book))
  else if (book && typeof book === 'object') for (const [k,v] of Object.entries(book)) {
    used.add(norm(k))
    add(v)
  }
}
add([interludes, anecdotes, classicRu, finales, libraryRu, liveBits, medievalRu, modernRu, serials, trios, encoreScripts])
for (const style of ['court','festival','medieval','modern'] as const) {
  const {book,flirt,captures} = productionFor(style)
  add([book,flirt,captures])
}
const swears = [
  /(?<![а-яё])(?:блин|дерьм|засран|задниц|охрен|стерва|сволоч|хер|хрен|ч[её]рт|гр[её]бан|скотин|сука|говн|бляд|пизд|хуй)/iu,
  /\b(hell|damn|bastard|pissed|screw|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i
] as const
const initial=used.size
let n=0, max=0, total=0
for (const p of Object.keys(interludes) as Pair[]) {
  for (const kind of ['language','cheeky'] as const) {
    const candidate = alternatives[p]?.[kind]
    if (candidate) n++
    const [opens,...lines] = candidate ?? afterDark[p][kind]
    assert.ok(opens === 0 || opens === 1)
    for (const [index,line] of lines.entries()) {
      assert.ok(line.length <= 36 && line.trim() === line && !/\s{2}|[\r\n]/u.test(line), line)
      assert.match(line,index%2 ? /[a-z]/iu : /[а-яё]/iu)
      assert.doesNotMatch(line,index%2 ? /[а-яё]/iu : /[a-z]/iu)
      assert.ok(!used.has(norm(line)), 'Duplicate '+p+' '+kind+' '+line)
      used.add(norm(line))
      if (candidate) max = Math.max(max,line.length)
    }
    for (const i of [0,1] as const) {
      assert.equal(swears[i].test(lines[i] + ' ' + lines[i+2]), kind === 'language',p+' '+kind)
      if (candidate) total = Math.max(total, lines[i].length+lines[i+2].length)
    }
    if (candidate) console.log(p,kind,opens,...lines.map(x=>x.length))
  }
}
assert.equal(used.size-initial,240)
assert.equal(n,15)
console.log('Checked',n,'optional replacements at once,',used.size-initial,'distinct captions. Longest proposed line',max,'longest proposed exchange',total)
