import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults } from '../../src/game/options'
import { ru } from '../../src/i18n'
import { availableClips, catalogue, groups } from '../../src/library/catalogue'
import { billing, findClips } from '../../src/library/find'
import { moveWords } from './index'

const silent={...defaults(),frequency:'off'} as const
const clips=availableClips(silent)
const ids=(query:string)=>findClips(clips,query,silent).map(result=>result.clip.id)

test('visual cues belong to real clips and add to the printed words in either language',()=>{
  const all=catalogue(true)
  const expected=all.filter(c=>c.group==='moves'||(c.group==='captures'&&!c.flirt))
  assert.equal(expected.length,72+3*30)
  for(const c of expected)assert.ok(moveWords[c.id],c.id)

  const fold=(text:string)=>text.toLowerCase().replace(/ё/g,'е')
  for(const [id,text] of Object.entries(moveWords)){
    const clip=all.find(c=>c.id===id)
    assert.ok(clip,id)
    const printed=[clip.name,groups[clip.group],billing(clip)].flatMap(s=>[s,ru(s)]).map(fold)
    const words=fold(text).split(' ')
    assert.equal(new Set(words).size,words.length,id)
    for(const word of words){
      assert.match(word,/^[а-яa-z]+$/,id)
      assert.ok(!printed.some(s=>s.includes(word)),id+' repeats '+word)
      assert.equal(findClips([clip],word,{...silent,cheeky:true})[0]?.clip,clip,id+' '+word)
    }
  }
})

test('a remembered pawn prop or action finds its own move without dialogue',()=>{
  const searches={
    p4:['рупор','пешка с мегафоном','кричит себе в ухо','pawn with a megaphone','bullhorn'],
    p5:['пешка в балетной пачке','бант на голове','пешка танцует','pawn in a tutu','dancing pawn'],
    p8:['гиря','две гири','пешка с гирями','kettlebell','pawn with kettlebells'],
    p11:['створки','двери лифта','пешка с дверями','elevator doors','pawn with arrows'],
  }
  for(const [id,queries] of Object.entries(searches)){
    for(const q of queries)assert.deepEqual(ids(q),[id],q)
  }
})

test('search separates similar takes, pairs, and the two actors wearing sunglasses',()=>{
  for(const [query,id] of [
    ['пешка в очках','p10'],['king sunglasses','k4'],['конь с бокалом','n0'],
    ['knight cork foam','n10'],['bottle barrel roll','n11'],['слон с флажками','b9'],
    ['ладья с уровнем','r10'],['queen with flowers bow','q2'],['пешка даёт пять','pxp'],
    ['knight clink','nxn'],['слон с микрофоном','bxp'],['queen petal swoon','qxp'],
    ['слон гипноз','bxn-encore'],['queen clapperboard','qxb-encore'],['ложки','nxn-story'],
    ['rook with a baby','rxq-story'],['маска вратаря','slap-keeper'],['sock puppet','mock-puppet'],
  ]){
    assert.deepEqual(ids(query),[id],query)
  }
  assert.deepEqual(ids('барабанная дробь'),['mock-drum','n8'])
  assert.deepEqual(ids('конь с бутылкой'),['n10','n11'])
  assert.deepEqual(ids('ферзь с цветами'),['q2','qxp'])
  assert.ok(!ids('мат').includes('kxq-story'))
  assert.deepEqual(ids('middle finger'),[])
  const enabled={...silent,cheeky:true}
  assert.deepEqual(findClips(availableClips(enabled),'средний палец',enabled).map(x=>x.clip.id),['rude'])
})

test('look up an actor by the object and what happened to it',()=>{
  for(const [id,...queries] of [
    ['n1','конь на лыжах','лошадка на лыжах','skiing knight','horse on skis'],
    ['n6','конь с дудкой','конь с язычком','knight with a party blower'],
    ['n8','конь с барабаном','конь барабанная дробь','snare drum'],
    ['n9','конь с флюгером','лошадь с петухом','knight with a rooster','horse with a weather vane'],
    ['b2','слон с трубой','слон со слуховой трубкой','bishop with an ear trumpet'],
    ['b3','крутит нимб на пальце','нимб','bishop spinning a halo'],
    ['b8','слон с варежками','слон в варежках','bishop in mittens'],
    ['b11','слон с памятником','памятник себе','bishop with a gold statue'],
    ['r0','подъемник','ладья на домкрате','rook on a scissor jack'],
    ['r2','ладья с кирпичами','каменщик','rook with bricks'],
    ['r6','ладья и асфальт','наматывает полосу','steamroller'],
    ['r8','красный крестик','зеленая галочка','rook with a red cross','rook green check'],
    ['q0','королева с масками','ферзь и комедия','queen with masks'],
    ['q4','ферзь с попкорном','ведёрки','queen with popcorn'],
    ['q1','ферзь с шалью','королева с платочком','queen with a silk scarf'],
    ['k2','король с орденами','король с медалями','king with medals'],
    ['k5','король с валенком','король в валенках','king with a felt boot'],
    ['k7','король с компасом','стрелка компаса','king with a compass'],
    ['k10','король с зонтом','выворачивает зонт наизнанку','king with an umbrella'],
    ['q11','ферзь на балалайке','королева с балалайкой','queen with strings'],
  ])for(const query of queries)assert.deepEqual(ids(query),[id],query)
})
