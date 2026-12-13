import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import type {DataConnection,Peer} from 'peerjs'
import type {Frame} from './isolated'
import {Transport,type Link} from '../../src/online/transport'

function channel(){
  const sent:unknown[]=[]
  const conn=Object.assign(new EventEmitter(),{
    peerConnection:new EventTarget(),open:false,closed:0,
    send(data:unknown){sent.push(data)},
    close(){conn.open=false;conn.closed++;conn.emit('close')},
  })
  const open=()=>{conn.open=true;conn.emit('open')}
  return {conn,open,data:conn as unknown as DataConnection,sent}
}

function host(t:(args:{
  pipe:Transport,seats:Set<Link>,attempt:()=>ReturnType<typeof channel>,
  timeouts:Map<number,()=>void>,steps:string[]
})=>void){
  const old=Object.getOwnPropertyDescriptor(globalThis,'window')
  let n=0
  const timeouts=new Map<number,()=>void>()
  const steps:string[]=[]
  Object.defineProperty(globalThis,'window',{configurable:true,value:{
    setTimeout:(fn:()=>void,ms:number)=>{
      assert.equal(ms,30000)
      timeouts.set(++n,fn)
      return n
    },
    clearTimeout:(id:number)=>timeouts.delete(id),
    clearInterval:()=>{},
  }})
  try{
    const seats=new Set<Link>()
    const pipe=new Transport('two',true,{status:()=>assert.fail('a single guest affected signaling'),linked:link=>{
      seats.add(link)
      link.ended=()=>seats.delete(link)
    }})
    const peer={destroy(){steps.push('destroy')}} as unknown as Peer
    pipe['peer']=peer
    pipe['hostFrame']={
      peer:{} as Frame['peer'],
      dispose(){steps.push('dispose')},
      clone(data){steps.push('copy');return structuredClone(data)},
    }
    const attempt=()=>{
      const c=channel()
      pipe['attach'](c.data,peer)
      return c
    }
    t({pipe,seats,attempt,timeouts,steps})
  }finally{
    if(old)Object.defineProperty(globalThis,'window',old)
    else Reflect.deleteProperty(globalThis,'window')
  }
}

test('a host can expire one incomplete handshake and keep playing in the same room',()=>{
  host(({pipe,seats,attempt,timeouts,steps})=>{
    const slow=attempt(),friend=attempt()
    assert.equal(timeouts.size,2)
    friend.open()
    assert.equal(timeouts.size,1)
    const [expire]=timeouts.values()
    expire()
    assert.equal(timeouts.size,0)
    assert.equal(slow.conn.closed,1)
    assert.equal(friend.conn.closed,0)
    assert.equal(pipe['negotiating'].size,0)
    assert.deepEqual(steps,[])
    slow.open() // a delayed browser event cannot revive a closed attempt
    assert.equal(seats.size,1)
    const data={moves:[{to:'a4'}]}
    for(const guest of seats)guest.send(data)
    assert.deepEqual(friend.sent,[data])
    data.moves[0].to='b2'
    assert.deepEqual(friend.sent,[{moves:[{to:'a4'}]}])
    const back=attempt()
    back.open()
    assert.equal(seats.size,2)
    assert.equal(timeouts.size,0)
    pipe.close()
    pipe.close()
    assert.equal(seats.size,0)
    assert.deepEqual(steps,['copy','destroy','dispose'])
  })
})

test('closing a room disposes failed and pending connection documents before the host frame',()=>{
  host(({pipe,attempt,timeouts,steps})=>{
    const pending=attempt(),failed=attempt()
    pending.conn.on('close',()=>steps.push('close'))
    failed.conn.emit('error',new Error('Negotiation failed'))
    assert.equal(failed.conn.closed,1)
    assert.equal(timeouts.size,1)
    assert.equal(pipe['negotiating'].size,1)
    pipe.close()
    assert.equal(pipe['hostFrame'],undefined)
    assert.equal(pipe['negotiating'].size,0)
    assert.equal(pending.conn.closed,1)
    assert.equal(timeouts.size,0)
    assert.deepEqual(steps,['close','destroy','dispose'])
  })
})
