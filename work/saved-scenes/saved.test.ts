import assert from 'node:assert/strict'
import test from 'node:test'
import { defaults } from '../../src/game/options'
import { availableClips, catalogue, scriptsFor } from '../../src/library/catalogue'
import { cleanLine } from '../../src/library/find'
import { shareable, type Screening } from '../../src/library/links'
import { canonical, excerpt, readingFor, savedKey, SavedScenes } from '../../src/library/saved'

const options=defaults()
const standard=availableClips(options)
const sample:Screening={id:'pxp',style:'court',seed:1638678810,cast:'1219',aside:'305a9b0c.12'}
const base:Screening={id:'pxn-encore',style:'court',seed:42}
function setup(raw:string|null=null){
  const store={
    getItem:(key:string)=>{assert.equal(key,savedKey);return raw},
    setItem:(key:string,value:string)=>{assert.equal(key,savedKey);raw=value},
  }
  const end=()=>JSON.parse(raw!)
  const scenes=new SavedScenes(()=>store)
  scenes.refresh()
  return {scenes,end,store}
}

test('a saved callback contains only public parameters, no dialogue or match data',()=>{
  const {end,scenes}=setup()
  const game={...sample,photo:'from-camera',url:'new-page',name:'Len',board:0,privateNotes:'seat A'}
  assert.ok(scenes.toggle(game))
  assert.deepEqual(end(),[sample])
  assert.equal(excerpt(scenes.allowed(standard)[0]),'THAT one landed.')
  assert.equal(scenes.toggle(sample),false)
  assert.equal(scenes.size,0)
})

test('malformed data cannot name an unknown actor, request an opt-in or duplicate the default take',()=>{
  const bad=[null,false,3,{},[],{...base,id:'unpublished'},{...base,style:'none'},
    {...base,seed:'1'},{...base,seed:1.2},{...base,seed:2**32},{...base,seed:-1},
    {...base,line:700},{...base,line:-1},{...base,line:2.4},{...base,cast:12},
    {...sample,cast:'0220'},{...sample,cast:'6465'},{...sample,aside:'00000001.00'},
    {...sample,aside:[]},{...sample,line:0},
    ...catalogue(true).filter(c=>!shareable(c)).map(c=>({...base,id:c.id}))]
  for(const value of bad)assert.equal(canonical(value),undefined,JSON.stringify(value))
  const {scenes}=setup(JSON.stringify([...bad,base,{...canonical(base),extra:1},sample]))
  assert.equal(scenes.size,2)
  assert.deepEqual(scenes.allowed(standard).map(s=>s.take),[canonical(base),sample])
  for(const raw of ['{', '"text"','[false]', '{}','null'])assert.equal(setup(raw).scenes.size,0)
})

test('every clean reading survives all four combinations of banter settings',()=>{
  let n=0,offset=0
  for(const style of ['court','medieval','modern','festival'] as const){
    const all={...options,style,language:true,cheeky:true}
    for(const clip of standard){
      const row={id:clip.id,style,seed:0xffffffff}
      assert.ok(canonical(row),row.id)
      const scripts=scriptsFor(clip,all)
      for(const [i,script] of scripts.entries()){
        if(script.language||script.cheeky)continue
        const take=canonical({...row,line:cleanLine(clip,all,i,row.seed)})!
        assert.ok(take,clip.id)
        for(const language of [true,false])for(const cheeky of [true,false]){
          const settings={...all,language,cheeky}
          const line=readingFor({clip,take},settings)!
          const chosen=scriptsFor(clip,settings)[line]
          assert.deepEqual([chosen?.line,chosen?.reply,chosen?.lead],[script.line,script.reply,script.lead],clip.id)
          assert.ok(!chosen.language&&!chosen.cheeky)
          if(line!==i)offset++
          n++
        }
      }
    }
  }
  assert.ok(n>10000)
  assert.ok(offset>0)
})

test('several lines, endings and casts may coexist across windows, including two of the exact same scene',()=>{
  const {scenes,store,end}=setup()
  const next=new SavedScenes(()=>store)
  next.refresh()
  scenes.toggle({...base,line:0})
  next.toggle({...base,line:1})
  scenes.toggle({...base,line:1,style:'medieval'})
  const serial=standard.find(c=>c.serial)!
  for(let line=0;line<3;line++)scenes.toggle({...base,id:serial.id,line})
  assert.equal(canonical({...base,id:serial.id,line:3}),undefined)
  next.refresh()
  assert.equal(next.size,6)
  assert.deepEqual(next.allowed(standard).slice(3).map(r=>r.take.line),[1,1,0])
  assert.deepEqual(next.allowed(standard).slice(0,3).map(r=>r.take.line),[2,1,0])
  next.toggle({...base,line:1})
  scenes.refresh()
  assert.equal(scenes.size,5)
  assert.equal(end().at(-1).line,0)
  scenes.toggle({...base,id:'slap'})
  assert.equal(scenes.allowed(availableClips({...options,antics:false})).length,5)
  assert.equal(scenes.allowed(standard).length,6)
})

test('blocked writes and disabled storage keep an honest in-memory collection',()=>{
  const no=():never=>{throw Error('unavailable')}
  for(const scenes of [new SavedScenes(no),new SavedScenes(()=>({getItem:()=>null,setItem:no}))]){
    assert.ok(scenes.toggle(sample))
    scenes.refresh()
    assert.equal(scenes.temporary,true)
    assert.ok(scenes.has(sample))
    assert.equal(scenes.toggle(sample),false)
    assert.equal(scenes.size,0)
  }
})
