// Optional connection check. Only talks to another newly created test peer.
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
const b=await browser()
try{
  const pages=await Promise.all([b.newPage(),b.newPage()])
  const room='ruckus-test-'+crypto.randomUUID()
  await Promise.all(pages.map(async (p,i)=>{
    p.on('console',m=>{if(m.type()==='error')console.log('Peer error',m.text().slice(0,64))})
    await p.addScriptTag({path:'node_modules/peerjs/dist/peerjs.min.js'})
    const result=await p.evaluate(({room,i})=>new Promise(resolve=>{
      const peer=window.localPeer=new Peer(room+i,{secure:true})
      peer.on('connection',c=>{c.on('data',d=>c.send('reply '+d))})
      peer.on('open',()=>resolve('open'))
      peer.on('error',e=>resolve(e.type))
      setTimeout(()=>resolve('timeout'),20000)
    }),{room,i})
    assert.equal(result,'open')
  }))
  const data=await pages[1].evaluate(id=>new Promise(resolve=>{
    const c=localPeer.connect(id,{reliable:true,serialization:'json'})
    c.on('open',()=>c.send('check'))
    c.on('data',d=>resolve(d))
    c.on('error',e=>resolve(e.type))
    setTimeout(()=>resolve('timeout'),25000)
  }),room+'0')
  assert.equal(data,'reply check')
  console.log('Browser profiles exchanged a packet over the PeerJS cloud connection.')
}finally{
  await Promise.allSettled(b.contexts().flatMap(context=>context.pages().map(p=>p.evaluate(()=>window.localPeer?.destroy()))))
  await b.close()
}
