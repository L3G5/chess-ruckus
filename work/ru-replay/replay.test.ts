import {test} from 'node:test'
import assert from 'node:assert/strict'
import {conversations,silentTakes,recordedAside} from '../../src/ui/banter'
import {availableClips} from '../../src/library/catalogue'
import {audible} from '../../src/game/remarks'
import {review} from './fixtures'

test('the two pancake lines share a single ticket to the actual capture',()=>{
  const {match,remarks,options}=review('pancake')
  const [greeting,capture]=conversations(match.turns,remarks,options)
  assert.equal(greeting.index,undefined)
  assert.equal(capture.title,'The first pancake')
  assert.equal(capture.move,'3. Nxe5')
  assert.equal(capture.index,4)
  assert.equal(capture.part,undefined)
  assert.equal(capture.lines.length,2)
  assert.equal(capture.lines[1].piece.id,match.turns[4].result.captured?.id)
  assert.deepEqual(conversations(match.turns,[],options),[])
})

test('a late reply belongs to the earlier d4 even if the last move is cxd4',()=>{
  const {match,remarks,options}=review('filter')
  assert.equal(match.last(0)?.result.san,'cxd4')
  const [,lines]=conversations(match.turns,remarks,options)
  assert.equal(lines.move,'2. d4')
  assert.equal(lines.index,2)
  for(const line of lines.lines)line.language=true
  const clean=audible(remarks,{...options,language:false})
  assert.deepEqual(conversations(match.turns,clean,options).map(x=>x.index),[undefined])
  assert.equal(conversations(match.turns,audible(remarks,{...options,frequency:'off'}),options).length,0)
  match.undo()
  match.undo()
  assert.equal(conversations(match.turns,remarks.slice(0,1),options).length,1)
  match.redo()
  assert.equal(conversations(match.turns,remarks,options)[1].index,2)
})

test('the board letter, full move and side stay with each speaker in Bughouse',()=>{
  const {match,remarks,options}=review('both')
  const groups=conversations(match.turns,remarks,options)
  assert.deepEqual(groups.map(x=>x.move),[undefined,'A · 1. e4','B · 3. Nxe5','B · 3… d6'])
  assert.deepEqual(groups.map(x=>x.index),[undefined,0,5,6])
  for(const group of groups)if(group.index!==undefined)
    assert.deepEqual(group.lines,match.turns[group.index].remarks)
})

test('a silent prank appears in Moves only for the audience that has enabled it',()=>{
  const {match,options}=review('pancake')
  const turn=match.turns[1]
  assert.equal(silentTakes(options)(turn),'Pat-a-Cake')
  assert.equal(silentTakes({...options,frequency:'off'})(turn),'Pat-a-Cake')
  assert.equal(silentTakes({...options,antics:false})(turn),undefined)
  assert.equal(silentTakes(options)({...turn,reaction:'rude'}),undefined)
  assert.equal(silentTakes({...options,cheeky:true})({...turn,reaction:'rude'}),'The royal apology')
  assert.equal(silentTakes(options)({...turn,remarks:match.turns[4].remarks}),undefined)
  assert.equal(silentTakes(options)(match.turns[0]),undefined)
})

test('a shortcut to a performed reaction follows the same audience filters as Banter',()=>{
  const {match,options}=review('pancake')
  const turn=match.turns[1]
  const aside=(changes={})=>{
    const opts={...options,...changes}
    return recordedAside(turn,opts,id=>availableClips(opts).find(c=>c.id===id))
  }
  assert.equal(aside(),undefined)
  const [speaker]=match.turns[4].remarks!
  turn.remarks=[{...speaker,piece:turn.result.piece,move:2}]
  assert.equal(aside()?.part,'reaction')
  assert.equal(aside()?.title,'Pat-a-Cake')
  assert.equal(aside({antics:false}),undefined)
  assert.equal(aside({frequency:'off'}),undefined)
  turn.remarks[0].language=true
  assert.equal(aside(),undefined)
  assert.equal(aside({language:true})?.title,'Pat-a-Cake')
})
