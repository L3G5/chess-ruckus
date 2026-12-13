import assert from 'node:assert/strict'
import {test} from 'node:test'
import {defaults} from '../../src/game/options'
import {roomRu} from '../../src/i18n/rooms'
import {invitation,newCode,pretty,token} from '../../src/online/invite'
import {Room} from '../../src/online/room'
import {joinPanel,joinPrompt,roomMessage} from '../../src/ui/rooms'

test('the returning guest prompt follows only the current code and keeps saved data private',()=>{
  const old=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage')
  const code=newCode(),other=newCode(),guest=token(),saved='private host record'
  const memory=new Map([['ruckus:guest:'+code,guest]])
  let blocked=false
  const storage={getItem:(key:string)=>{
    if(blocked)throw new Error('Storage is unavailable')
    return memory.get(key)??null
  }}
  Object.defineProperty(globalThis,'sessionStorage',{value:storage,configurable:true})
  try{
    for(const input of [code,pretty(code).toLowerCase(),invitation('http://127.0.0.1/',code,'ru')]){
      const prompt=joinPrompt(input)
      assert.equal(prompt.label,'Rejoin room')
      assert.equal(roomRu[prompt.label],'Вернуться')
      assert.match(prompt.tip,/Try to return.*even if the room is full/)
      assert.match(roomRu[prompt.tip],/Попробуйте вернуться.*даже если все места заняты/)
      assert.equal(prompt.resume,false)
      assert.ok(!joinPanel(prompt).includes(guest))
    }
    for(const input of ['',other,code.slice(1)]){
      const prompt=joinPrompt(input)
      assert.equal(prompt.label,'Join room')
      assert.match(prompt.tip,/open seat/)
    }
    memory.set('ruckus:host:'+code,saved)
    const host=joinPrompt(code)
    assert.equal(host.resume,true)
    assert.equal(host.label,'Resume as host')
    assert.match(host.tip,/restore the moves and seats/)
    assert.match(roomRu[host.tip],/восстановить ходы и места/)
    assert.match(joinPanel(host),/Join as a guest/)
    assert.ok(!joinPanel(host).includes(saved))
    blocked=true
    assert.equal(joinPrompt(code).label,'Join room')
    assert.equal(joinPrompt(code).resume,false)
  }finally{
    if(old)Object.defineProperty(globalThis,'sessionStorage',old)
    else Reflect.deleteProperty(globalThis,'sessionStorage')
  }
})

test('the host sees what starting would do until a guest accepts or declines the swap',()=>{
  const room=Room.host({...defaults(),variant:'bughouse',lineup:'four'})
  const table=room['table']!
  for(let i=0;i<3;i++)table.arrive(token())
  const banner=()=>{
    room.frame=table.snapshot('Aw')
    return roomMessage(room)
  }
  const ready=banner()
  assert.match(ready,/Ready to start/)
  for(const type of ['decline','accept'] as const){
    assert.equal(table.act('Bb',{type:'swap',seat:'Ab'}),'ok')
    const warning=banner()
    assert.match(warning,/Starting now cancels the seat swap request/)
    assert.match(roomRu[warning],/обмен местами отменится/)
    assert.equal(table.act('Ab',{type,id:room.frame!.swap!.id}),'ok')
    assert.equal(banner(),ready)
  }
})
