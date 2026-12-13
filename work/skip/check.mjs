import {withReel} from '../russian-comedy/preview.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const root='work/skip/screens'
mkdirSync(root,{recursive:true})
await withReel('skip',async({p,url,el,view,engine})=>{
  const open=async(lang='ru')=>{
    await p.goto(url+'?lang='+lang)
    p.setDefaultTimeout(45000)
    await p.waitForFunction(()=>window.game?.time>80)
    await p.keyboard.press('Shift')
    await p.waitForFunction(()=>game.sound.context?.state==='running')
  }
  // Legal Classic opening. Pin a real two-line reading so the caption
  // test is independent of the director's random decision to stay quiet.
  async function take(variant='standard',style='court',players='local'){
    await p.evaluate(({variant,style,players})=>{
      const g=game
      g.begin({...g.options,style,players,variant,lineup:'four',turnBoard:false,frequency:'normal',
        sound:true,slowCaptures:true,speed:'normal',autoZoom:true,zoomMoves:false,side:'w'},new Map())
      g.match.push(0,{from:12,to:28},43)
      g.match.push(0,{from:51,to:35},44)
      g.apply(g.options,new Map(),true)
      const decide=g.director.afterMove
      g.director.afterMove=(_,r)=>({lines:[
        {speaker:r.piece,square:28,text:'I clock out at five.'},
        {speaker:r.captured,square:35,text:'Here’s five. You’re off!'},
      ]})
      const land=g.main.onLand
      window.lands=[]
      g.main.onLand=(turn,scene)=>{lands.push(turn.result.san);land(turn,scene)}
      g.perform(0,{from:28,to:35},36)
      g.director.afterMove=decide
      window.start=g.time
      // Keep the phone screenshot at the first line even if software
      // rendering takes longer than the entire scene. Landing releases it.
      let clock=start
      const take=g.main.playing
      Object.defineProperty(g,'time',{configurable:true,get:()=>clock,
        set:t=>{clock=g.main.playing===take?Math.min(start+840,t):t}})
      window.firstScore=[...g.sound.active].find(v=>v.track.channel==='board')?.track
      if(!firstScore||g.main.motion?.dialogue!==true)throw Error('missing score or reading')
    },{variant,style,players})
  }
  const skip=el('#skip')
  const shot=async(name)=>{
    await skip.waitFor()
    const hit=await skip.evaluate(b=>{
      const r=b.getBoundingClientRect()
      return [r.left+3,r.right-3].flatMap(x=>[r.top+2,r.bottom-2].map(y=>b.contains(document.elementFromPoint(x,y))))
    })
    assert.doesNotMatch(await el('#format').innerText(),/undefined/)
    assert.ok(hit.every(Boolean),name+' tap area '+hit)
    await p.waitForFunction(()=>game.time-start>=835)
    await p.screenshot({path:root+'/'+engine+'-'+name+'.png'})
  }
  const result=()=>p.evaluate(()=>({
    lands,active:game.main.busy,zoom:game.main.tracking,
    board:game.match.turns.map(t=>t.result.san),
    speaking:!document.getElementById('bubble').hidden,
    remarks:game.match.turns[2].remarks.map(l=>l.text),
    score:[...game.sound.active].some(v=>v.track===firstScore)||game.sound.held.has(firstScore),
    elapsed:game.time-start,settings:[game.options.slowCaptures,game.options.autoZoom],
  }))
  const settled=async(name)=>{
    const r=await result()
    assert.deepEqual(r.lands,['exd5'])
    assert.equal(r.active||r.zoom||r.speaking||r.score,false,name+' '+JSON.stringify(r))
    assert.deepEqual(r.settings,[true,true])
    assert.deepEqual(r.remarks,['I clock out at five.','Here’s five. You’re off!'])
    assert.deepEqual(r.board,['e4','d5','exd5'])
    assert.ok(await skip.isHidden())
    console.log(name,engine,'landed in',Math.floor(r.elapsed),'ms')
  }

  await view(390,844)
  await open()
  await take()
  await shot('small')
  assert.equal((await skip.innerText()).trim(),'Дальше')
  await skip.click()
  await settled('small')
  await p.keyboard.press('s')
  assert.deepEqual((await result()).lands,['exd5'])
  await p.keyboard.press('v')
  await el('#exchange p').first().waitFor()
  assert.ok((await el('#exchange').innerText()).includes('Я сегодня до пяти.'))
  assert.equal(await el('#exchange p').count(),2)
  await p.keyboard.press('Escape')

  await view(1280,800)
  await open('en')
  await take('standard','modern')
  await shot('desk')
  await p.keyboard.press('h')
  await p.waitForFunction(()=>game.paused&&game.sound.paused)
  await p.keyboard.press('s')
  assert.ok((await result()).active)
  await p.keyboard.press('Escape')
  await p.waitForFunction(()=>!game.paused&&!game.sound.paused)
  await p.keyboard.press('s')
  await settled('history')

  await view(345,735)
  await open()
  await take('bughouse','medieval')
  await shot('tandem')
  // Press the physical S while a different move on B is in flight.
  const partner=await p.evaluate(()=>{
    game.perform(1,{from:12,to:28},670)
    const before=game.partner.playing,until=game.partner.finalTime
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'ы',code:'KeyS',bubbles:true}))
    return Boolean(before&&game.partner.playing===before&&until===game.partner.finalTime&&
      game.match.positions[1].pockets.b.length===1&&!game.main.busy&&game.match.turns.length===4)
  })
  assert.ok(partner,'unchanged partner clock and a single parcel')
  await p.waitForFunction(()=>!game.partner.busy)
  console.log(engine,'partner landed independently')

  await view(844,390)
  await open('en')
  await take('standard','festival','cpu')
  await shot('landscape')
  const timer=await p.evaluate(()=>{
    const job=game.jobs[0]
    const delay=job.readyAt-game.time
    document.getElementById('skip').click()
    return [delay,job.readyAt-game.time,job===game.jobs[0]]
  })
  assert.ok(timer[0]>timer[1]&&timer[1]<=280&&timer[2],JSON.stringify(timer))
  await p.waitForFunction(()=>game.match.turns.length===4)
  console.log(engine,'bot delay before and after',timer.slice(0,2))
})
