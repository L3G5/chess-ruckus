import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults } from '../../src/game/options'
import { translations } from '../../src/i18n'
import { availableClips, scriptsFor } from '../../src/library/catalogue'
import { productionFor } from '../eras'
import { dialogue, registerLines } from '../russian-comedy/dialogue'
import { towers } from './towers'

const entries = Object.entries(towers)
const pages = Object.values(towers).flat()
const keys = (s:string) => s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')
const local:Record<string,string> = {}
registerLines(local,pages)

test('Second captures give both partners the first word and keep the same voices in both languages', t => {
  assert.deepEqual(Object.keys(towers),['bp','bn','bb','br','bq','rp','rn','rb','rr','rq'])
  assert.equal(Object.keys(local).length,80)
  for(const [pair,page] of entries){
    assert.equal(page.length,4)
    assert.equal(new Set(page.map(row=>row[0])).size,2,pair)
    for(const row of page){
      const [lead,a,b,c,d] = row
      assert.deepEqual(dialogue(row),{lead:lead?'other':'actor',line:b,reply:d})
      assert.equal(local[b],a)
      assert.equal(local[d],c)
    }
  }
  const widths = [Object.values(local),Object.keys(local)]
  for(const [i,lines] of widths.entries()){
    const lengths = lines.map(x=>x.length)
    t.diagnostic([i?'EN':'RU',Math.min(...lengths),Math.max(...lengths),lines.length+' lines'].join(' '))
    for(const line of lines){
      assert.equal(line, line.normalize('NFC'))
      assert.match(line,i?/^[A-Z].*[.!?…]$/u:/^[А-ЯЁ].*[.!?…]$/u)
      assert.doesNotMatch(line, /[:;']|\s{2}|\.{2}|[\r\n\t]/)
      assert.doesNotMatch(line,i?/[а-яё]/iu:/[a-z]/i)
      assert.doesNotMatch(line,/ч[её]рт|дерьм|блин|хрен|бляд|пизд|хуй|говн|сука|ёб[ау]/iu)
      assert.doesNotMatch(line,/\b(hell|damn|bastard|pissed|screwed|bloody|ass|arse|bitch|\w*shit\w*|fuck\w*)\b/i)
      assert.ok(line.length<=38,line)
    }
  }
})

test('No collision with either language of another entry, a clip title or a script', t => {
  const accepted = new Map<string,string>()
  const all = new Map<string,string>()
  const collect = (v:unknown) => {
    if(typeof v==='string')all.set(keys(v),v)
    else if(v&&typeof v==='object')Object.values(v).forEach(collect)
  }
  for(const [en,ru] of Object.entries(translations)){
    if(Object.hasOwn(local,en)){
      assert.equal(local[en],ru)
      accepted.set(en,ru)
    }else collect([en,ru])
  }
  assert.ok(accepted.size===0||accepted.size===80)
  let others=0
  for(const style of ['court','festival','medieval','modern'] as const){
    const opts={...defaults(),style,language:true,cheeky:true,antics:true}
    const show=productionFor(style)
    collect([show.captures,show.flirt,show.book])
    for(const clip of availableClips(opts)){
      collect(clip.name)
      for(const script of scriptsFor(clip,opts)){
        if(accepted.has(script.line)&&entries.some(([pair,page])=>
          clip.id===pair[0]+'x'+pair[1]+'-encore' &&
          page.some(row=>row[2]===script.line&&row[4]===script.reply)))continue
        collect(script)
        others++
      }
    }
  }
  t.diagnostic(Object.keys(translations).length+' translation entries, '+accepted.size+' ours, '+others+' other script appearances')
  for(const [en,ru] of Object.entries(local)){
    for(const line of [en,ru]){
      const normalized = keys(line)
      assert.ok(!all.has(normalized),line+' repeats '+all.get(normalized))
      all.set(normalized,line)
    }
  }
})
