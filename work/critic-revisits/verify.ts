import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {uiRu} from '../../src/i18n/interface'
import {roomRu} from '../../src/i18n/rooms'
import {anecdotes} from '../anekdot'
import {afterDark} from '../ru-after-dark'
import {interludes} from '../ru-captures'
import {classicRu} from '../ru-classic'
import {finales} from '../ru-finales'
import {libraryRu} from '../ru-library'
import {medievalRu} from '../ru-medieval'
import {modernRu} from '../ru-modern'
import {courtParts} from '../ru-personal-court'
import {medievalParts} from '../ru-personal-medieval'
import {modernParts} from '../ru-personal-modern'
import {personalTitles} from '../ru-personal-titles'
import {serials} from '../ru-serials'
import {street} from '../ru-street'
import {trios} from '../ru-trios'
import {specials} from '../ru-variants'
import {liveBits,liveSequence,titles,schedule,type Situation} from '../russian-comedy/stories'
import {courierBits} from '../ru-couriers'
const file=(name:string)=>new URL(name,import.meta.url)
const norm=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]/gu,'')
const seen=new Set<string>()
function walk(x:unknown) {
  if(typeof x==='string') seen.add(norm(x))
  else if(x&&typeof x==='object')Object.values(x).forEach(walk)
}
walk([anecdotes,afterDark,interludes,finales,serials,street,trios,specials,courtParts,medievalParts,
  modernParts,personalTitles,titles])
for(const dict of [uiRu,roomRu,classicRu,libraryRu,medievalRu,modernRu])walk(Object.entries(dict))
const fixed=new Set(seen)
const edits=readFileSync(file('edits.tsv'),'utf8').trim().split('\n').slice(1).map(line=>{
  const [priority,situation,which,part,lang,text]=line.split('\t')
  const key=situation as Situation
  const n=+which-1, i=+part-1, column=lang as 'ru'|'en'
  const old=liveSequence(key,n).beats[i][column]
  assert.ok(text.length<=30,text)
  assert.match(text,lang==='ru'?/[а-яё]/iu:/[a-z]/iu)
  assert.doesNotMatch(text,lang==='ru'?/[a-z]/iu:/[а-яё]/iu)
  assert.doesNotMatch(text,/ч[её]рт|хрен|задниц|дерьм|бляд|говн|сука|\b(?:black|white|damn|ass|arse|hell|bastard|bloody|\w*shit\w*|fuck\w*)\b/iu)
  return {priority,key,n,i,column,text,old}
})
let applied=0, maxChars=0
const timings=['table\trow\told_lead_board_ms\told_reply_board_ms\tnew_lead_board_ms\tnew_reply_board_ms\told_theatre_ms\tnew_theatre_ms']
const board=(b:{ru:string,en:string})=>1420+40*Math.max(10,b.ru.length,b.en.length)
for(const key of Object.keys(liveBits) as Situation[]) for(const n of liveBits[key].keys()){
  const sequence=liveSequence(key,n),before=sequence.beats,after=structuredClone(before)
  const pending=edits.filter(e=>e.key===key&&e.n===n)
  for(const e of pending) {
    after[e.i][e.column]=e.text
    applied++
  }
  for(const beat of after) {
    walk([beat.ru,beat.en])
    if(key==='deliver'||Object.hasOwn(courierBits,key)) {
      maxChars=Math.max(maxChars,beat.ru.length,beat.en.length)
      if(beat.ru.length>30||beat.en.length>30)console.log('original line still long',key,n+1,beat.ru,beat.en)
    }
  }
  if(key==='deliver'||Object.hasOwn(courierBits,key)){
    const changed=schedule(after.map(b=>[b.speaker,b.ru,b.en]))
    timings.push([key,n+1,...before.map(board),...after.map(board),sequence.duration,changed.duration].join('\t'))
  }
}
assert.equal(applied,edits.length)
assert.equal(timings.length,113)
const unique=new Map<string,number>()
function scan(x:unknown){
  if(typeof x==='string')unique.set(norm(x),(unique.get(norm(x))||0)+1)
  else if(x&&typeof x==='object')Object.values(x).forEach(scan)
}
scan(liveBits)
for(const e of edits){
  assert.ok(seen.has(norm(e.text)))
  assert.ok(!fixed.has(norm(e.text)),e.text)
  if(e.text===e.old)console.log('already present',e.key,e.n+1,e.text)
  assert.ok((unique.get(norm(e.text))||0)<=(norm(e.text)===norm(e.old)?1:0),e.text)
}
assert.equal(new Set(edits.map(e=>norm(e.text))).size,edits.length)
console.log('Edits',edits.length,'max replacement length',Math.max(...edits.map(e=>e.text.length)),'max resulting length',maxChars,'cases',timings.length-1)
writeFileSync(file('timing.tsv'),timings.join('\n')+'\n')
