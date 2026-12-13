import assert from 'node:assert/strict'
import test from 'node:test'
import { Director, type BanterSettings } from '../writers-room'
import { crossing, crowdedPocket, crownBack, entryCheck, retryCrossing } from '../critic-crossing/fixtures'
import { linkedVisit, lostCrown, proposeDelivery } from '../../src/game/couriers'
import { record } from '../../src/game/remarks'
import { recordedAct } from '../../src/game/exchange'
import type { Match } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import { availableClips, castFor, shelfOf } from '../../src/library/catalogue'
import { sequenceFor } from '../../src/library/stories'
import { arrivals, checks, nextVisit, previousVisit, type Guest } from './deliveries'
import { liveBits, shortScripts } from './stories'

const guests=Object.keys(arrivals) as Guest[]
const o={...defaults(),frequency:'often',language:false,cheeky:false} as const
const silent:BanterSettings={...o,frequency:'off'}
const clips=availableClips(o)
function players(match:Match){
  let roll:number[]=[]
  const cast=new Director(match.initial,()=>roll.shift()??0)
  return (i:number,row=0,generic=false,accept=true)=>{
    const turn=match.turns[i]
    turn.seed=generic?40:42
    const proposal=proposeDelivery(match.turns,turn,o)!
    // The selector for the general courier includes the old single
    // lines. Measure the pool with a quiet director for that case below.
    const key=proposal.key
    const pool=liveBits[key].length
    if(generic&&key==='deliver'){
      const choices=Array.from({length:160},(_,j)=>{
        let calls=0
        const dryRun=new Director(match.initial,()=>calls++?(j+.5)/160:0)
        return dryRun.afterMove(turn.before,turn.result,i+1,o,false,undefined,false,undefined,
          undefined,undefined,proposal)?.exchange?.row
      })
      const at=choices.indexOf(row)
      assert.notEqual(at,-1)
      roll=[0,(at+.5)/160]
    }else roll=[0,(row+.5)/pool]
    const scene=turn.scene=cast.afterMove(turn.before,turn.result,i+1,o,false,undefined,false,
      undefined,undefined,undefined,proposal)
    assert.ok(scene,key+' #'+row)
    turn.remarks=accept?record(scene,i+1,p=>cast.actor(p)):[]
    return {act:scene?.exchange,turn,proposal}
  }
}

test('both kings remember the right guest and row for every return across both boards',()=>{
  let count=0
  for(const target of [0,1] as const)for(const role of guests){
    for(const general of [false,true]){
      for(let row=0;row<(general?8:6);row++){
        const {match,id,first,middle,repeat,kingId}=crossing(role,target)
        const act=players(match)
        const setup=act(first,row,general)
        const key=general?'deliver':arrivals[role]
        assert.equal(setup.act?.key,key)
        assert.equal(setup.act?.row,row)
        assert.equal(linkedVisit(match.turns,setup.turn,o),undefined)
        assert.equal(proposeDelivery(match.turns,setup.turn,silent),undefined)
        // The same actor visits the other king in between. That board
        // cannot finish this king's joke or steal the first reply.
        const trip=act(middle,0)
        assert.notEqual(trip.act?.cast[1].id,kingId)
        assert.equal(trip.act?.key,arrivals[role])
        const reply=act(repeat)
        assert.deepEqual(reply.proposal,{key:nextVisit(key),row})
        assert.equal(reply.act?.row,row)
        assert.equal(reply.act?.key,nextVisit(key))
        assert.equal(previousVisit(reply.act?.key),key)
        assert.deepEqual(reply.act?.cast.map(p=>p.id),[id,kingId])
        assert.equal(recordedAct(reply.turn,o),reply.act)
        assert.equal(linkedVisit(match.turns,reply.turn,o),setup.turn)
        assert.equal(linkedVisit(match.turns,setup.turn,o),reply.turn)
        assert.equal(linkedVisit(match.turns,trip.turn,o),undefined)
        assert.equal(linkedVisit(match.turns,reply.turn,silent),undefined)
        assert.equal(linkedVisit(match.turns.slice(0,repeat),setup.turn,o),undefined)
        const archived=clips.find(c=>c.table===reply.act?.key)!
        assert.equal(shelfOf(archived),'delivery')
        assert.equal(castFor(archived,match.initial,reply.turn.seed,reply.turn).lead.id,id)
        assert.equal(reply.turn.remarks![0].text,shortScripts[reply.act!.key][row].line)
        count++
      }
    }
  }
  assert.equal(count,140)
})

test('a rain check survives a busy caption channel, but an unheard setup has no sequel',()=>{
  for(const role of guests)for(const accepted of [false,true]){
    const {match,first,repeat,retry}=retryCrossing(role)
    const act=players(match)
    const opener=act(first,3,false,accepted)
    const interrupted=act(repeat,2,false,false)
    assert.equal(interrupted.act?.key,accepted?nextVisit(arrivals[role]):arrivals[role])
    assert.equal(linkedVisit(match.turns,opener.turn,o),undefined)
    const final=act(retry)
    if(accepted){
      assert.deepEqual(final.proposal,{key:nextVisit(arrivals[role]),row:3})
      assert.equal(final.act?.row,3)
      assert.equal(linkedVisit(match.turns,opener.turn,o),final.turn)
    }else assert.equal(final.act?.key,arrivals[role])
  }
})

test('a used callback closes, an extra reserve does not change the speaker, and a stale cast cannot lend a punchline',()=>{
  const {match,first,repeat,retry}=retryCrossing()
  const perform=players(match)
  const opening=perform(first,4)
  const returnToCourt=perform(repeat)
  assert.equal(returnToCourt.act?.key,'repeatP')
  assert.equal(perform(retry).proposal.key,'arrivalP')
  const other=crowdedPocket()
  const play=players(other.match)
  const start=play(other.first,1)
  const back=play(other.repeat)
  assert.equal(back.act?.key,'repeatP')
  assert.equal(back.act?.cast[0].id,other.id)
  assert.equal(linkedVisit(other.match.turns,start.turn,o),back.turn)
  start.turn.remarks![0]={...start.turn.remarks![0],piece:{...start.turn.remarks![0].piece,id:'A:a2'}}
  assert.equal(recordedAct(start.turn,o),undefined)
  assert.equal(linkedVisit(other.match.turns,back.turn,o),undefined)
  assert.equal(proposeDelivery(other.match.turns,back.turn,o)?.key,'arrivalP')
  assert.equal(recordedAct(opening.turn,o),opening.act)
})

test('a checking drop speaks to the opponent, a demoted courier speaks to its king',()=>{
  for(const target of [0,1] as const){
    for(const role of guests){
      const shot=entryCheck(role,target)
      const {act,turn}=players(shot.match)(shot.first,4)
      assert.ok(turn.result.status.check&&!turn.result.status.over)
      assert.equal(act?.key,checks[role])
      assert.equal(act?.cast[1].id,shot.kingId)
      assert.notEqual(act?.cast[1].color,turn.result.piece.color)
      assert.equal(linkedVisit(shot.match.turns,turn,o),undefined)
    }
    for(const role of ['q','n','r','b'] as const){
      const route=crownBack(role,target)
      const {act,turn}=players(route.match)(route.first,5)
      assert.equal(act?.key,'crownBack')
      assert.ok(lostCrown(route.match.turns,turn))
      assert.equal(act?.cast[1].id,route.kingId)
      assert.equal(act?.cast[0].id,route.id)
      assert.equal(act?.cast[0].role,'p')
      assert.equal(act?.cast[0].color,act?.cast[1].color)
    }
  }
})

test('twelve links keep the same role, cast and script number on both sides of the journey',()=>{
  const shelf=clips.filter(c=>shelfOf(c)==='delivery')
  assert.equal(shelf.length,18)
  let links=0
  for(const c of shelf){
    const paired=nextVisit(c.table)??previousVisit(c.table)
    if(!paired)continue
    const pair=shelf.find(d=>d.table===paired)!
    assert.equal(c.role,pair.role)
    const {match}=crossing(c.role as Guest)
    for(let n=0;n<liveBits[c.table!].length;n++){
      const seed=101*n
      assert.deepEqual(castFor(c,match.initial,seed),castFor(pair,match.initial,seed))
      assert.equal(sequenceFor(pair,o,n)?.row,n)
      assert.equal(sequenceFor(c,o,n)?.row,n)
    }
    links++
  }
  assert.equal(links,12)
})
