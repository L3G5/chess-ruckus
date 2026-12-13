import assert from 'node:assert/strict'
import test from 'node:test'
import {parseSquare as sq} from '../chess'
import {defaults} from '../../src/game/options'
import {Table,rulesFor,partner,where,type Seat} from '../../src/online/table'
import {SignalsDesk,validSignals,type Need} from '../../src/online/signals'

function room(lineup:'team'|'four'='four'){
  const table=new Table(rulesFor({...defaults(),variant:'bughouse',lineup,side:'w'}))
  for(let i=1;i<table.people.length;i++)table.arrive(String(i).repeat(24))
  assert.equal(table.act('Aw',{type:'start'}),'ok')
  return table
}
const ask=(t:Table,s:Seat,need:Need)=>t.act(s,{type:'team',round:t.round,ask:need})
const reply=(t:Table,s:Seat,id:number)=>t.act(s,{type:'team',round:t.round,reply:'yes',id})
const play=(t:Table,s:Seat,ply:number,from:string,to:string)=>t.act(s,
  {type:'play',round:t.round,move:{from:sq(from),to:sq(to)},ply})
const notes=(t:Table,s:Seat)=>t.snapshot(s).signals!

test('two friends can independently request pieces without consuming turns or alerting their opponents',()=>{
  for(const lineup of ['four','team'] as const){
    const t=room(lineup)
    assert.equal(ask(t,'Aw','q'),'ok')
    assert.equal(ask(t,'Bb','r'),'ok')
    const a=notes(t,'Aw'),b=notes(t,'Bb')
    assert.equal(a.mine?.need,'q')
    assert.deepEqual(a.mine,b.partner)
    assert.equal(b.mine?.need,'r')
    assert.deepEqual(b.mine,a.partner)
    if(lineup==='four')for(const who of ['Ab','Bw'] as const){
      assert.ok(!notes(t,who).partner&&!notes(t,who).mine)
      assert.equal(reply(t,who,a.mine!.id),'stale')
    }
    assert.equal(reply(t,'Bb',a.mine!.id),'ok')
    assert.equal(notes(t,'Aw').mine?.answer,'yes')
    assert.equal(t.match.turns.length,0)
    assert.equal(t.snapshot('Bb',0).events.length,0)
    assert.ok(!JSON.stringify(t.save()).includes('signals'))
  }
})

test('a checking bishop can be met with a pawn requested from the other board',()=>{
  const t=room()
  for(const c of ['Aw','Bw'] as const)assert.equal(play(t,c,0,'e2','e4'),'ok')
  for(const c of ['Ab','Bb'] as const)assert.equal(play(t,c,1,'d7','d5'),'ok')
  assert.equal(play(t,'Bw',2,'f1','b5'),'ok')
  assert.ok(t.match.status(1).check)
  assert.equal(ask(t,'Bb','p'),'ok')
  assert.equal(notes(t,'Aw').partner!.need,'p')
  assert.equal(play(t,'Aw',2,'e4','d5'),'ok')
  assert.ok(!notes(t,'Bb').mine)
  const pawn=t.match.positions[1].pockets.b[0]
  assert.equal(t.act('Bb',{type:'play',round:t.round,ply:3,
    move:{from:null,to:sq('c6'),drop:'p',dropId:pawn.id}}),'ok')
  assert.ok(!t.match.status(1).check)
})

test('a late answer or cancel can never erase a newer request',()=>{
  const t=room()
  for(const who of t.people){
    const other=partner(who)
    ask(t,who,'n')
    const id=notes(t,who).mine!.id
    ask(t,who,'b')
    assert.equal(reply(t,other,id),'stale')
    assert.equal(t.act(who,{type:'team',withdraw:id,round:t.round}),'stale')
    assert.equal(notes(t,other).partner?.need,'b')
    assert.equal(t.act(other,{type:'team',id:notes(t,who).mine!.id,reply:'no',round:t.round}),'ok')
    assert.equal(notes(t,who).mine?.answer,'no')
    assert.equal(t.act(who,{type:'team',withdraw:notes(t,who).mine!.id,round:t.round}),'ok')
    assert.ok(!notes(t,other).partner)
    assert.equal(t.match.moves(where(who)).length,0)
  }
})

test('messages outlive a temporary disconnect but never a replacement seat or rematch',()=>{
  const t=room()
  ask(t,'Aw','r')
  ask(t,'Ab','n')
  const id=notes(t,'Aw').mine!.id
  const key=t.key('Bb')!
  t.depart('Bb')
  assert.equal(ask(t,'Aw','b'),'stale')
  assert.equal(t.arrive(key),'Bb')
  assert.equal(notes(t,'Bb').partner?.id,id)
  t.depart('Bb',true)
  assert.equal(t.arrive('s'.repeat(24)),'Bb')
  assert.ok(!notes(t,'Bb').partner&&!notes(t,'Aw').mine)
  assert.equal(notes(t,'Bw').partner?.need,'n')
  assert.equal(t.act('Aw',{type:'resign',round:t.round}),'ok')
  assert.equal(notes(t,'Bw'),undefined)
  for(const who of t.people)assert.equal(t.act(who,{type:'again',round:1}),'ok')
  assert.equal(t.round,2)
  assert.ok(!notes(t,'Bw').partner)
  assert.equal(t.act('Ab',{type:'team',ask:'b',round:1}),'stale')
})

test('the desk distinguishes actual deliveries, promoted pawns and requests to wait',()=>{
  const desk=new SignalsDesk()
  const send=(ask:Need)=>desk.send('Aw','Bb',{type:'team',ask,round:1})
  const delivered=()=>!desk.for('Aw','Bb').mine
  send('q')
  desk.move('Bb','Aw',{id:'A:a2',role:'q',color:'w',promoted:true})
  assert.ok(!delivered())
  send('p')
  desk.move('Bb','Aw',{id:'A:a2',role:'q',color:'w',promoted:true})
  assert.ok(delivered())
  send('wait')
  desk.move('Ab','Bw')
  assert.ok(!delivered())
  desk.move('Aw','Bb')
  assert.ok(delivered())
  send('wait')
  desk.move('Bb','Aw')
  assert.ok(delivered())
  assert.equal(send('k' as Need),false)
  assert.ok(!validSignals({mine:{need:'k' as Need,id:3}}))
  assert.ok(!validSignals({partner:{need:'wait',id:0}}))
  assert.ok(validSignals({partner:{need:'r',id:3,answer:'no'}}))
})

test('the PeerJS binary transport keeps absent signals absent, including at join and rematch',async()=>{
  const {pack,unpack}=await import('peerjs-js-binarypack')
  const t=new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'team',side:'w'}))
  assert.equal(t.arrive('a'.repeat(24)),'Bb')
  const roundTrip=async()=>{
    for(const s of t.people){
      const f=t.snapshot(s)
      // The transport requires index signatures on every nested object.
      const bytes=await pack(f as unknown as Parameters<typeof pack>[0])
      assert.ok(bytes instanceof ArrayBuffer)
      const wire=unpack(bytes)
      assert.ok(wire&&typeof wire==='object'&&'round' in wire)
      assert.equal(wire.round,f.round)
      assert.deepEqual(wire.swap,f.swap)
      assert.deepEqual(wire.signals,f.signals)
      if(wire.signals)assert.ok(validSignals(wire.signals as unknown as NonNullable<typeof f.signals>))
    }
  }
  await roundTrip()
  t.act('Aw',{type:'start'})
  await roundTrip()
  ask(t,'Aw','r')
  await roundTrip()
  reply(t,'Bb',notes(t,'Aw').mine!.id)
  await roundTrip()
  ask(t,'Bb','q')
  await roundTrip()
  t.act('Bb',{type:'resign',round:1})
  await roundTrip()
  for(const s of t.people)t.act(s,{type:'again',round:1})
  await roundTrip()
})
