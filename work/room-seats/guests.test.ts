import assert from 'node:assert/strict'
import test from 'node:test'
import {Table,rulesFor,type Seat} from '../../src/online/table'
import {defaults} from '../../src/game/options'
import {parseSquare} from '../chess'
import {validGuestList} from './guests'
import {roomProgress} from './progress'

const keys=['a','b','c','d'].map(c=>c.repeat(30))
const make=()=>new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'four',side:'b'}))

test('arrival numbers follow the person through moving, swapping, playing, reloading and changing the order of return',()=>{
  let table=make()
  const roster=()=>{
    const seats=[...table.online]
    const frame=table.snapshot('Ab')
    assert.equal(validGuestList(frame.guests,'Ab',[...seats,...frame.held]),true)
    for(const seat of seats){
      const view=table.snapshot(seat)
      assert.deepEqual(view.guests,frame.guests)
      for(const key of keys)assert.equal(JSON.stringify(view).includes(key),false)
    }
    return frame.guests
  }
  assert.deepEqual(roster(),{})
  assert.equal(table.arrive(keys[0]),'Bw')
  assert.equal(table.act('Bw',{type:'seat',seat:'Aw'}),'ok')
  assert.deepEqual(roster(),{Aw:1})
  assert.equal(table.arrive(keys[1]),'Bw')
  assert.equal(table.arrive(keys[2]),'Bb')
  assert.deepEqual(roster(),{Aw:1,Bw:2,Bb:3})
  assert.equal(table.act('Aw',{type:'swap',seat:'Bw'}),'ok')
  assert.equal(table.act('Bw',{type:'decline',id:table.snapshot('Bw').swap!.id}),'ok')
  assert.deepEqual(roster(),{Aw:1,Bw:2,Bb:3})
  assert.equal(table.act('Aw',{type:'swap',seat:'Bw'}),'ok')
  assert.equal(table.act('Bw',{type:'accept',id:table.snapshot('Bw').swap!.id}),'ok')
  const swapped={Aw:2,Bw:1,Bb:3}
  assert.deepEqual(roster(),swapped)
  assert.equal(table.act('Ab',{type:'start'}),'ok')
  table.depart('Aw')
  assert.deepEqual(roster(),swapped)
  table=Table.restore(JSON.parse(JSON.stringify(table.save())))
  assert.deepEqual(roster(),swapped)
  assert.deepEqual([2,0,1].map(n=>table.arrive(keys[n])),['Bb','Bw','Aw'])
  assert.deepEqual(roster(),swapped)
  assert.equal(table.ready,true)
  assert.equal(table.act('Ab',{type:'resign',round:1}),'ok')
  for(const s of table.people)assert.equal(table.act(s,{type:'again',round:1}),'ok')
  assert.equal(table.round,2)
  assert.deepEqual(roster(),swapped)
})

test('only an explicitly vacated number becomes available again after play starts',()=>{
  const table=make()
  for(const key of keys.slice(0,3))table.arrive(key)
  table.depart('Bw',true)
  assert.deepEqual(table.snapshot('Ab').guests,{Aw:2,Bb:3})
  const returning=Table.restore(table.save())
  assert.deepEqual(returning.snapshot('Ab').guests,{Aw:2,Bb:3})
  assert.equal(table.arrive(keys[0]),'Bw')
  assert.equal(table.act('Ab',{type:'start'}),'ok')
  table.depart('Aw')
  assert.equal(table.arrive(keys[3]),undefined)
  assert.equal(table.act('Ab',{type:'release',seat:'Aw'}),'ok')
  assert.equal(table.arrive(keys[3]),'Aw')
  assert.deepEqual(table.snapshot('Ab').guests,{Aw:2,Bw:1,Bb:3})
})

test('older tables load without badges, restore assigns them and two-person rooms stay compact',()=>{
  const t=make()
  keys.forEach(key=>t.arrive(key))
  const old=t.save()
  delete old.guests
  assert.deepEqual(Table.restore(old).snapshot('Ab').guests,{Aw:2,Bw:1,Bb:3})
  assert.equal(validGuestList(undefined,'Ab',t.people),true)
  assert.equal(validGuestList({Aw:1,Bw:1,Bb:3},'Ab',t.people),false)
  assert.equal(validGuestList({Aw:1,Ab:2,Bb:3},'Ab',t.people),false)
  assert.equal(validGuestList({Aw:1,Bw:2},'Ab',t.people),false)
  for(const variant of ['standard','chess960','bughouse'] as const){
    const table=new Table(rulesFor({...defaults(),variant,lineup:'team'}))
    const guest=table.arrive(keys[0])!
    assert.equal('guests' in table.snapshot(guest),false)
    assert.equal('guests' in table.save(),false)
  }
})

test('the room shows each board’s last move, the right turn, check and then the deciding result',()=>{
  const t=make()
  keys.forEach(key=>t.arrive(key))
  t.act('Ab',{type:'start'})
  const move=(seat:Seat,from:string,to:string)=>{
    const ply=t.match.moves(seat[0]==='A'?0:1).length
    const step={from:parseSquare(from),to:parseSquare(to)}
    assert.equal(t.act(seat,{type:'play',round:1,ply,move:step}),'ok')
  }
  assert.equal(roomProgress(t.match).length,2)
  move('Aw','f2','f3')
  move('Bw','e2','e4')
  move('Ab','e7','e5')
  const [a,b]=roomProgress(t.match)
  assert.equal(a.san,'1… e5')
  assert.equal(a.recent,true)
  assert.equal(a.caption,'White to move')
  assert.equal(b.san,'1. e4')
  assert.equal(b.recent,false)
  assert.equal(b.caption,'Black to move')
  move('Aw','g2','g4')
  move('Ab','d8','h4')
  const outcome=roomProgress(t.match)
  assert.equal(outcome.length,1)
  assert.deepEqual(outcome[0],{name:'Board A',caption:'Your team wins!',san:'2… Qh4#',recent:true,check:false})
  const duel=new Table(rulesFor({...defaults(),variant:'standard',side:'w'}))
  duel.arrive(keys[0])
  duel.act('Aw',{type:'start'})
  for(const [ply,[from,to]] of [['e2','e4'],['d7','d5'],['f1','b5']].entries()){
    const move={from:parseSquare(from),to:parseSquare(to)}
    duel.act(duel.match.home.turn==='w'?'Aw':'Ab',{type:'play',ply,round:1,move})
  }
  assert.deepEqual(roomProgress(duel.match)[0],{name:'',caption:'Black to move',san:'2. Bb5+',recent:true,check:true})
  duel.act('Ab',{type:'resign',round:1})
  assert.equal(roomProgress(duel.match)[0].san,'')
  assert.equal(roomProgress(duel.match)[0].caption,'You win!')
})

test('a four-player guest keeps the chosen lobby team and number until explicitly leaving or being released',()=>{
  for(const restore of [false,true]){
    let table=new Table(rulesFor({...defaults(),variant:'bughouse',lineup:'four',side:'w'}))
    assert.equal(table.arrive(keys[0]),'Bb')
    assert.equal(table.act('Bb',{type:'seat',seat:'Bw'}),'ok')
    table.depart('Bw')
    if(restore)table=Table.restore(table.save())
    assert.deepEqual(table.snapshot('Aw').held,['Bw'])
    assert.deepEqual(table.snapshot('Aw').guests,{Bw:1})
    assert.equal(table.arrive(keys[1]),'Bb')
    assert.equal(table.act('Bb',{type:'seat',seat:'Bw'}),'unavailable')
    assert.equal(table.act('Bb',{type:'release',seat:'Bw'}),'unavailable')
    assert.equal(table.arrive(keys[2]),'Ab')
    assert.equal(table.arrive(keys[3]),undefined)
    assert.equal(table.act('Aw',{type:'start'}),'unavailable')
    assert.equal(table.arrive(keys[0]),'Bw')
    assert.deepEqual(table.snapshot('Bw').guests,{Bw:1,Bb:2,Ab:3})
    assert.equal(table.act('Aw',{type:'release',seat:'Bw'}),'unavailable')
    table.depart('Bw')
    assert.equal(table.act('Aw',{type:'release',seat:'Bw'}),'ok')
    assert.equal(table.arrive(keys[3]),'Bw')
    assert.equal(table.arrive(keys[0]),undefined)
    table.depart('Bw',true)
    assert.deepEqual(table.snapshot('Aw').held,[])
    assert.equal(table.arrive(keys[0]),'Bw')
    assert.equal(table.act('Aw',{type:'start'}),'ok')
  }
})

test('two-seat rooms still let the next guest take the sole empty chair before the first game',()=>{
  for(const variant of ['standard','chess960','bughouse'] as const){
    const table=new Table(rulesFor({...defaults(),variant,lineup:'team',side:'w'}))
    const guest=table.arrive(keys[0])!
    table.depart(guest)
    assert.deepEqual(table.snapshot('Aw').held,[])
    assert.equal(table.arrive(keys[1]),guest)
    assert.equal(table.arrive(keys[0]),undefined)
  }
})
