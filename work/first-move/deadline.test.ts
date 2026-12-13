import assert from 'node:assert/strict'
import test, { type TestContext } from 'node:test'
import { createBot, createPosition, legalMoves, play, type Move } from '../chess'

function held(t:TestContext) {
  const instances:Held[]=[]
  class Held {
    stopped = 0
    messages = 0
    onmessage?: (event:{data:Move|null})=>void
    onerror?: (event:{preventDefault:()=>void})=>void
    constructor(){instances.push(this)}
    postMessage(){this.messages++}
    terminate(){this.stopped++}
  }
  const before=Object.getOwnPropertyDescriptor(globalThis,'Worker')
  Object.defineProperty(globalThis,'Worker',{value:Held,configurable:true})
  t.mock.timers.enable({apis:['setTimeout']})
  t.after(()=>{
    if(before)Object.defineProperty(globalThis,'Worker',before)
    else Reflect.deleteProperty(globalThis,'Worker')
  })
  return instances
}

test('a stuck worker produces a legal reply without needing a second script or accepting late answers',async t=>{
  const workers=held(t)
  const pos=createPosition()
  const bot=createBot()
  const reply=bot.choose(pos,'intermediate')
  t.mock.timers.tick(4499)
  assert.equal(workers[0].stopped,0)
  t.mock.timers.tick(1)
  assert.equal(workers[0].stopped,1)
  workers[0].onmessage?.({data:null})
  const first=await reply
  assert.ok(first)
  const next=play(pos,first).position
  assert.ok(await bot.choose(next,'casual'))
  assert.equal(workers.length,1)
  bot.dispose()
})

test('a replaced worker cannot interrupt the next game and a successful worker stays warm',async t=>{
  const workers=held(t)
  const pos=createPosition('bughouse')
  const bot=createBot()
  const old=bot.choose(pos,'strong')
  t.mock.timers.tick(4300)
  const current=bot.choose(pos,'strong',{timeMs:2000})
  assert.equal(await old,null)
  workers[0].onerror?.({preventDefault(){}})
  t.mock.timers.tick(5999)
  assert.equal(workers[1].stopped,0)
  const move=legalMoves(pos)[0]
  workers[1].onmessage?.({data:move})
  assert.equal(await current,move)
  t.mock.timers.tick(15000)
  assert.equal(workers[1].stopped,0)
  const third=bot.choose(pos,'strong')
  assert.equal(workers.length,2)
  assert.equal(workers[1].messages,2)
  bot.dispose()
  assert.equal(await third,null)
  assert.equal(workers[1].stopped,1)
})

test('a cancellation at the deadline supersedes local search',async t=>{
  held(t)
  const bot=createBot()
  const reply=bot.choose(createPosition('chess960',12),'casual')
  t.mock.timers.tick(4500)
  bot.cancel()
  assert.equal(await reply,null)
  bot.dispose()
})
