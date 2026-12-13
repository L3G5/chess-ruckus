import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults} from '../../src/game/options'
import {translations} from '../../src/i18n'
import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {createPosition,type Role} from '../chess'
import {productionFor} from '../eras'
import {personalLine} from '../foley/speech'
import {first} from '../ru-pair-lines/first'
import {Director} from '../writers-room'
import {house,royal} from './balcony'

const pages={...house,...royal}
const pairs=Object.entries(pages)
const rows=Object.values(pages).flat()
const casts=['court','festival','medieval','modern'] as const
const fold=(s:string)=>s.normalize('NFC').toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')

test('Ten pages each give both pieces a turn to open',t=>{
  assert.deepEqual(Object.keys(house),['bq','rn','rb','rq','qb','qr'])
  assert.deepEqual(Object.keys(royal),['kp','kn','kb','kr'])
  for(const [key,page] of pairs){
    assert.equal(page.length,6,key)
    assert.deepEqual(new Set(page.map(row=>row[0])),new Set([0,1]),key)
  }
  const widths=[0,0], totals=[0,0], brief=[0,0]
  for(const row of rows){
    assert.equal(row.length,5)
    const [,a,b,c,d]=row
    const columns=[[a,c],[b,d]]
    for(const [i,lines] of columns.entries()){
      const n=lines[0].length+lines[1].length
      totals[i]=Math.max(totals[i],n)
      assert.ok(n<=68,lines.join(' / '))
      for(const line of lines){
        if(line.length<30)brief[i]++
        widths[i]=Math.max(widths[i],line.length)
        assert.ok(line.length<=[42,44][i],line)
        assert.equal(line,line.normalize('NFC'))
        assert.match(line,/^[А-ЯЁA-Z].*[.!?…]$/u)
        assert.doesNotMatch(line,/^\s|\s$|\s{2}|[\r\n\t:;']|\.\.\./,line)
        if(!i){
          assert.match(line,/[а-яё]/iu)
          assert.doesNotMatch(line,/[a-z]/i)
          assert.doesNotMatch(line,/ч[её]рт|дерьм|блин|хрен|бляд|пизд|хуй|говн|сука|ёб[ау]/iu)
        }else{
          assert.match(line,/[a-z]/i)
          assert.doesNotMatch(line,/[а-яё]/iu)
          assert.doesNotMatch(line,/\b(damn|hell|fuck\w*|\w*shit\w*|bloody|arse|ass|bitch|bastard)\b/i)
        }
      }
    }
  }
  t.diagnostic('Longest line in RU and EN '+widths.join(' / ')+'. Longest exchange '+totals.join(' / '))
  t.diagnostic('Lines under 30 characters in RU and EN '+brief.join(' / '))
})

test('Both sides of every line stay unique across scripts, titles and translations',t=>{
  const seen=new Set<string>()
  const inventory=new Map<string,string>()
  const collect=(s:unknown)=>{
    if(typeof s==='string')inventory.set(fold(s),s)
    else if(s&&typeof s==='object')Object.values(s).forEach(collect)
  }
  const registered=new Map<string,string>()
  for(const [key,page] of pairs){
    if(Object.hasOwn(first,key)){
      assert.equal(Reflect.get(first,key),page)
      for(const [,a,b,c,d] of page){
        registered.set(b,a)
        registered.set(d,c)
      }
    }
  }
  for(const [en,ru] of Object.entries(translations)){
    if(registered.has(en))assert.equal(ru,registered.get(en))
    else collect([en,ru])
  }
  for(const [en,ru] of registered)assert.equal(translations[en],ru)
  let scripts=0
  for(const style of casts){
    const {book,captures,flirt}=productionFor(style)
    collect([book,captures,flirt])
    const opts={...defaults(),style,language:true,cheeky:true,antics:true}
    for(const clip of availableClips(opts)){
      collect(clip.name)
      for(const s of scriptsFor(clip,opts)){
        if(registered.has(s.line)&&pairs.some(([key,page])=>clip.id===key[0]+'x'+key[1]&&page.some(row=>row[2]===s.line&&row[4]===s.reply)))continue
        collect(s)
        scripts++
      }
    }
  }
  t.diagnostic(Object.keys(translations).length+' translations including '+registered.size+' already registered for this set, '+scripts+' other script appearances')
  for(const [,a,b,c,d] of rows){
    for(const line of [a,b,c,d]){
      const key=fold(line)
      assert.ok(!seen.has(key),line)
      assert.ok(!inventory.has(key),line+' overlaps '+inventory.get(key))
      seen.add(key)
    }
  }
  assert.equal(seen.size,240)
})

test('All performers on both boards have a voice, including each promoted pawn',t=>{
  const initial=['A','B'].map(id=>createPosition('bughouse',518,id))
  const newRoles=['n','b','r','q'] as const
  const spokenRoles=new Set(Object.keys(pages).join(''))
  let count=0,promotions=0
  for(const style of casts){
    const director=new Director(initial,()=>0,style)
    const names=new Set<string>()
    for(const board of initial)for(const piece of board.board){
      if(!piece)continue
      const name=director.actor(piece).name
      names.add(name)
      const voice=(role:Role)=>{
        assert.ok(spokenRoles.has(role))
        const sounds=personalLine(role,name)
        assert.ok(sounds?.length,name+' as '+role)
        return sounds
      }
      const signature=voice(piece.role)
      count++
      if(piece.role!=='p')continue
      for(const role of newRoles){
        assert.equal(director.actor({...piece,role,promoted:true}).name,name)
        const part=voice(role)
        assert.deepEqual(part[0],signature[0])
        assert.equal(part.at(-1)?.[0],{n:'hic',b:'whisper',r:'grunt',q:'aria'}[role])
        promotions++
      }
    }
    assert.equal(names.size,64,style)
  }
  t.diagnostic(count+' starting voices and '+promotions+' promoted roles tested across four sets')
})
