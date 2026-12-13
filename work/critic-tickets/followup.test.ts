import {ordinaryMoves} from '../../tests/expected'
import assert from 'node:assert/strict'
import test from 'node:test'
import {defaults,type Options,type SetStyle} from '../../src/game/options'
import {availableClips,scriptsFor} from '../../src/library/catalogue'
import {findClips,otherCasts} from '../../src/library/find'
import {ru} from '../../src/i18n'
import {partFor,personalTitle} from '../russian-comedy/personal'
import {moveAsides} from '../ru-quiet-lines'

const clean=defaults()
const casts:SetStyle[]=['court','medieval','modern']
const lookupFor=(options:Options)=>otherCasts(availableClips(options),options)

test('a different cast can offer its own title or quote while the current production keeps its place',()=>{
  const clips=availableClips(clean)
  const lookup=otherCasts(clips,clean)
  for(const [query,style] of [
    ['Апчхи в эфире','modern'],['A Sneeze on Air','modern'],
    ['Тянем верхнее до','medieval'],['Holding High C','medieval'],
  ]){
    assert.equal(findClips(clips,query,clean).length,0)
    assert.equal(lookup(query,'court')?.style,style)
    assert.equal(lookup(query,'festival')?.style,style)
    assert.equal(lookup(query,'court')?.clip.id,'who-velvet')
    assert.equal(lookup(query,style as SetStyle),undefined)
  }
  let n=0
  for(const clip of clips){
    if(!clip.personal)continue
    for(const style of casts){
      const other=style==='court'?'modern':'court'
      const texts:string[]=[...personalTitle(clip.personal,style),...partFor(clip.personal,style).flat()]
      for(const text of texts){
        assert.equal(lookup(text,style),undefined,text)
        if(style==='court')assert.equal(lookup(text,'festival'),undefined)
        const found=lookup(text,other)
        if(found){
          const name=found.clip.personal!
          const real=[...personalTitle(name,found.style),...partFor(name,found.style).flat()]
          assert.ok(real.includes(text),text)
          n++
        }
      }
    }
  }
  assert.ok(n>1480,String(n))
  assert.equal(lookup('Lots of text that is not a quote','court'),undefined)
})

test('each cast-specific ordinary move joke has a direct alternative and a clean line index',()=>{
  const clips=availableClips(clean)
  const lookup=otherCasts(clips,clean)
  const off=lookupFor({...clean,frequency:'off'})
  let n=0
  for(const clip of clips.filter(c=>c.group==='moves'))for(const style of casts){
    const [general,member]=moveAsides(clip.role,clip.variant,style)
    const other=style==='court'?'medieval':'court'
    assert.equal(lookup(general.line,other),undefined)
    for(const query of [ru(member.line),member.line]){
      const found=lookup(query,other)
      assert.equal(found?.style,style,query)
      assert.equal(found?.clip,clip,query)
      assert.equal(scriptsFor(clip,{...clean,style})[found.line!].line,member.line)
      assert.equal(off(query,other),undefined)
      n++
    }
  }
  assert.equal(n,ordinaryMoves*3*2)
})

test('suggestions respect both opt-ins and never index another set’s private material while muted',()=>{
  const clips=availableClips(clean),lookup=otherCasts(clips,clean)
  const opts={...clean,language:true,cheeky:true}
  const full=availableClips(opts)
  const off=lookupFor({...opts,frequency:'off'})
  let n=0
  for(const style of casts){
    for(const c of full)for(const s of scriptsFor(c,{...opts,style})){
      if(!(s.language||s.cheeky))continue
      for(const text of [s.line,s.reply])if(text){
        for(const query of [text,ru(text)]){
          const active=style==='court'?'modern':'court'
          assert.equal(off(query,active),undefined)
          const found=lookup(query,active)
          if(found){
            const selected=scriptsFor(found.clip,{...clean,style:found.style})[found.line!]
            assert.ok(selected&&!selected.language&&!selected.cheeky)
          }
          n++
        }
      }
    }
  }
  assert.ok(n>300)
})
