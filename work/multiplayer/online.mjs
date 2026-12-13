import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {click} from '../critic-play/lab.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('work/multiplayer/screens',{recursive:true})
const args=process.argv.slice(2),variant=args.includes('four')||args.includes('team')?'bughouse':args.includes('960')?'chess960':'standard'
const remote=args.includes('remote'),four=args.includes('four')
const vite=await createServer({server:{host:'127.0.0.1',port:5327,hmr:false},logLevel:'error'})
await vite.listen()
const base=vite.resolvedUrls.local[0]
const b=await browser(['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
const pages=[],errors=[]
const setup=async()=>{
  const ctx=await b.newContext({viewport:{width:1180,height:760}})
  if(!remote)await ctx.route('**://0.peerjs.com/**',r=>r.abort())
  if(!remote&&ctx.routeWebSocket)await ctx.routeWebSocket('wss://0.peerjs.com/**',ws=>ws.close())
  return ctx
}
const ctx=await setup()
const add=async(href=base,phone=false)=>{
  const c=remote&&pages.length?await setup():ctx
  const p=await c.newPage()
  p.setDefaultTimeout(41000)
  pages.push(p)
  if(phone)await p.setViewportSize({width:390,height:844})
  p.on('pageerror',e=>{errors.push(e.message);console.log('Exception',e.message)})
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('WebSocket connection'))console.log('Browser error',m.text().slice(0,130))})
  await p.goto(href)
  await init(p)
  return p
}
const init=async p=>{
  await p.waitForFunction(()=>window.game!==undefined)
  await p.evaluate(async()=>{window.rules=await import('/work/chess/index.ts')
    Object.assign(game.options,{speed:'reduced',sound:false,frequency:'off'})
    if(game.menu.draft)Object.assign(game.menu.draft,{speed:'reduced',sound:false,frequency:'off'})
  })
}
const snap=(p,name)=>p.screenshot({path:'work/multiplayer/screens/'+name+'.png'})
const dlg=(p,act)=>p.locator('dialog [data-do="'+act+'"]').click()
const nav=(p,act)=>p.locator('nav [data-do="'+act+'"]').click()
const choose=(p,k,v)=>p.locator('[data-field="'+k+'"][data-value="'+v+'"]').click()
const condition=async(p,key,arg)=>p.waitForFunction(key,arg)
const seat=p=>p.evaluate(()=>game.room.frame?.you)
const bySeat=async name=>pages[(await Promise.all(pages.map(seat))).indexOf(name)]
const ready=async p=>condition(p,()=>!game.menu.open&&!game.main.busy&&!game.match.waiting&&!game.match.disconnected&&!game.tween)
async function move(p,from,to){
  assert(p)
  await ready(p)
  const n=await p.evaluate(()=>game.match.moves(game.match.view).length)
  await click(p,from)
  await click(p,to)
  await condition(p,n=>game.match.moves(game.match.view).length===n+1,n)
}
const synced=async count=>{
  await Promise.all(pages.map(p=>condition(p,n=>game.match.turns.length===n&&!game.match.waiting,count)))
  const states=await Promise.all(pages.map(p=>p.evaluate(()=>JSON.stringify([game.match.positions.map(rules.toFen),game.match.turns.map(t=>[t.result.san,t.seed])]))))
  assert.equal(new Set(states).size,1)
  console.log('Same positions and seeds in',pages.length,'clients after',count,'plies')
}
const waitConnected=async count=>{
  await Promise.all(pages.map(p=>condition(p,n=>game.room?.frame?.online.length===n,count)))
}
try{
  const host=await add()
  await nav(host,'new')
  await choose(host,'players','online')
  await choose(host,'variant',variant)
  if(variant==='bughouse')await choose(host,'lineup',four?'four':'team')
  if(variant==='chess960')await host.locator('#scharnagl').fill('3')
  await snap(host,'online-setup-'+variant)
  await dlg(host,'apply')
  if(remote)await condition(host,()=>game.room?.signal==='cloud')
  const url=await host.locator('#manual-link').inputValue()
  assert.equal(new URL(url).pathname,new URL(base).pathname)
  assert(!url.includes('clip=')&&!url.includes('side='))
  const guest=await add(url,true)
  await snap(guest,'invite-phone')
  await dlg(guest,'apply')
  await waitConnected(2)
  console.log('Connected via',await guest.evaluate(()=>game.room.signal))
  if(four){
    await dlg(guest,'seat-Ab')
    await condition(guest,()=>game.room.frame?.you==='Ab')
    const p3=await add(url),p4=await add(url)
    await Promise.all([p3,p4].map(p=>dlg(p,'apply')))
    await waitConnected(4)
  }
  await snap(guest,'lobby-phone-'+variant)
  await snap(host,'lobby-'+variant)
  await dlg(host,'launch')
  await Promise.all(pages.map(p=>condition(p,()=>game.match.online&&!game.menu.open)))
  const aw=await bySeat('Aw'),ab=await bySeat('Ab'),bw=await bySeat('Bw'),bb=await bySeat('Bb')
  assert.ok(host===aw)
  if(variant==='bughouse'){
    const signal=async(p,code)=>{
      await p.locator('#ask-team').click()
      await p.locator('[data-signal="'+code+'"]').click()
    }
    await signal(bb,'p')
    await condition(aw,()=>game.room.frame.signals?.partner?.need==='p')
    await signal(aw,'yes')
    await condition(bb,()=>game.room.frame.signals?.mine?.answer==='yes')
    if(four)for(const p of [ab,bw])
      assert.ok(!(await p.evaluate(()=>Object.values(game.room.frame.signals).some(Boolean))))
    await signal(bb,'withdraw')
    await condition(aw,()=>!game.room.frame.signals?.partner)
    console.log('Both teammates used localised request, reply and withdrawal without occupying a move')
  }
  console.log('Playing',variant,await Promise.all(pages.map(seat)))
  if(four){
    await Promise.all([move(aw,'e2','e4'),move(bw,'e2','e4')])
    await synced(2)
    await move(ab,'d7','d5')
    await move(aw,'e4','d5')
    await synced(4)
    await ready(bb)
    await bb.locator('[data-drop="0"]').click()
    await click(bb,'c6')
    await synced(5)
    assert.equal(await bb.evaluate(()=>game.match.home.board[rules.parseSquare('c6')].id),'A:d7')
    await snap(bb,'guest-B')
    await move(bw,'d2','d4')
    await synced(6)
    await nav(bb,'room')
    await dlg(bb,'leave')
    await dlg(bb,'exit')
    pages.splice(pages.indexOf(bb),1)
    await bb.close()
    await waitConnected(3)
    await condition(host,()=>game.match.disconnected)
    const replacement=await add(url)
    await dlg(replacement,'apply')
    await waitConnected(4)
    await synced(6)
    assert.equal(await seat(replacement),'Bb')
    console.log('Replacement inherited the correct reserve and seat')
  }else if(variant==='bughouse'){
    assert.ok(bb===guest)
    await move(aw,'a2','a4')
    await synced(3)
    await move(bb,'b7','b6')
    await synced(5)
    await snap(bb,'online-team')
    assert.deepEqual(await bb.evaluate(()=>game.match.moves(1).map(m=>m.before.turn)),['w','b','w'])
  }else if(variant==='chess960'){
    await move(aw,'f1','g1')
    await synced(1)
    assert.match(await ab.evaluate(()=>game.match.turns[0].result.san),/^O-O/)
  }else{
    await move(aw,'e2','e4')
    await synced(1)
    await nav(aw,'library')
    await move(ab,'e7','e5')
    await condition(aw,()=>game.room.record.turns.length===2&&game.match.turns.length===1)
    await aw.keyboard.press('Escape')
    await synced(2)
    await snap(ab,'guest-phone')
    await ab.reload()
    await init(ab)
    await dlg(ab,'apply')
    await waitConnected(2)
    await synced(2)
    console.log('Guest recovered in the same tab')
    if(!remote||args.includes('recover')){
      await aw.reload()
      await init(aw)
      await dlg(aw,'resume')
      await waitConnected(2)
      await synced(2)
      console.log('Host recovered in the same tab')
    }
    await move(aw,'g1','f3')
    await synced(3)
  }
  const who=pages[1]
  await ready(who)
  await nav(who,'resign')
  await dlg(who,'giveup')
  await Promise.all(pages.map(p=>condition(p,()=>game.match.outcome?.reason==='resign'&&document.querySelector('dialog.result[open]'))))
  for(const p of pages)await dlg(p,'again')
  await Promise.all(pages.map(p=>condition(p,()=>game.room.frame.round===2&&!game.menu.open&&game.match.turns.length<=(game.match.bughouse&&game.match.options.lineup==='team'?1:0))))
  assert.deepEqual(errors,[])
  console.log('Synchronized resignation and unanimous rematch')
}catch(error){
  for(const [i,p] of pages.entries()){
    await snap(p,'failure-'+i).catch(()=>{})
    console.log('State',i,await p.evaluate(()=>({signal:game.room?.signal,error:game.room?.problem,f:game.room?.frame?.you,held:game.room?.frame?.held,online:game.room?.frame?.online,view:game.match.view,modal:game.menu.open&&game.menu.mode,sel:game.selection?.square,turn:game.match.home.turn,turns:game.match.turns.map(t=>t.result.san),paused:game.match.disconnected,waiting:game.match.waiting})).catch(()=>null))
  }
  throw error
}finally{
  await b.close()
  await vite.close()
}
