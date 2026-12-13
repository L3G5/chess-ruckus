import {ordinaryMoves} from '../../tests/expected'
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
  assert.equal(expected.length,ordinaryMoves+3*30)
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
    p4:['пешка с мегафоном','кричит себе в ухо','pawn with a megaphone','bullhorn'],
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
    ['pawn payslip','pxp-encore'],['расчётный листок','pxp-encore'],
    ['velvet rope','pxp-story'],['пешка без очереди','pxp-story'],
    ['штампом пропуск','rxp'],['pawn checkmark','rxp'],['king flying saddle','kxn'],
    ['пешка в очках','p10'],['king sunglasses','k4'],['конь с бокалом','n0'],
    ['knight cork foam','n10'],['bottle barrel roll','n11'],['слон с флажками','b9'],
    ['ладья с уровнем ходы','r10'],['queen with flowers bow','q2'],['пешка даёт пять','pxp'],
    ['knight clink','nxn'],['ферзь с микрофоном','bxq'],['queen petal swoon','qxp'],
    ['слон гипноз','bxn-encore'],['queen clapperboard','qxb-encore'],['ложки','nxn-story'],
    ['stork map','r13'],['маска вратаря','slap-keeper'],['sock puppet','mock-puppet'],
  ]){
    assert.deepEqual(ids(query),[id],query)
  }
  assert.deepEqual(ids('rook with a baby'),['r13','rxq-story'])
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
    ['b2','слон с трубой','слон трубка пол','bishop trumpet floor'],
    ['b3','крутит нимб на пальце','bishop spinning a halo'],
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

test('a prop shared by a solo and a capture has both results, and the action distinguishes them',()=>{
  for(const [q,expected] of [
    ['слон с микрофоном',['bxp','bxq']],['рупор',['p4','bxb']],['слон со слуховой трубкой',['b2','bxb']],
    ['bishop with an ear trumpet',['b2','bxb']],['нимб',['b3','nxb']],
    ['ладья с уровнем',['r10','rxr']],['слон с нимбом',['nxb','b3']],
    ['конь с нимбом',['nxb']],['инспектор уровень',['rxr']],['слон с фонендоскопом',['bxr']],
    ['ферзь в прожекторе',['qxq']],['driving lesson',['pxn']],['ear trumpet gossip',['bxb']],
  ] as const)assert.deepEqual(ids(q),expected,q)
})

test('describe either actor or two of a kind in either language, in every cast',()=>{
  for(const style of ['court','festival','medieval','modern'] as const)
    for(const opts of [defaults(),silent]){
      const options={...opts,style}
      const all=availableClips(options)
      for(const [query,id] of [
        ['пешка за рулём','pxn'],['урок вождения','pxn'],['трезвый водитель','pxn'],['конь на карусели','nxr'],
        ['слоны шепчутся','bxb'],['две королевы','qxq'],['две ладьи','rxr'],['конь с шампанским','n10'],
        ['pawn knocks on door','pxr'],['two knights','nxn'],['два коня','nxn'],['два ферзя','qxq'],
        ['два слона','bxb'],['две королевы делят прожектор','qxq'],['two whispering bishops','bxb'],
        ['ферзь с микрофоном','bxq'],['слон получает зарплату','bxq'],['queen interview','bxq'],
        ['конь с линейкой','rxn'],['строго по линейке','rxn'],['линейка буквой г','rxn'],['knight folding ruler','rxn'],
        ['ладья шикает на слона','rxb'],['bishop loud neighbours','rxb'],['ладья с креслом','rxq'],
        ['royal box seat','rxq'],['слон с камертоном','qxb'],['queen tuning fork','qxb'],
        ['ладья балкон','qxr'],['балкону не видно','qxr'],['rook sits','qxr'],
        ['король за пешкой','kxp'],['король прячется за пешкой','kxp'],['pawn covering crown','kxp'],['конь подбрасывает короля','kxn'],
        ['king overshoot','kxn'],['слон с банкой','kxb'],['секрет в банке','kxb'],['king pickle jar','kxb'],
        ['король машет за шторой','kxr'],['rook curtain','kxr'],
        ['пешка висит','nxp'],['ферзь и конь танцуют','qxn'],
      ])assert.equal(findClips(all,query,options)[0]?.clip.id,id,style+' '+options.frequency+' '+query)
    }
  for(const q of ['два короля','two kings'])assert.ok(!ids(q).some(id=>/^[pnbrqk]x/.test(id)),q)
})
