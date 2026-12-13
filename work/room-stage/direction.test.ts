import {test} from 'node:test'
import assert from 'node:assert/strict'
import {legalMoves,parseSquare} from '../chess'
import {RecentLines} from '../writers-room/recent'
import {BoardDirector} from '../../src/game/direction'
import {Match,type BoardId} from '../../src/game/match'
import {record} from '../../src/game/remarks'
import {reactionFor} from '../../src/game/reactions'
import {defaults,type Options} from '../../src/game/options'
import {rulesFor,optionsFor} from '../../src/online/table'

const seeds=[1582900344,1781966249,838851772,450035287,1333196980,683553631,181679515,211916322,91,97,102,178]
const pawns='e2e4 d7d5 e4d5 d8d5 a2a4 a7a5 b2b4 b7b5 h2h4 h7h5 g2g4 g7g5'
const game='e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'
const trail='A:e2e4 A:d7d5 A:e4d5 B:e2e4 B:P@d5 B:e4d5 A:P@e6 A:d5e6 B:P@c6'
const profile=(changes:Partial<Options>={}):Options=>({...defaults(),players:'online',round:1,index:518,...changes})
function perform(text:string,o:Options,restoreUntil=0,recent=new RecentLines(),salt=0){
  const m=new Match(o)
  const d=new BoardDirector(m,o,recent)
  for(const [i,move] of text.split(' ').entries()){
    const board:BoardId=move.startsWith('B:')?1:0
    const word=move.split(':').at(-1)!
    const from=word.includes('@')?null:parseSquare(word.slice(0,2))
    const to=parseSquare(word.slice(2,4))
    const play=legalMoves(m.positions[board]).find(p=>p.from===from&&p.to===to&&
      (!p.drop||p.drop===word[0].toLowerCase())&&p.promotion===word[4])
    assert.ok(play,move)
    const t=m.push(board,play,(seeds[i]??i*293)+salt)
    if(i<restoreUntil)d.restore(m,t,o)
    else{
      if(board===m.view){
        const {scene,at}=d.stage(m,t,o)
        t.remarks=scene?record(scene,at,p=>d.actor(p)):[]
      }
      if(o.antics&&o.speed!=='reduced')t.reaction=reactionFor(t,t.scene)
    }
  }
  const lines=m.turns.flatMap(t=>t.remarks??[])
  const turns=m.turns.map(({board,seed,routine,scene,reaction,remarks,result})=>
    ({board,seed,routine,scene,reaction,remarks,san:result.san}))
  return {opening:d.greeting,lines,turns}
}

test('two players watching the pawn skit get the same lead, retort and prop in unrelated browsers',()=>{
  const white=perform(pawns,profile())
  assert.equal(white.turns[1].reaction,'slap-ladushki')
  assert.equal(white.turns[1].scene?.stunt?.actor.id,'A:e2')
  assert.equal(white.turns[2].remarks?.length,2)
  const recent=new RecentLines()
  recent.finish(white.lines)
  assert.deepEqual(perform(pawns,profile({side:'b',sound:false,autoZoom:false,zoomMoves:true,zoomAntics:true}),0,recent),white)
  assert.notDeepEqual(perform(pawns,profile(),0,recent,277),white)
})

test('restore during the Opera Game rebuilds the performance and continues through checkmate',()=>{
  for(const style of ['court','modern','medieval','festival'] as const){
    const host=profile({frequency:'often',style})
    const original=perform(game,host)
    assert.equal(original.turns.at(-1)?.san,'Rd8#')
    assert.ok(original.lines.length>5)
    assert.ok(original.turns.at(-1)?.reaction)
    for(const at of [0,9,24,33]){
      assert.deepEqual(perform(game,{...host,side:'b',volume:0},at),original)
    }
  }
})

test('the four Bughouse seats share their own board performance, including repeat visits',()=>{
  for(const seatBoard of [0,1] as const){
    const white=profile({variant:'bughouse',seatBoard,lineup:'four',frequency:'often'})
    const original=perform(trail,white)
    assert.ok(original.turns.filter(t=>t.board!==seatBoard).every(t=>!t.remarks&&!t.scene))
    assert.ok(original.lines.length>0)
    for(const at of [0,3,6,9])assert.deepEqual(perform(trail,{...white,side:'b'},at),original)
  }
})

test('silent and clean settings stay local even after replaying an entire room record',()=>{
  const on=profile({frequency:'often',cheeky:true,language:true})
  const quiet=profile({frequency:'off'})
  const clean=profile({frequency:'often'})
  const silent=perform(pawns,quiet)
  assert.ok(silent.turns.some(t=>t.scene?.stunt))
  assert.equal(silent.lines.length,0)
  assert.deepEqual(perform(pawns,quiet,12),silent)
  assert.deepEqual(rulesFor(quiet),rulesFor(on))
  const controls=optionsFor(rulesFor(on),'Ab')
  for(const key of ['style','frequency','language','cheeky','antics','photos','dialogue'])assert.ok(!(key in controls))
  let mature=false
  for(let n=0;n<8;n++){
    const take=perform(game,on,33,undefined,n*7901)
    mature||=take.lines.some(line=>line.language||line.cheeky)
    assert.ok(perform(game,clean,33,undefined,n*7901).lines.every(line=>!line.language&&!line.cheeky))
  }
  assert.ok(mature)
})

test('two boards never use each other’s greeting and the room index survives a side change',()=>{
  const board=profile({variant:'bughouse'})
  assert.notDeepEqual(perform(trail,board).opening,perform(trail,{...board,seatBoard:1}).opening)
  const rules=rulesFor(profile({variant:'chess960',index:3}))
  const a=profile(optionsFor(rules,'Aw')),b=profile(optionsFor(rules,'Ab'))
  const initial=perform('f1g1',a)
  assert.equal(initial.turns[0].san,'O-O')
  assert.deepEqual(initial,perform('f1g1',b,1))
})

test('saving a local preference during a capture preserves one copy of its two lines',()=>{
  const options=profile()
  const match=new Match(options)
  const director=new BoardDirector(match,options,new RecentLines())
  for(const [i,word] of ['e2e4','d7d5','e4d5'].entries()){
    const from=parseSquare(word.slice(0,2)),to=parseSquare(word.slice(2))
    const move=match.legal.find(p=>p.from===from&&p.to===to)!
    const turn=match.push(0,move,seeds[i])
    if(i<2)director.restore(match,turn,options)
    else{
      director.stage(match,turn,options)
      assert.equal(turn.remarks,undefined)
      director.settle(match,turn,options)
      const lines=turn.remarks
      assert.equal(match.last(0)?.remarks?.length,2)
      director.settle(match,turn,options)
      assert.equal(turn.remarks,lines)
    }
  }
})
