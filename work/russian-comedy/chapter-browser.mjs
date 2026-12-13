import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {preview,createServer} from 'vite'
import assert from 'node:assert/strict'

const mode=process.argv[2]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
const prefix=dir+'/'+engine+'-'+(mode||'dev')+'-serial-'
const server=mode==='file'?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
  preview:{host:'127.0.0.1',port:5431},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:5431,hmr:false},logLevel:'error'})
if(!mode)await server.listen()
const url=mode==='file'?'file://'+resolve('offline/Chess-Ruckus.html'):server.resolvedUrls.local[0]
const b=await browser()
try {
  const p=await b.newPage({viewport:{width:1120,height:818}})
  p.setDefaultTimeout(15000)
  const fault=[]
  p.on('pageerror',e=>fault.push(e.message))
  const visible=s=>p.locator(s).isVisible()
  const tap=s=>p.locator(s).click()
  const key=s=>p.keyboard.press(s)
  const command=s=>tap('[data-film="'+s+'"]')
  const snap=async label=>{
    await p.waitForTimeout(165)
    await p.screenshot({path:prefix+label+'.png'})
  }
  await p.addInitScript(()=>{
    window.played=[]
    const original=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>.25)window.played.push(this.buffer.duration)
      return original.apply(this,args)
    }
  })
  await p.goto(url+'?clip=s-salt&set=medieval&take=42&line=2&lang=ru')
  await p.locator('#watch').waitFor()
  assert.equal(await p.locator('#clip-name').innerText(),'В дорогу')
  assert.equal(await p.locator('#reel-list [data-clip]').count(),18)
  assert.equal(await p.locator('[data-ending][aria-pressed=true]').innerText(),'В плену')
  assert.match(await p.locator('#exchange').innerText(),/соль/i)
  assert.doesNotMatch(await p.locator('#exchange').innerText(),/я обед/)
  await snap('menu')
  await command('script')
  assert.equal(await p.locator('#script [data-line]').count(),3)
  assert.match(await p.locator('#script').innerText(),/Так это я обед/)
  await tap('#script [data-line="2"]')
  await p.waitForFunction(()=>window.played.some(n=>n>1))
  await command('play')
  await tap('[data-ending="1"]')
  await p.waitForFunction(()=>Number(document.querySelector('#playhead').value)>580)
  assert.match(await p.locator('#exchange .current').innerText(),/Обед!/)
  assert.ok(await p.evaluate(()=>Number(document.querySelector('#playhead').value)>620))
  await command('locale')
  await command('script')
  assert.match(await p.locator('#script').innerText(),/unwrap/)
  await key('Escape')
  await tap('[data-ending="0"]')
  assert.match(await p.locator('#exchange .current').innerText(),/Salt for lunch/)
  await key('t')
  assert.equal(await p.locator('[data-ending][aria-pressed=true]').getAttribute('data-ending'),'1')
  await p.setViewportSize({width:390,height:844})
  await tap('[data-clip=s-parrot]')
  await tap('[data-ending="2"]')
  await command('script')
  await tap('#script [data-line="2"]')
  await snap('parrot')
  assert.match(await p.locator('#exchange .current').innerText(),/Polly/)
  assert.ok(await p.evaluate(()=>window.played.length>5))
  for(const [w,h] of [[320,568],[390,844],[736,360],[1366,768]]){
    await p.setViewportSize({width:w,height:h})
    await tap('[data-clip=s-scales]')
    await command('play')
    await p.locator('#playhead').focus()
    await key('End')
    await snap('scales-'+w)
    const geometry=await p.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect()
      const outside=[...document.querySelectorAll('#endings button,#collection button,#exchange')].filter(el=>{
        const r=el.getBoundingClientRect()
        return r.left<-1||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2
      }).map(el=>el.outerHTML.slice(0,92))
      return {outside,video:rect('#preview').height,list:rect('#reel-list').height}
    })
    assert.deepEqual(geometry.outside,[])
    assert.ok(geometry.video>105&&geometry.list>28)
  }
  await command('search')
  await p.locator('#query').fill('Утюг на доске')
  await tap('[data-clip=s-iron]')
  assert.equal(await p.locator('[data-ending][aria-pressed=true]').getAttribute('data-ending'),'2')
  assert.equal(await p.locator('#clip-name').innerText(),'Before I Go')
  await command('script')
  assert.match(await p.locator('#script').innerText(),/on the board/i)
  await key('Escape')
  await key('Escape')
  assert.deepEqual(fault,[])
  console.log(engine,mode||'dev','three outcomes, script jumps, stereo playback, language, title search and four layouts passed')
  if(!mode){
    await p.evaluate(async()=>{
      const {rehearsal}=await import('/work/russian-comedy/serial-positions.ts')
      Object.defineProperty(game,'paused',{configurable:true,get(){return true}})
      window.renderAfter=delta=>{
        game.time+=delta
        game.main.tick(game.time)
        game.voice.tick(game.time)
        game.main.tick(game.time)
      }
      window.run=(id,ending,custom={})=>{
        if(game.menu.open)game.menu.close()
        const {options,start,moves,seeds}=rehearsal(id,ending)
        game.begin({...options,autoZoom:true,zoomAntics:true,...custom},new Map(),[start])
        game.director.random=()=>0
        return moves.map((move,i)=>{
          game.perform(0,move,seeds[i])
          const t=game.match.turns.at(-1)
          const during=!!game.main.motion?.waiting
          if(!during)window.renderAfter(game.main.finalTime-game.time+.1)
          let moment=null,acting=false,showing=false,sound=false,text=''
          if(t.scene?.serial){
            moment=t.scene.serial.steps.at(-1).moment
            if(game.voice.current)window.renderAfter((game.voice.current.end-game.time)*.49)
            acting=!!game.main.solo
            showing=!!game.main.props?.root?.children.some(c=>c.visible)
            sound=game.sound.active.size>0
            text=document.querySelector('#bubble').innerText
          }
          if(i<moves.length-1){
            // A reply starts on the frame that retires its opening line.
            // Visit both boundaries before the next move so a supporting
            // actor's reply gets its time on stage and its usual cooldown.
            let replies=0
            while(game.voice.current&&replies++<3)window.renderAfter(game.voice.current.end-game.time+.1)
            window.renderAfter(7000)
          }
          return {i,moment,during,acting,showing,sound,text}
        })
      }
    })
    for(const [id,ending] of [['iron','taken'],['letter','move'],['ice','take'],['parrot','check']]){
      const play=await p.evaluate(([id,e])=>window.run(id,e),[id,ending])
      const parts=play.filter(x=>x.moment)
      assert.deepEqual(parts.map(x=>x.moment),['setup','middle',ending])
      for(const step of parts){
        assert.ok(step.acting&&step.showing&&step.text,JSON.stringify(step))
        assert.equal(step.during,step.moment==='taken')
      }
      await snap('board-'+id)
      if(ending==='taken'){
        await p.evaluate(()=>{window.renderAfter(game.main.finalTime-game.time+.1)})
        assert.ok(await p.evaluate(()=>!game.main.solo&&!game.main.busy&&!game.voice.current))
      }
      await p.evaluate(()=>game.menu.show('moves'))
      await tap('[data-tab=banter]')
      const plays=p.locator('[data-part=serial]')
      assert.equal(await plays.count(),3)
      await plays.last().click()
      assert.equal(await p.evaluate(()=>game.menu.library.theatre.sequence.beats.length),3)
      assert.equal(await visible('#endings'),false)
      assert.ok(await p.locator('#clip-id').isDisabled())
      await command('original')
      await command('serial')
      await command('script')
      await snap('record-'+id)
      await key('Escape')
      assert.equal(await p.locator('#cinema [data-do=moves]').innerText(),'Banter')
      await tap('#cinema [data-do=moves]')
      assert.ok(await p.locator('[data-tab=banter][aria-pressed=true]').isVisible())
      assert.equal(await p.locator('[data-part=serial]:focus').count(),1)
      assert.equal(await p.locator('.remarks small').count(),3)
      assert.match(await p.locator('.remarks small').last().innerText(),/ · 3$/)
      await snap('banter-'+id)
      await key('Escape')
    }
    const brief=await p.evaluate(()=>window.run('iron','taken',{slowCaptures:false}))
    assert.equal(brief.at(-1).during,false)
    assert.equal(brief.at(-1).acting,false)
    assert.ok(brief.at(-1).text)
    const quiet=await p.evaluate(()=>window.run('iron','taken',{frequency:'off'}))
    assert.ok(quiet.every(s=>!s.during&&!s.moment&&!s.acting))
    assert.deepEqual(fault,[])
    console.log(engine,'live board, exits before slow captures, archive links, early exit and complete silence passed')
  }
} finally {
  await b.close()
  await server?.close()
}
