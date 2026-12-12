// Play five legal moves with reproducible casting and timing. Inspect live
// captions and gestures on each move. Then replay both accepted entries.
import assert from 'node:assert/strict'
import { withReel } from './preview.mjs'
import { partFor, personalTitle } from './personal.ts'
import { ru } from '../../src/i18n/index.ts'

await withReel('personal-game',async({p,engine,el,click,film,snap,view,seek,url})=>{
  await p.goto(url+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  await p.keyboard.press('Tab')
  await p.evaluate(async()=>{
    const {chances,step,moves,seedList}=await import('/work/russian-comedy/personal-fixtures.ts')
    const {defaults}=await import('/src/game/options.ts')
    const g=window.game
    g.sound.unlock()
    window.cues=[]
    const line=g.sound.line.bind(g.sound)
    g.sound.line=(score,pan)=>{
      window.cues.push([score.hits.length,pan])
      line(score,pan)
    }
    Object.defineProperty(g,'paused',{configurable:true,get(){return true}})
    window.advance=ms=>{
      g.time+=ms
      g.main.tick(g.time)
      g.partner?.tick(g.time)
      g.voice.tick(g.time)
      g.main.tick(g.time)
    }
    window.startShow=(style,variant,overrides)=>{
      const seatBoard=variant==='bughouse'?1:0
      g.begin({...defaults(),players:'local',lineup:'four',variant,index:3,style,
        seatBoard,turnBoard:false,speed:'normal',frequency:'normal',...overrides},new Map())
      g.openingAt=0
      window.cues.length=0
      advance(1600)
    }
    window.playTo=index=>{
      for(let i=g.match.turns.length;i<=index;i++){
        advance(7500)
        g.director.random=()=>chances[i]
        g.perform(g.match.view,step(moves[i]),seedList[i])
        advance(Math.max(0,g.main.finalTime-g.time)+.05)
      }
      const turn=g.match.turns[index]
      const scene=turn.scene?.personal
      return {name:scene?.name,returning:scene?.returning,actors:scene?.cast.map(p=>p.id),
        seed:scene?.seed,remarks:turn.remarks?.map(l=>l.text),view:g.match.view,board:turn.board}
    }
    window.watchLine=(index,phase=.45)=>{
      if(index===1)advance(g.voice.current.end-g.time+.05)
      const beat=g.voice.current?.performance?.beats[index]
      if(beat)advance(beat.duration*phase)
      const bubble=document.querySelector('#bubble'),r=bubble.getBoundingClientRect()
      const lives=[...g.main.bits.values()].filter(bit=>bit.exchange).map(bit=>bit.exchange.line)
      return {text:bubble.innerText,visible:!bubble.hidden,inside:r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1,
        live:lives,cues:window.cues.length,sound:g.sound.active.size}
    }
  })
  const cases=[
    ['court','standard',1224,756],['festival','chess960',390,844],
    ['modern','bughouse',844,390],['medieval','standard',320,568],
    ['modern','chess960',568,320],['medieval','bughouse',390,844],
  ]
  for(const [style,variant,width,height] of cases){
    await view(width,height)
    const name=variant==='bughouse'?'Tess':'Pip'
    const lines=partFor(name,style)
    const opening=await p.evaluate(([style,variant])=>{
      window.startShow(style,variant)
      return window.playTo(0)
    },[style,variant])
    assert.equal(opening.board,variant==='bughouse'?1:0)
    assert.equal(opening.view,opening.board)
    assert.equal(opening.name,name,JSON.stringify(opening))
    assert.equal(opening.returning,false)
    assert.deepEqual(opening.remarks,lines.slice(0,2).map(l=>l[1]))
    for(let i=0;i<3;i++){
      if(i===2){
        const callback=await p.evaluate(()=>window.playTo(4))
        assert.equal(callback.name,name)
        assert.equal(callback.returning,true)
        assert.equal(callback.seed,opening.seed)
        assert.deepEqual(callback.actors,opening.actors)
        assert.deepEqual(callback.remarks,[lines[2][1]])
      }
      const state=await p.evaluate(index=>window.watchLine(index),i)
      assert.ok(state.visible&&state.inside,state.text)
      assert.ok(state.text.replace(/\s+/g,' ').includes(lines[i][0]),state.text)
      assert.deepEqual(state.live,i===2?[2]:[i,i])
      assert.equal(state.cues,i+1)
      if(engine==='chromium')await snap(variant+'-'+style+'-'+i)
    }
    console.log(style,variant,name,'three cues played')
  }
  await p.evaluate(()=>game.menu.show('moves'))
  await click('button[data-tab=banter]')
  const launch=el('[data-part=exchange]')
  assert.equal(await launch.count(),2)
  await snap('history')
  const title=personalTitle('Tess','medieval')
  for(const index of [0,1]){
    await launch.nth(index).click()
    await el('#preview').waitFor()
    assert.equal(await el('#clip-name').innerText(),title[0])
    assert.equal(await el('#script li').count(),index+2)
    assert.ok(await el('#clip-id').isDisabled())
    const casting=await p.evaluate(()=>{
      const v=game.menu.library
      const a=game.match.turns[0].scene.personal
      return v.seed===a.seed&&a.cast[0].id===v.theatre.cast.lead.id&&a.cast[1].id===v.theatre.cast.partner.id
    })
    assert.ok(casting)
    await seek(.85)
    assert.ok((await el('#exchange .current').innerText()).includes(partFor('Tess','medieval')[index+1][0]))
    await el('#try-style').selectOption('modern')
    assert.equal(await el('#clip-name').innerText(),title[0])
    await film('locale')
    assert.equal(await el('#clip-name').innerText(),title[1])
    await film('original')
    assert.equal(await el('#exchange').innerText(),'')
    await film('exchange')
    assert.equal(await el('#script li').count(),index+2)
    await film('locale')
    await click('#cinema [data-do=moves]')
    await el('button[data-tab=banter]').waitFor()
  }
  await p.keyboard.press('Escape')
  await el('button[data-tab=banter]').waitFor({state:'detached'})
  for(const override of [{frequency:'off'},{speed:'reduced'},{antics:false},{sound:false}]){
    const probe=await p.evaluate(options=>{
      startShow('medieval','standard',options)
      const record=playTo(0)
      return {record,...watchLine(0)}
    },override)
    if(override.frequency==='off'){
      assert.deepEqual(probe.record.remarks,[])
      assert.equal(probe.visible,false)
    }else assert.ok(probe.text.toUpperCase().includes(ru('Pip').toUpperCase()),JSON.stringify(probe))
    if(override.antics===false||override.frequency||override.speed)assert.deepEqual(probe.live,[])
    if(override.antics===false||override.frequency)assert.equal(probe.cues,0)
    if(override.sound===false)assert.equal(probe.sound,0)
  }
  console.log(engine,'cast retained in both replay lengths, seat B, settings, mobile and archive controls')
})
