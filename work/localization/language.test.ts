import {test} from 'node:test'
import assert from 'node:assert/strict'
import {translations,ru,labelRu,shortcutKey} from '../../src/i18n'
import {defaults} from '../../src/game/options'
import {catalogue,scriptsFor} from '../../src/library/catalogue'
import {findClips,billing} from '../../src/library/find'

const all=catalogue(true)
test('All cast titles and billing have Russian, without changing the identity of the piece',()=>{
  for(const clip of all){
    assert.match(ru(clip.name),/[А-Яа-яЁё]/,clip.id+' / '+clip.name)
    assert.match(ru(billing(clip)),/[А-Яа-яЁё]/,clip.id+' / '+billing(clip))
  }
  assert.equal(labelRu('Queen takes Rook'),'Ферзь берёт ладью')
  assert.equal(labelRu('Black pawn · Board B'),'Чёрная пешка · Доска B')
  assert.equal(labelRu('Pawn e2'),'Пешка e2')
  assert.equal(labelRu('e8=Q+'),'e8=Q+')
  assert.equal(labelRu('Checkmate on board A'),'Мат на доске A')
  assert.equal(labelRu('Replay a8=R+'),'Повторить a8=R+')
  assert.equal(ru('constructor'),'constructor')
  assert.ok(Object.keys(translations).length>3150)
})
test('Cyrillic and Latin chess shorthand and titles select the same plays',()=>{
  const o=defaults()
  const lookup=(s:string)=>findClips(all,s,o).map(x=>x.clip.id)
  const pair=lookup('RxQ')
  assert.ok(pair.includes('rxq'))
  for(const spelling of ['Л×Ф','ЛхФ','ладья берёт ферзя','Ладья бьёт ферзя'])assert.deepEqual(lookup(spelling),pair)
  assert.deepEqual(lookup('конь берет пешку'),lookup('NxP'))
  assert.deepEqual(lookup('рокировка'),lookup('castle'))
  assert.deepEqual(lookup('на проходе'),lookup('en passant'))
  assert.ok(lookup('Лен').includes('solo-len'))
  assert.ok(lookup('Двойной тост').includes('nxn'))
  assert.ok(lookup('Double toast').includes('nxn'))
})
test('Search indexes dialogue in both languages and respects all opt-ins',()=>{
  const clip=all.find(c=>c.id==='nxn')!
  const o=defaults()
  const text=scriptsFor(clip,o)[0].line
  for(const query of [text,ru(text)]){
    assert.equal(findClips([clip],query,o)[0]?.line,0)
    assert.equal(findClips([clip],query,{...o,frequency:'off'}).length,0)
  }
  const sample=all.find(c=>scriptsFor(c,{...o,language:true}).some(s=>s.language))!
  const script=scriptsFor(sample,{...o,language:true}).find(s=>s.language)!
  const query=ru(script.line)
  assert.ok(findClips([sample],query,{...o,language:true}).length)
  assert.equal(findClips([sample],query,o).length,0)
})
test('Shortcuts follow Cyrillic keyboard positions',()=>{
  const press=(key:string,code:string)=>shortcutKey({key,code} as KeyboardEvent)
  assert.equal(press('д','KeyL'),'l')
  assert.equal(press('Т','KeyN'),'n')
  assert.equal(press('f','KeyF'),'f')
  assert.equal(press('Escape','Escape'),'escape')
})
