import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const web=await createServer({server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
await web.listen()
const b=await browser()
const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/russian-comedy/screens/'
mkdirSync(dir,{recursive:true})
const sizes=[{width:390,height:844},{width:320,height:568},{width:800,height:375},{width:1180,height:808}]
try{
  const p=await b.newPage({viewport:sizes[3]})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,95))})
  p.setDefaultTimeout(15500)
  await p.goto(web.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  const ids=await p.evaluate(async()=>{
    const {exercise}=await import('/work/russian-comedy/capture-positions.ts')
    const {interludes}=await import('/work/ru-captures/index.ts')
    const {afterDark}=await import('/work/ru-after-dark/index.ts')
    const {defaults}=await import('/src/game/options.ts')
    const {ru,russian,t}=await import('/src/i18n/index.ts')
    const game=window.game
    const main=game.main,voice=game.voice
    Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
    const bubble=document.querySelector('#bubble')
    window.stageTake=(id,index,settings={},block=false)=>{
      if(game.menu.open)game.menu.close()
      const {turn,match}=exercise(...id)
      game.begin({...defaults(),players:'local',style:'medieval',speed:'normal',sound:false,...settings},new Map(),match.initial)
      game.openingAt=0
      const rows=[...interludes[id].lines,...(settings.language?[afterDark[id].language]:[]),
        ...(settings.cheeky?[afterDark[id].cheeky]:[])]
      const draws=[0,(index+.4)/rows.length]
      game.director.random=()=>draws.shift()??0
      if(block)voice.cooldown=game.time+300
      game.perform(0,turn.result.move,turn.seed)
      const {duration,start}=main.motion
      window.startTake=start
      window.movementDuration=duration
      window.castIds=[turn.result.piece.id,turn.result.captured.id]
      const row=rows[index]
      window.spokenLines=[row[2],row[4]]
      return {spoken:voice.archive.length,duration,timed:!!voice.current?.capture,zoom:main.tracking,
        first:voice.current?.capture?.opening,title:ru(interludes[id].title[1]),russian:russian()}
    }
    window.still=(ms,byHand=false)=>{
      if(byHand)main.manual()
      game.time=window.startTake+ms
      main.tick(game.time)
      voice.tick(game.time)
      const displayed=bubble.innerText
      const {left,right,top,bottom}=bubble.getBoundingClientRect()
      return {visible:!bubble.hidden&&getComputedStyle(bubble).visibility==='visible',inside:left>=-1&&right<=innerWidth+1&&top>=-1&&bottom<=innerHeight+1,
        band:main.captionBand,photo:!!bubble.querySelector('.sample'),heard:window.spokenLines.map(s=>displayed.includes(t(s))),
        present:window.castIds.map(id=>main.stage.actors.has(id)),remaining:voice.speechEnd-game.time,
        playing:main.busy,spoken:voice.archive.length,take:bubble.classList.contains('take'),tracking:main.tracking,
        name:bubble.querySelector('strong')?.innerText}
    }
    window.screenTake=()=>{
      const turn=game.match.turns.at(-1)
      game.menu.rehearse(turn)
      const l=game.menu.library
      l.pause()
      const title=l.clip.id
      const stages=[.25,.67].map(clock=>{
        l.seek(clock)
        return Array.from(document.querySelectorAll('#exchange p')).map(el=>el.offsetWidth&&getComputedStyle(el).visibility==='visible'?el.textContent:null)
      })
      const scheduled=l.theatre.delivery?.duration
      const privateTake=document.querySelector('#clip-id').disabled&&!l.link()
      const text=window.spokenLines.map(s=>t(s))
      const answer=stages[1][1]?.includes(text[1])
      const first=stages[0][0]?.includes(text[0])&&!stages[0][1]
      game.menu.close()
      return {title,scheduled,first,answer,stages,privateTake}
    }
    return Object.keys(interludes)
  })
  const inspect=(ms,manual=false)=>p.evaluate(([ms,manual])=>window.still(ms,manual),[ms,manual])
  const setup=(id,i=0,opts={},blocked=false)=>p.evaluate(args=>window.stageTake(...args),[id,i,opts,blocked])
  const snap=async label=>{
    await p.waitForTimeout(220)
    await p.screenshot({path:dir+engine+'-capture-'+label+'.png'})
  }
  for(const [idx,id] of ids.entries()){
    const size=idx%4
    await p.setViewportSize(sizes[size])
    const style=['court','medieval','modern','festival'][(idx+Math.floor(idx/4))%4]
    const {first,duration,timed,zoom}=await setup(id,idx%3,{style})
    assert.ok(timed&&zoom,id)
    for(const after of [false,true]){
      const frame=await inspect(after?first+135:first-300)
      assert.deepEqual(frame.heard,[!after,after],id+' '+JSON.stringify(frame))
      assert.ok(frame.visible&&frame.inside&&frame.take&&frame.photo&&Math.abs(frame.band)>0,id+' '+JSON.stringify(frame))
      assert.deepEqual(frame.present,[true,true])
      if(['pq','nq','qq','kq','pp','kb'].includes(id))await snap(id+'-'+(after?'reply':'setup'))
    }
    const landed=await inspect(duration+.1)
    assert.ok(!landed.playing&&!landed.take&&!landed.tracking&&landed.band===0&&landed.remaining>=634,id)
    assert.deepEqual(landed.heard,[false,true])
    assert.deepEqual(landed.present,[true,false])
    assert.equal(landed.spoken,2)
    if(['pq','nn','qr','kq'].includes(id)){
      const replay=await p.evaluate(()=>window.screenTake())
      assert.equal(replay.title,id[0]+'x'+id[1]+'-story')
      assert.equal(replay.scheduled,duration)
      assert.ok(replay.first&&replay.answer,JSON.stringify(replay))
    }
    const end=await inspect(duration+landed.remaining+1)
    assert.ok(!end.visible&&end.spoken===2)
    if(idx%4===3)await p.evaluate(()=>game.language())
  }
  for(const [id,gate,both] of [['pp','language',false],['qp','cheeky',false],['nq','language',true],['kb','cheeky',true]]){
    const index=gate==='cheeky'&&both?4:3
    const {first,duration,timed}=await setup(id,index,{language:both,cheeky:both,[gate]:true})
    assert.ok(timed)
    assert.deepEqual((await inspect(first-124)).heard,[true,false])
    assert.deepEqual((await inspect(first+220)).heard,[false,true])
    assert.equal((await inspect(duration+1)).spoken,2)
    const replay=await p.evaluate(()=>window.screenTake())
    assert.ok(replay.privateTake&&replay.answer&&replay.first,JSON.stringify(replay))
    const muted=await p.evaluate(gate=>{
      game.options[gate]=false
      const archive=game.voice.archive.length
      game.menu.rehearse(game.match.turns.at(-1))
      const lines=document.querySelectorAll('#exchange p').length
      game.menu.close()
      game.language()
      return {archive,lines}
    },gate)
    assert.deepEqual(muted,{archive:0,lines:0})
  }
  for(const settings of [{speed:'reduced'},{frequency:'off'},{speed:'fast'},{slowCaptures:false},{antics:false}]){
    const {timed,spoken,duration}=await setup('pq',0,settings)
    assert.equal(timed,false)
    assert.equal(spoken,0)
    assert.equal((await inspect(duration+1)).spoken,settings.frequency==='off'?0:2)
  }
  const quiet=await setup('pq',1,{},true)
  assert.equal(quiet.timed,false)
  assert.equal((await inspect(quiet.duration+1)).spoken,0)
  for(const autoZoom of [false,true]){
    const {first}=await setup('nq',1,{autoZoom})
    const free=await inspect(first-340,true)
    assert.ok(!free.take&&!free.tracking&&!free.band&&free.visible)
    assert.deepEqual((await inspect(first+78)).heard,[false,true])
  }
  assert.deepEqual(errors,[])
  console.log(engine,'34 live captures, 4 private and 4 regular replays, both languages and all 4 styles, speed, silence, cooldown and camera handoff passed')
}finally{await b.close();await web.close()}
