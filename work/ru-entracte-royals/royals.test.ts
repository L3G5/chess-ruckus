import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults} from '../../src/game/options'
import {translations} from '../../src/i18n'
import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {productionFor} from '../eras'
import {pawns} from '../ru-entracte-pawns/pawns'
import {towers} from '../ru-entracte-towers/towers'
import {dialogue,registerLines} from '../russian-comedy/dialogue'
import {royals} from './royals'

const pages=Object.entries(royals)
const all=Object.values(royals).flat()
const local:Record<string,string>={}
registerLines(local,all)
const fold=(s:string)=>s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')

test('Every royal duet can open on either player. Captions fit in two turns.',t=>{
  assert.deepEqual(Object.keys(royals),['qp','qn','qb','qr','qq','kp','kn','kb','kr','kq'])
  assert.equal(Object.keys(local).length,80)
  const languages=[{max:0,pair:0,brief:0},{max:0,pair:0,brief:0}]
  for(const [key,page] of pages){
    assert.equal(page.length,4)
    assert.deepEqual(new Set(page.map(row=>row[0])),new Set([0,1]),key)
    for(const row of page){
      assert.equal(row.length,5)
      const [lead,a,b,c,d]=row
      assert.deepEqual(dialogue(row),{lead:lead?'other':'actor',line:b,reply:d})
      assert.equal(local[b],a)
      assert.equal(local[d],c)
      for(const [i,[first,second]] of [[a,c],[b,d]].entries()){
        const info=languages[i],total=first.length+second.length
        info.pair=Math.max(info.pair,total)
        assert.ok(total<=68,first+' / '+second)
        for(const s of [first,second]){
          assert.equal(s,s.normalize('NFC').trim())
          assert.doesNotMatch(s,/[\r\n\t:;']|\s{2}|\.\.\./u)
          assert.doesNotMatch(s,i?/[а-яё]/iu:/[a-z]/iu)
          assert.match(s,/^[А-ЯЁA-Z].*[.!?…]$/u)
          assert.doesNotMatch(s,/ч[её]рт|дерьм|блин|хрен|бляд|пизд|хуй|говн|сука|ёб[ау]/iu)
          assert.doesNotMatch(s,/\b(damn|hell|fuck\w*|\w*shit\w*|bloody|arse|ass|bitch|bastard)\b/i)
          assert.ok(s.length<=38,s)
          if(s.length<12||s.length>32)t.diagnostic(key+' '+s.length+' '+s)
          info.max=Math.max(info.max,s.length)
          if(s.length<30)info.brief++
        }
      }
    }
  }
  for(const [i,s] of languages.entries())t.diagnostic((i?'EN':'RU')+' • longest line '+s.max+', longest exchange '+s.pair+', under 30 '+s.brief+'/80')
})

test('Each English lookup and Russian caption is unique across all four casts and the other encores',t=>{
  const inventory=new Map<string,string>()
  const collect=(value:unknown)=>{
    if(typeof value==='string')inventory.set(fold(value),value)
    else if(value&&typeof value==='object')Object.values(value).forEach(collect)
  }
  collect([pawns,towers])
  const registered=new Set<string>()
  let others=0
  for(const style of ['court','festival','medieval','modern'] as const){
    const options={...defaults(),style,language:true,cheeky:true,antics:true}
    const {book,captures,flirt}=productionFor(style)
    collect([book,captures,flirt])
    for(const clip of availableClips(options)){
      collect(clip.name)
      const page=pages.find(([key])=>clip.id===key[0]+'x'+key[1]+'-encore')?.[1]
      for(const script of scriptsFor(clip,options)){
        const row=page?.find(([, ,line,,reply])=>line===script.line&&reply===script.reply)
        if(row){
          assert.equal(script.lead,row[0]?'other':'actor')
          registered.add(row[2])
          registered.add(row[4])
        }else{
          collect(script)
          others++
        }
      }
    }
  }
  for(const [key,value] of Object.entries(translations)){
    if(!registered.has(key))collect([key,value])
  }
  for(const key of registered)assert.equal(translations[key],local[key])
  const duplicates=[]
  for(const line of Object.entries(local).flat()){
    const other=inventory.get(fold(line))
    if(other)duplicates.push([line,other])
    collect(line)
  }
  t.diagnostic(Object.keys(translations).length+' translations including '+registered.size+' royal lines and '+others+' other script appearances')
  assert.deepEqual(duplicates,[])
})
