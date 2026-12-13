import {test} from 'node:test'
import assert from 'node:assert/strict'
import {moveLabel,neighbors,storyLabels} from '../../src/library/timeline'
import {jumps,tandem} from './fixture'

test('all three visits of one knight to f3 keep their own place and chapter',()=>{
  const {match,options}=jumps()
  const labels=storyLabels(match.turns,options)
  assert.deepEqual([...labels].reverse().map(([move,item])=>[moveLabel(move,false),item.name,item.step,item.total]),[
    ['2. Nf3','Jump Rope',1,3],['4. Nf3','Jump Rope',2,3],['9. Nf3','Jump Rope',3,3],
  ])
  assert.equal(storyLabels(match.turns,{...options,frequency:'off'}).size,0)
  const latest=neighbors(match.turns,match.turns.at(-1)!)!
  assert.equal(latest.next,undefined)
  assert.equal(moveLabel(latest.prev!,false),'9. Nf3')
  assert.equal(neighbors(match.turns,latest.first)!.prev,undefined)
  const discarded=match.turns.pop()!
  assert.equal(neighbors(match.turns,discarded),undefined)
  match.turns[16].remarks=[]
  assert.equal(storyLabels(match.turns,options).size,2)
})

test('a lost knight can finish in two beats and the opening badge follows undo',()=>{
  const {match,options}=jumps(true)
  const steps=()=>[...storyLabels(match.turns,options).values()].map(s=>[s.step,s.total])
  assert.deepEqual(steps(),[[2,2],[1,2]])
  match.undo()
  assert.deepEqual(steps(),[[1,3]])
  match.redo()
  assert.deepEqual(steps(),[[2,2],[1,2]])
})

test('Bughouse arrows and replay order follow just the board of the shown move',()=>{
  const {match}=tandem()
  const turns=match.turns
  for(const board of [0,1] as const){
    const own=match.moves(board)
    for(const [i,turn] of own.entries()){
      const around=neighbors(turns,turn)!
      assert.equal(around.first,own[0])
      assert.equal(around.prev,own[i-1])
      assert.equal(around.next,own[i+1])
    }
  }
  assert.deepEqual(turns.map(t=>moveLabel(t,true)),['A · 1. e4','B · 1. d4','B · 1… e5','A · 1… d5','A · 2. exd5','B · 2. dxe5'])
})
