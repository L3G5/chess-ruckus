import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults} from '../../src/game/options'
import {translations} from '../../src/i18n'
import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {productionFor} from '../eras'
import {dialogue,registerLines} from '../russian-comedy/dialogue'
import {pawns} from './pawns'

const pages=Object.entries(pawns)
const rows=Object.values(pawns).flat()
const fold=(s:string)=>s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')
const localized:Record<string,string>={}
registerLines(localized,rows)

test('Four clean encores for each pawn and knight matchup',t=>{
  assert.deepEqual(Object.keys(pawns),['pp','pn','pb','pr','pq','np','nn','nb','nr','nq'])
  assert.equal(Object.keys(localized).length,80)
  assert.equal(new Set(Object.values(localized)).size,80)
  for(const [pair,page] of pages){
    assert.equal(page.length,4,pair)
    assert.deepEqual(new Set(page.map(e=>e[0])),new Set([0,1]),pair)
  }
  const longest=[0,0],total=[0,0],underThirty=[0,0]
  for(const row of rows){
    assert.equal(row.length,5)
    const [lead,a,b,c,d]=row
    assert.deepEqual(dialogue(row),{lead:lead?'other':'actor',line:b,reply:d})
    assert.equal(localized[b],a)
    assert.equal(localized[d],c)
    for(const [lang,lines] of [[a,c],[b,d]].entries()){
      const n=lines[0].length+lines[1].length
      assert.ok(n<=68,lines.join(' / '))
      total[lang]=Math.max(total[lang],n)
      for(const s of lines){
        assert.ok(s.length<=38,s)
        assert.equal(s,s.normalize('NFC'))
        assert.match(s,/^[А-ЯЁA-Z].*[.!?…]$/u)
        assert.doesNotMatch(s,/\s{2}|[\r\n\t:;']|\.\.\./u)
        assert.doesNotMatch(s,lang?/[а-яё]/iu:/[a-z]/iu)
        assert.doesNotMatch(s,/ч[её]рт|дерьм|блин|хрен|бляд|пизд|хуй|говн|сука|ёб[ау]/iu)
        assert.doesNotMatch(s,/\b(damn|hell|fuck\w*|\w*shit\w*|bloody|arse|ass|bitch|bastard)\b/i)
        longest[lang]=Math.max(longest[lang],s.length)
        if(s.length<30)underThirty[lang]++
        if(s.length>32||s.length<12)t.diagnostic(s.length+' '+s)
      }
    }
  }
  t.diagnostic('Longest lines RU/EN '+longest.join('/')+', longest pairs '+total.join('/')+', lines under 30 '+underThirty.join('/'))
})

test('New dialogue stays distinct from all game scripts and translations',t=>{
  const inventory=new Map<string,string>()
  const collect=(s:unknown)=>{
    if(typeof s==='string')inventory.set(fold(s),s)
    else if(s&&typeof s==='object')Object.values(s).forEach(collect)
  }
  let scripts=0
  const inGame=new Set<string>()
  for(const style of ['court','festival','medieval','modern'] as const){
    const {book,captures,flirt}=productionFor(style)
    collect([book,captures,flirt])
    const opts={...defaults(),style,language:true,cheeky:true,antics:true}
    for(const clip of availableClips(opts)){
      collect([clip.name,clip.name.split(' · '),translations[clip.name]?.split(' · ')])
      for(const s of scriptsFor(clip,opts)){
        const match=pages.find(([pair])=>clip.id===pair[0]+'x'+pair[1]+'-encore')
        const own=match?.[1].find(row=>row[2]===s.line&&row[4]===s.reply)
        if(own){
          assert.equal(s.lead,own[0]?'other':'actor')
          inGame.add(own[2])
          inGame.add(own[4])
        }else{
          collect(s)
          scripts++
        }
      }
    }
  }
  for(const [en,ru] of Object.entries(translations)){
    if(!inGame.has(en))collect([en,ru])
  }
  for(const en of inGame)assert.equal(translations[en],localized[en])
  const repeats:string[]=[]
  for(const line of Object.entries(localized).flat()){
    const prev=inventory.get(fold(line))
    if(prev)repeats.push(line+' overlaps '+prev)
    collect(line)
  }
  t.diagnostic(Object.keys(translations).length+' translations, '+inGame.size+' already installed from these pages, '+scripts+' other script appearances')
  assert.deepEqual(repeats,[])
})
