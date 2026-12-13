import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const server=await createServer({server:{host:'127.0.0.1',port:5440,hmr:false},logLevel:'error'})
await server.listen()
const b=await browser()
const engine=process.env.RUCKUS_BROWSER||'chromium'
const folder='work/russian-comedy/screens/'+engine+'-live-'
mkdirSync('work/russian-comedy/screens',{recursive:true})
try {
  const p=await b.newPage({viewport:{width:1140,height:786}})
  p.setDefaultTimeout(17000)
  const faults=[]
  p.on('pageerror',err=>faults.push(err.message))
  p.on('console',m=>{if(m.type()==='error')faults.push(m.text().slice(0,80))})
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.keyboard.press('Tab')
  await p.evaluate(async()=>{
    const {situation,choices}=await import('/work/russian-comedy/positions.ts')
    const {t}=await import('/src/i18n/index.ts')
    const game=window.game
    game.sound.unlock()
    window.scoreEvents=[]
    const line=game.sound.line.bind(game.sound)
    game.sound.line=(score,pan)=>{
      window.scoreEvents.push([score.hits.length,pan])
      line(score,pan)
    }
    // The production session uses requestAnimationFrame. Keep the clock
    // still between samples so both actors use exactly the same pose time.
    Object.defineProperty(game,'paused',{configurable:true,get(){return window.freeze||game.menu.open}})
    window.advance=dt=>{
      game.time+=dt
      game.main.tick(game.time)
      game.partner?.tick(game.time)
      game.voice.tick(game.time)
      game.main.tick(game.time)
    }
    window.rehearse=(key,row,custom={})=>{
      window.freeze=true
      if(game.menu.open)game.menu.close()
      const {initial,o,match,move}=situation(key)
      const {draws,scene}=choices(key).get(row)
      const settings={...o,style:'medieval',speed:'normal',zoomAntics:true,...custom}
      game.begin(settings,new Map(),initial)
      game.match=match
      game.apply(settings,new Map(),true)
      game.director.random=()=>draws.shift()??0
      window.scoreEvents.length=0
      // Stunt zero plays the original live exchange. The other nine
      // impersonations carry their own scripts, checked in yard-live.
      game.perform(0,move,key==='mock'?0:key==='deliver'?45:42)
      window.advance(game.main.finalTime-game.time+.1)
      const turn=game.match.turns.at(-1)
      const act=turn.scene?.exchange
      const onstage=act?.cast.filter(p=>game.main.stage.actors.has(p.id)).length
      const source=scene.lines.map(l=>t(l.text))
      window.wanted=source
      const [first,second]=game.voice.current?.performance?.beats??[]
      return {source,key:act?.key,row:act?.row,role:act?.cast.map(p=>p.role),
        first:first?.duration,second:second?.duration,archive:turn.remarks?.length,onstage}
    }
    window.inspectLine=()=>{
      const el=document.querySelector('#bubble')
      const box=el.getBoundingClientRect()
      return {text:el.innerText,visible:!el.hidden,inside:box.x>=-1&&box.y>=-1&&box.right<=innerWidth+1&&box.bottom<=innerHeight+1,
        audio:window.scoreEvents.length,
        live:[...game.main.bits.values()].filter(bit=>bit.exchange).map(bit=>bit.exchange.line),
        frame:game.main.watchingAntics,active:game.sound.active.size}
    }
  })
  const snap=async label=>{
    await p.waitForTimeout(120)
    await p.screenshot({path:folder+label+'.png'})
  }
  const club=await p.evaluate(async()=>Object.keys((await import('/work/ru-club/index.ts')).clubBits))
  const stages=['castle','shuffle','pass','near','mock','rude','deliver','check','mate','repetition','draw','promotion','fork','race','reversal',...club,'home']
  for(const [i,key] of stages.entries()){
    const phone=i%3===0
    await p.setViewportSize(phone?{width:390,height:844}:{width:1040,height:736})
    const result=await p.evaluate(([key,index])=>window.rehearse(key,index),[key,club.includes(key)?i%6:(3*i+2)%8])
    assert.equal(result.key,key)
    assert.equal(result.archive,2)
    for(const second of [false,true]){
      const probe=await p.evaluate(([dt])=>{window.advance(dt);return window.inspectLine()},
        [second?.53*result.first+.49*result.second:.47*result.first])
      assert.ok(probe.visible&&probe.inside,key+' '+JSON.stringify(probe))
      assert.ok(probe.text.replace(/\s+/g,' ').includes(result.source[+second]),key+' '+probe.text)
      assert.deepEqual(probe.live,Array(result.onstage).fill(+second),key)
      assert.equal(probe.audio,second?2:1)
      if(engine==='chromium')await snap(key+(second?'-answer':'-line'))
    }
  }
  console.log('28 situations accepted, captioned, scored and acted in play.')
  await p.setViewportSize({width:390,height:844})
  const act=await p.evaluate(()=>window.rehearse('home',4))
  await p.evaluate(()=>{game.menu.show('moves')})
  await p.locator('[data-tab=banter]').click()
  const launch=p.locator('[data-part=exchange]')
  assert.equal(await launch.count(),1)
  await snap('history')
  await launch.click()
  const id=()=>p.evaluate(()=>game.menu.library.clip.id)
  assert.equal(await id(),'bit-home')
  assert.deepEqual(await p.evaluate(()=>game.menu.library.theatre.sequence.beats.map(l=>l.ru)),act.source)
  const check=await p.evaluate(()=>{
    const turn=game.match.turns.at(-1)
    const {lead,partner}=game.menu.library.theatre.cast
    return turn.scene.exchange.cast.every((p,i)=>p.id===[lead,partner][i].id)
  })
  assert.ok(check)
  await p.locator('[data-film=script]').click()
  await snap('archive-script')
  await p.locator('[data-film=dismiss]').click()
  await p.locator('[data-film=original]').click()
  assert.match(await id(),/^n\d/)
  assert.equal(await p.locator('#exchange').innerText(),'')
  await p.locator('[data-film=exchange]').click()
  assert.equal(await id(),'bit-home')
  await p.locator('[data-film=locale]').click()
  await p.selectOption('#try-style','modern')
  assert.equal(await p.evaluate(()=>game.menu.library.theatre.sequence.row),4)
  await p.keyboard.press('Escape')
  // The browser dispatches the native dialog cancel event asynchronously.
  await p.locator('#cinema').waitFor({state:'detached',timeout:3500})
  console.log('Archive opens the live actors. Replay toggles correctly, including on a phone after changing languages and styles.')
  for(const custom of [{speed:'reduced'},{antics:false},{frequency:'off'},{sound:false}]){
    const check=await p.evaluate(custom=>{
      window.rehearse('castle',3,custom)
      window.advance(430)
      return window.inspectLine()
    },custom)
    if(custom.speed||custom.antics===false||custom.frequency)assert.deepEqual(check.live,[])
    assert.equal(check.visible,custom.frequency!=='off')
    if(custom.antics===false||custom.frequency)assert.equal(check.audio,0)
    if(custom.sound===false)assert.equal(check.active,0)
  }
  await p.evaluate(()=>{
    window.rehearse('castle',1,{turnBoard:true})
    window.freeze=false
  })
  await p.waitForFunction(()=>game.main.watchingAntics&&game.handoff)
  await p.waitForFunction(()=>!game.main.watchingAntics&&!game.handoff&&!game.tween&&Math.cos(game.main.stage.yaw)<-.99)
  for(const speed of ['fast','reduced']){
    await p.evaluate(speed=>{
      window.rehearse('mate',3,{speed})
      window.freeze=false
    },speed)
    await p.locator('.epilogue').waitFor()
    assert.equal(await p.locator('.epilogue>div').count(),2)
    await p.keyboard.press('Escape')
    await p.locator('dialog[open]').waitFor({state:'detached',timeout:3500})
    assert.ok(await p.evaluate(()=>!game.voice.current&&document.querySelector('#bubble').hidden))
  }
  const start=await p.evaluate(()=>{
    window.rehearse('mate',4)
    window.freeze=false
    return game.voice.speechEnd-game.time
  })
  await p.waitForFunction(()=>game.voice.current?.remaining.length===0)
  assert.equal(await p.locator('dialog[open]').count(),0)
  await p.locator('.epilogue').waitFor()
  assert.ok(start>=3640)
  await snap('epilogue')
  assert.deepEqual(faults,[])
  console.log(engine,'settings, sustained last reply and visible epilogue passed.')
}finally{await b.close();await server.close()}
