// Both teams recapture the same black d-pawn. Follow it in both directions.
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {silentRecord,findMove} from '../game-notation/fixture.mjs'

const score='A:e2e4 A:d7d5 A:e4d5 B:e2e4 B:P@d5 B:e4d5 A:P@e6 A:d5e6 B:P@c6'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const home='work/bughouse-trail'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache',logLevel:'error'})
await server.listen()
const b=await browser()
mkdirSync(home+'/screens',{recursive:true})
try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(27000)
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>window.game)
  const history=await silentRecord(p,score)
  await p.evaluate(()=>{
    const marker=document.createElement('canvas')
    marker.width=marker.height=120
    const ctx=marker.getContext('2d')
    ctx.fillStyle='#88e9df';ctx.fillRect(0,0,120,120)
    ctx.font='bold 50px serif';ctx.fillStyle='#20112a';ctx.fillText('d7',35,73)
    game.photos.set('A:d7',marker.toDataURL())
  })
  const key=name=>p.locator('[data-film='+name+']')
  const pic=async label=>{
    await p.waitForTimeout(190)
    await p.screenshot({path:home+'/screens/'+engine+'-'+label+'.png'})
  }
  const check=async(i,small=false)=>{
    const s=await p.evaluate(()=>{
      const lib=game.menu.library,t=lib.turn
      const traveler=t.result.captured??t.result.piece
      const row=document.querySelector('.journey'),links=Array.from(row.querySelectorAll('button'))
      const board=lib.theatre.stage
      const box=row.getBoundingClientRect()
      const controls=document.querySelector('.takes-bar').getBoundingClientRect()
      const shelf=document.querySelector('.programme').getBoundingClientRect()
      return {gap:shelf.top-controls.bottom,id:traveler.id,actor:board.actors.has(traveler.id),index:game.match.turns.indexOf(t),
        san:t.result.san,board:t.board,history:game.match.turns.map(t=>t.result.san),
        width:box.width,space:row.clientWidth-row.scrollWidth,
        center:row.querySelector('b').getBoundingClientRect().width,
        buttons:links.map(el=>el.title),photo:!!row.querySelector('img.face-thumb'),
        selected:document.querySelectorAll('#reel-list [aria-pressed=true]').length,
        lines:document.querySelectorAll('#exchange p').length}
    })
    assert.equal(s.id,'A:d7')
    assert.equal(s.index,i)
    assert.equal(s.actor,true)
    assert.equal(s.photo,true)
    assert.ok(s.gap>=0,JSON.stringify(s))
    assert.deepEqual(s.history,history)
    assert.equal(s.lines,0)
    assert.ok(s.space>=-1,JSON.stringify(s))
    assert.ok(s.center>10,JSON.stringify(s))
    assert.equal(s.buttons.length,i===2||i===8?1:2)
    if(!small)assert.equal(s.selected,i===2?1:0)
    console.log(engine,i,s.board?'B':'A',s.san,s.buttons.join(' / '))
  }
  const hit=await findMove(p,'A · 2. exd5')
  await hit.tap()
  await check(2)
  await pic('start')
  for(const i of [4,5,6,7,8]){
    await key('journey-next').tap()
    await check(i)
    if(i===4)await pic('on-b')
    if(i===5)await key('locale').tap()
    if(i===6)await pic('back-on-a')
  }
  await key('clear').tap()
  await p.setViewportSize({width:320,height:568})
  await pic('end')
  for(const i of [7,6,5,4,2]){
    await key('journey-prev').tap()
    await check(i,true)
    if(i===7)await pic('small')
  }
  await key('journey-next').tap()
  await key('vary').tap()
  assert.equal(await key('recorded').count(),1)
  await key('recorded').tap()
  await check(4,true)
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>!game.paused)
  assert.equal(await p.evaluate(()=>game.match.view),0)
  assert.deepEqual(errors,[])
}finally{
  await b.close()
  await server.close()
}
