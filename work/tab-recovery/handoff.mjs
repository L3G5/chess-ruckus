import assert from 'node:assert/strict'
import {lab,stamp,wait} from '../critic-tables/lab.mjs'

// Exercise the actual transport in lightweight tabs without relying on reload
// timing. No PeerJS, no outbound network, and lose *every* local bye packet.
await lab(async({ctx,base})=>{
  const errors=[]
  await ctx.route(base+'room.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>test</title>'}))
  await ctx.addInitScript(()=>{
    Object.defineProperty(window,'RTCPeerConnection',{value:undefined})
    const send=BroadcastChannel.prototype.postMessage
    BroadcastChannel.prototype.postMessage=function(packet){
      if(packet.type!=='bye'&&!window.muted)send.call(this,packet)
    }
    window.addEventListener('pagehide',e=>{if(!e.persisted)window.room?.close(false)})
  })
  const attach=async(page,options)=>{
    await page.evaluate(async({code,session,host,unlocked})=>{
      if(unlocked)Object.defineProperty(navigator,'locks',{value:undefined})
      if(session)for(const [k,v] of Object.entries(session))sessionStorage.setItem(k,v)
      const {Room}=await import('/src/online/room.ts')
      window.room=code?(host?Room.restore(code):Room.join(code)):
        Room.host({players:'online',variant:'bughouse',lineup:'four',side:'w',index:518,level:'casual'})
      room.start()
    },options)
  }
  const add=async(options={})=>{
    const page=await ctx.newPage()
    page.setDefaultTimeout(6000)
    page.on('pageerror',error=>errors.push(error.message))
    await page.goto(base+'room.html')
    await attach(page,options)
    return page
  }
  const code=p=>p.evaluate(()=>room.code)
  const session=p=>p.evaluate(()=>({...sessionStorage}))
  const seat=p=>p.evaluate(()=>room.frame?.you)
  const host=await add(),first=await code(host),guest=await add({code:first})
  await wait(guest,()=>room.frame?.you==='Bb')
  const black=await add({code:first})
  await wait(black,()=>room.frame?.you==='Ab')
  const white=await add({code:first})
  await wait(white,()=>room.frame?.you==='Bw')
  const pages=[host,guest,black,white]
  const sync=async n=>{
    await Promise.all(pages.map(p=>wait(p,n=>room.playing&&room.complete&&!room.pending&&!room.problem&&room.record.turns.length===n,n)))
    assert.deepEqual(await Promise.all(pages.map(seat)),['Aw','Bb','Ab','Bw'])
    const records=await Promise.all(pages.map(p=>p.evaluate(()=>room.record.turns.map(t=>[t.board,t.result.san,t.seed]))))
    for(const copy of records)assert.deepEqual(copy,records[0])
  }
  const play=async(p,from,to,ply)=>p.evaluate(({from,to,ply})=>room.act({type:'play',round:1,ply,move:{from,to}}),{from,to,ply})
  await host.evaluate(()=>room.act({type:'start'}))
  await sync(0)
  await play(host,12,28,0) // A e4
  await sync(1)

  // Same tab key in another room must have an independent seat.
  const other=await add(),second=await code(other)
  const key=(await session(guest))['ruckus:guest:'+first]
  assert.ok(key)
  const secondGuest=await add({code:second,session:{['ruckus:guest:'+second]:key}})
  await wait(secondGuest,()=>room.frame?.you==='Bb')
  stamp('Independent rooms connected')

  const reload=async(p,n)=>{
    await p.reload()
    await attach(p,{code:first,host:p===host})
    await sync(n)
    assert.deepEqual(await other.evaluate(()=>[...room.frame.online,room.record.turns.length]),['Aw','Bb',0])
    assert.equal(await seat(secondGuest),'Bb')
    stamp('Reloaded',await seat(p),'and recovered',n,n===1?'ply':'plies')
  }
  for(const p of [guest,host,guest,host])await reload(p,1)

  // Clone session storage exactly, even after the original has reloaded.
  // The original stops sending anything while its duplicate tries to join.
  await guest.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    window.muted=true
  })
  const clone=await add({code:first,session:await session(guest)})
  await wait(clone,()=>!!room.problem)
  assert.equal(await clone.evaluate(()=>room.problem),'duplicate')
  await guest.evaluate(()=>{window.muted=false})
  await clone.close()
  await sync(1)
  await play(black,52,36,1) // A ...e5
  await sync(2)
  await play(white,11,27,0) // B d4
  await sync(3)
  await play(guest,51,35,1) // B ...d5, from the original occupant
  await sync(4)
  stamp('Live, silent guest kept the seat, including after persisted pagehide')

  const duplicateHost=await add({code:first,host:true,session:await session(host)})
  await wait(duplicateHost,()=>room.signal==='inuse')
  await play(host,6,21,2) // A Nf3
  await sync(5)
  assert.equal(await duplicateHost.evaluate(()=>room.frame.online.length),1)
  await duplicateHost.close()
  stamp('The original host retained authority')
  await reload(black,5)
  await reload(host,5)

  // A refused clone may explicitly reconnect after the real host leaves.
  const standby=await add({code:first,host:true,session:await session(host)})
  await wait(standby,()=>room.signal==='inuse')
  await host.close()
  await wait(guest,()=>room.problem==='lost')
  await standby.evaluate(()=>room.reconnect())
  pages[0]=standby
  await sync(5)
  stamp('The waiting host could reconnect after the original exited')

  const older=await add({unlocked:true})
  const client=await add({code:await code(older),unlocked:true})
  await wait(client,()=>room.frame?.you==='Bb')
  assert.equal(await client.evaluate(()=>room.signal),'tab')
  stamp('Local play still works without Web Locks')
  assert.deepEqual(errors,[])
},Number(process.env.PORT||5819))
