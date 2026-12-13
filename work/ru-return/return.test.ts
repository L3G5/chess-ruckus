import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import type {DataConnection,Peer} from 'peerjs'
import {Transport,type Link} from '../../src/online/transport'
import {Room} from '../../src/online/room'
import {defaults} from '../../src/game/options'
import {roomMemory} from '../../src/online/invite'
import {roomMessage} from '../../src/ui/rooms'
import {roomRu} from '../../src/i18n/rooms'

/** Drive the guest's retry clock without touching a network or a real tab. */
function timers(fn:(later:Map<number,()=>void>)=>void){
  const old=Object.getOwnPropertyDescriptor(globalThis,'window')
  let n=0
  const later=new Map<number,()=>void>()
  const clock={
    setTimeout:(cb:()=>void)=>{later.set(++n,cb);return n},
    clearTimeout:(id:number)=>later.delete(id),
    clearInterval:()=>{},
  }
  Object.defineProperty(globalThis,'window',{value:clock,configurable:true})
  try{fn(later)}finally{
    if(old)Object.defineProperty(globalThis,'window',old)
    else Reflect.deleteProperty(globalThis,'window')
  }
}

test('a guest with no board yet retries the route once, keeps the seat and explains how to change browsers',()=>{
  timers(later=>{
    const room=Room.join('rejoin'),pipe=room['pipe'],send=pipe['hooks'].status
    const key=room['key']
    let attempts=0
    pipe.reconnect=()=>{attempts++;send('connecting')}
    send('connecting')
    send('route')
    send('route')
    assert.equal(later.size,1)
    assert.equal(room.retrying,true)
    assert.match(roomMessage(room),/Trying again/)
    assert.ok(roomRu[roomMessage(room)])
    const [retry]=later.values()
    retry()
    assert.equal(attempts,1)
    assert.equal(room.retrying,false)
    assert.equal(room['key'],key)
    send('route')
    assert.equal(later.size,0)
    assert.match(roomMessage(room),/connect to the host/)
    assert.ok(roomRu[roomMessage(room)])
    room.reconnect()
    assert.equal(attempts,2)
    assert.equal(room['key'],key)
  })
})

test('loading, registration, downloads and invalid seats have distinct bilingual messages',()=>{
  timers(later=>{
    const room=Room.join('empty'),status=room['pipe']['hooks'].status
    const messages=new Set<string>()
    for(const state of ['missing','webRTC','inuse','download','loading','service','connecting'] as const){
      status(state)
      assert.equal(room.retrying,false)
      messages.add(roomMessage(room))
      assert.ok(roomRu[roomMessage(room)])
    }
    assert.equal(messages.size,7)
    status('route')
    assert.equal(later.size,1)
    room.close(false)
    assert.equal(later.size,0)
  })
})

test('temporary service failures get two new attempts with the same seat before the manual retry',()=>{
  timers(later=>{
    const room=Room.join('initial'),pipe=room['pipe'],send=pipe['hooks'].status
    const key=room['key']
    let count=0
    pipe.reconnect=()=>{count++;send('service')}
    for(let i=1;i<=2;i++){
      send('unreachable')
      send('unreachable')
      assert.equal(later.size,1)
      assert.equal(room.retrying,true)
      assert.ok(roomRu[roomMessage(room)])
      assert.match(roomMessage(room),/service didn’t answer/)
      const [again]=later.values()
      again()
      assert.equal(count,i)
      assert.equal(room.retrying,false)
      assert.equal(room['key'],key)
    }
    send('unreachable')
    assert.equal(room.retrying,false)
    assert.match(roomMessage(room),/service is unavailable/)
    assert.ok(roomRu[roomMessage(room)])
    assert.equal(later.size,0)
    room.reconnect()
    assert.equal(count,3)
    room.close(false)
  })
})

test('a late server reply keeps the new path instead of launching a duplicate dial',()=>{
  timers(later=>{
    const room=Room.join('late')
    const send=room['pipe']['hooks'].status
    send('unreachable')
    assert.equal(later.size,1)
    send('connecting')
    assert.equal(later.size,0)
    assert.equal(room.retrying,false)
    assert.match(roomMessage(room),/Connecting to the host/)
    room.close(false)
  })
})

function channel(){
  const rtc=Object.assign(new EventTarget(),{connectionState:'connecting'})
  const conn=Object.assign(new EventEmitter(),{
    peerConnection:rtc,open:false,
    close(){conn.open=false;conn.emit('close')},
  })
  // Before open, some browsers report failure only on the RTC object.
  const reject=()=>{rtc.connectionState='failed';rtc.dispatchEvent(new Event('connectionstatechange'))}
  return {reject,conn,data:conn as unknown as DataConnection}
}

test('an early channel failure is reported once even when more events arrive',()=>{
  const peer={} as Peer
  const pipe=new Transport('test',false,{status:()=>{},linked:()=>assert.fail('failed channel became live')})
  pipe['peer']=peer
  const first=channel()
  let failed=0
  pipe['attach'](first.data,peer,()=>failed++)
  first.reject()
  first.conn.emit('error')
  first.conn.emit('close')
  first.conn.emit('open')
  assert.equal(failed,1)
  const stale=channel()
  pipe['attach'](stale.data,peer,()=>failed++)
  pipe['peer']={} as Peer
  stale.reject()
  assert.equal(failed,1)
})

test('a host retains all other live guests if one channel fails',()=>{
  const peer={} as Peer
  const live=new Set<Link>()
  const pipe=new Transport('test',true,{status:()=>assert.fail('host lost the room'),linked:link=>{
    live.add(link)
    link.ended=()=>live.delete(link)
  }})
  pipe['peer']=peer
  const friends=[channel(),channel(),channel()]
  for(const guest of friends){
    pipe['attach'](guest.data,peer)
    guest.conn.open=true
    guest.conn.emit('open')
  }
  assert.equal(live.size,3)
  friends[1].reject()
  friends[1].reject()
  assert.equal(live.size,2)
  assert.deepEqual(friends.map(g=>g.conn.open),[true,false,true])
})

test('only an up-to-date room saved by this tab warrants advice to reload',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
  const map=new Map<string,string>()
  let blocked=false
  const storage={
    getItem:(name:string)=>map.get(name)??null,
    setItem:(name:string,value:string)=>{if(blocked)throw Error('Storage full');map.set(name,value)},
  }
  Object.defineProperty(globalThis,'sessionStorage',{value:storage,configurable:true})
  try{
    const host=Room.host({...defaults(),side:'w'}),guest=Room.join(host.code)
    const table=host['table']!
    const save=()=>roomMemory(host.code,'host',JSON.stringify(table.save()))
    assert.equal(host.mayRestore,false)
    assert.equal(guest.mayRestore,true)
    save()
    assert.equal(host.mayRestore,true)
    table.arrive('a'.repeat(32))
    table.act('Aw',{type:'start'})
    table.act('Aw',{type:'play',move:{from:12,to:28},round:1,ply:0})
    assert.equal(table.match.turns.length,1)
    blocked=true
    save()
    assert.equal(host.mayRestore,false)
    assert.equal(Room.join('other').mayRestore,false)
    blocked=false
    save()
    assert.equal(host.mayRestore,true)
    assert.equal(Room.restore(host.code)?.['table']?.match.turns[0]?.result.san,'e4')
  }finally{
    if(old)Object.defineProperty(globalThis,'sessionStorage',old)
    else Reflect.deleteProperty(globalThis,'sessionStorage')
  }
})
