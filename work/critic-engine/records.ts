import { Match, type BoardId } from '../../src/game/match'
import { toFen, legalMoves, play } from '../chess/index'
import { strict as assert } from 'node:assert'
import { writeFileSync, mkdirSync } from 'node:fs'

let seed=9127
function pick<T>(array:T[]): T {
  seed=(Math.imul(seed, 1664525)+1013904223)>>>0
  return array[seed%array.length]
}
const files=[]
let castles=0
for(let index=0;index<960;index++){
  const g=new Match({variant:'chess960',side:'w',index,level:'intermediate'})
  const initial=g.exportMoves()
  for(let i=0;i<18&&!g.outcome;i++) {
    const m=g.legal.find(m=>m.castle)??pick(g.legal)
    if(m.castle)castles++
    g.push(0,m)
  }
  const record=g.exportMoves()
  const fen=toFen(g.home)
  while(g.undo()){}
  assert.equal(g.exportMoves(),initial)
  while(g.redo()){}
  assert.equal(g.exportMoves(),record)
  assert.equal(fen,toFen(g.home))
  files.push({index,fen,record})
}
mkdirSync('work/critic-engine/runs',{recursive:true})
writeFileSync('work/critic-engine/runs/chess960.json',JSON.stringify(files))
console.log({games:files.length,castles})

let transfers=0,drops=0
for(let i=0;i<50;i++) {
  const game=new Match({variant:'bughouse',side:i%2===0?'b':'w',index:518,level:'intermediate'})
  for(let j=0;j<100&&!game.outcome;j++) {
    const b=pick([0,1,0,0,1,1]) as BoardId
    const moves=legalMoves(game.positions[b])
    const chosen=moves.filter(m=>m.drop||m.capture!==undefined)
    const m=pick(chosen.length?chosen:moves)
    if(m.capture!==undefined)transfers++
    else if(m.drop)drops++
    game.push(b,m)
  }
  const record=game.exportMoves()
  const snapshot=JSON.stringify(game.positions)
  const result=JSON.stringify(game.outcome)
  while(game.undo()){}
  while(game.redo()){}
  assert.equal(game.exportMoves(),record)
  assert.equal(JSON.stringify(game.positions),snapshot)
  assert.equal(JSON.stringify(game.outcome),result)
  const copy=new Match(game.options)
  const body=record.split('\n\n')[1]
  for(const [,seq,id,san] of body.matchAll(/(\d+)([ABab])\. (\S+)/g)){
    const b=id.toUpperCase()==='A'?0:1
    const p=copy.positions[b]
    assert.equal(p.turn,id===id.toUpperCase()?'w':'b')
    assert.equal(p.fullmove,+seq)
    const m=legalMoves(p).find(m=>play(p,m).san===san)
    assert.ok(m)
    copy.push(b,m)
  }
  assert.deepEqual(copy.positions.map(toFen),game.positions.map(toFen))
  assert.equal(copy.exportMoves(),record)
}
console.log({bughouse:50,transfers,drops})
