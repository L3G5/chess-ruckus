import assert from 'node:assert/strict'
import test from 'node:test'
import type { Role } from '../choreography/model'
import { productionFor } from '../eras'
import { encoreScripts } from '../encore-writing'
import { classicRu } from '../ru-classic'
import { interludes } from './index'

const moves = ['p','n','b','r','q','k'] as const
const pairs = moves.flatMap(a => moves.slice(0,-1).map(b => a + b))
const items = Object.entries(interludes)
const rows = items.flatMap(([,scene]) => [...scene.lines] as Row[])
const allLines = rows.flatMap(([,a,b,c,d]) => [a,b,c,d])
const key = (s:string) => s.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')

type Row = readonly [0|1,string,string,string,string]
type Scene = {title:readonly [string,string],lines:readonly [Row,Row,Row]}

test('each legal pairing has a title and three exchanges', () => {
  const table:Record<`${Role}${Exclude<Role,'k'>}`,Scene> = interludes
  assert.deepEqual(Object.keys(table).sort(), pairs.sort())
  for (const [pair,{title,lines}] of items) {
    assert.equal(title.length,2)
    assert.equal(lines.length,3)
    for (const name of title) assert.ok(name.length<=28 && name===name.trim(),pair)
    for (const row of lines) {
      assert.equal(row.length,5)
      assert.ok([0,1].includes(row[0]))
      for (const i of [1,2]) {
        const a=String(row[i]), b=String(row[i+2])
        assert.ok(a.length+b.length<=72, pair)
        for (const speech of [a,b]) {
          assert.match(speech,i===1?/[А-Яа-яёЁ]/:/[A-Za-z]/)
          assert.doesNotMatch(speech,i===1?/[A-Za-z]/:/[А-Яа-яёЁ]/)
          assert.ok(speech.length<=42 && speech===speech.trim(),speech)
          assert.doesNotMatch(speech,/\s\s|[\r\n]/)
        }
      }
    }
  }
  assert.equal(allLines.length,360)
})

test('clean dialogue in both languages', () => {
  for (const line of allLines) {
    assert.doesNotMatch(line,/\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i)
    assert.doesNotMatch(line,/хуй|пизд|бляд|ёб[ау]|говн|сука|дерьм/iu)
  }
})

test('new lines and titles are distinct across the two casts and prior captures', () => {
  const used=new Set<string>()
  function collect(v:unknown) {
    if (typeof v==='string') used.add(key(v))
    else if(v && typeof v==='object') Object.values(v).forEach(collect)
  }
  collect([Object.keys(classicRu),classicRu,encoreScripts])
  for (const style of ['court','festival','medieval','modern'] as const) {
    const show=productionFor(style)
    collect([show.captures,show.book,show.flirt])
  }
  for (const line of allLines) {
    assert.ok(!used.has(key(line)),line)
    used.add(key(line))
  }
  const names=items.flatMap(([,scene])=>scene.title.map(key))
  assert.equal(new Set(names).size,names.length)
})
