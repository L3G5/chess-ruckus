import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults} from '../../src/game/options'
import {translations} from '../../src/i18n'
import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {productionFor} from '../eras'
import {pairReadings} from '../russian-comedy/pairs'
import {six} from './six'

const styles=['court','festival','medieval','modern'] as const
const code=(line:string)=>line.toLowerCase().normalize('NFC').replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')
const rows=Object.values(six).flat()

test('six exchanges per pairing, clean and compact in both languages',()=>{
  assert.deepEqual(Object.keys(six).sort(),['bp','nn','pp','pq','qp','rp'])
  for(const page of Object.values(six)){
    assert.equal(page.length,6)
    assert.equal(new Set(page.map(row=>row[0])).size,2)
    for(const row of page){
      assert.equal(row.length,5)
      const [lead,a,b,c,d]=row
      assert.ok(lead===0||lead===1)
      assert.ok(a.length+c.length<=68&&b.length+d.length<=68,a)
      for(const [ru,en] of [[a,b],[c,d]]){
        assert.ok(ru.length<=42&&en.length<=44,en)
        assert.match(ru,/[а-яё]/iu)
        assert.doesNotMatch(ru,/[a-z]/i)
        assert.match(en,/[A-Za-z]/)
        assert.doesNotMatch(en,/[а-яё]/iu)
        assert.doesNotMatch(ru,/ч[её]рт|дерьм|блин|хрен|бляд|пизд|хуй|говн|сука|ёб[ау]/iu)
        assert.doesNotMatch(en,/\b(damn|hell|fuck\w*|\w*shit\w*|bloody|arse|ass|bitch|bastard)\b/i)
        for(const value of [ru,en])assert.doesNotMatch(value,/^\s|\s$|\s{2}|[\r\n]/)
      }
    }
  }
})

test('distinct from the existing dictionary and scripts in all four sets',t=>{
  const used=new Set<string>()
  const registered=new Set<string>()
  // Once a page is registered it also appears in the translation inventory.
  for(const style of styles)for(const key of Object.keys(six)){
    for(const cue of pairReadings(key,style)){
      if(cue.reply&&rows.some(([, ,a, ,b])=>a===cue.line&&b===cue.reply)){
        registered.add(cue.line)
        registered.add(cue.reply)
      }
    }
  }
  for(const [en,ru] of Object.entries(translations)){
    if(!registered.has(en)){
      used.add(code(en))
      used.add(code(ru))
    }
  }
  const collect=(v:unknown)=>{
    if(typeof v==='string')used.add(code(v))
    if(v&&typeof v==='object')Object.values(v).forEach(collect)
  }
  let scripts=0
  for(const style of styles){
    const opts={...defaults(),style,language:true,cheeky:true,antics:true}
    const {book,captures,flirt}=productionFor(style)
    collect([book,captures,flirt])
    for(const clip of availableClips(opts)){
      collect(clip.name)
      for(const script of scriptsFor(clip,opts)){
        if(registered.has(script.line)&&clip.id.length===3&&clip.role+clip.partner in six)continue
        collect(script)
        scripts++
      }
    }
  }
  t.diagnostic(`${Object.keys(translations).length} translations, ${scripts} script appearances`)
  const seen=new Set<string>()
  for(const [,a,b,c,d] of rows){
    for(const line of [a,b,c,d]){
      assert.ok(!used.has(code(line)),line)
      seen.add(code(line))
    }
  }
  assert.equal(seen.size,144)
})
