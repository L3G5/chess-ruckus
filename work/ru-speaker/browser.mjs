// Exercise the shared board, direct link and draft sound buttons in a real player.
import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const engine=process.env.RUCKUS_BROWSER??'chromium'
const root=resolve('work/ru-speaker')
const shots=root+'/screens/'+engine
mkdirSync(shots,{recursive:true})
const server=await createServer({configFile:false,cacheDir:root+'/.cache/'+engine,
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
let session
try{
  await server.listen()
  session=await browser()
  const p=await session.newPage({viewport:{width:320,height:568},hasTouch:true})
  p.setDefaultTimeout(45000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.abort())
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru&clip=a-farewell&set=court&take=42')
  await p.waitForFunction(()=>!!window.game?.menu.library)
  await p.evaluate(()=>document.fonts.ready.then(()=>true))
  const film=name=>p.locator('[data-film="'+name+'"]')
  const speaker=film('sound')
  const press=key=>p.keyboard.press(key)
  const check=async(on,board=on)=>{
    const labels={ru:['Включить звук','Выключить звук'],en:['Enable sound','Mute sound']}
    const locale=await p.locator('html').getAttribute('lang')
    const label=labels[locale][+on]
    assert.equal(await speaker.getAttribute('aria-label'),label)
    assert.equal(await speaker.getAttribute('title'),label+' (M)')
    assert.equal(await speaker.getAttribute('aria-keyshortcuts'),'M')
    assert.equal(await p.locator('[data-do=sound]').getAttribute('aria-label'),labels[locale][+board])
    assert.deepEqual(await p.evaluate(()=>[game.sound.enabled,game.options.sound]),[on,board])
  }
  console.log(engine,session.version())
  for(const lang of ['ru','en']){
    if(lang==='en')await film('locale').click()
    for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[724,378],[1280,800]]){
      await p.setViewportSize({width,height})
      for(const large of [false,true]){
        if(large)await press('f')
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
        const {dial,miss,overflow}=await p.evaluate(()=>{
          const host=document.querySelector('.transport')
          const miss=[...host.children].filter(el=>{
            const b=el.getBoundingClientRect()
            return b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight||
              !el.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))
          }).map(el=>el.dataset.film||el.id)
          return {dial:document.querySelector('#playhead').offsetWidth,miss,overflow:host.scrollWidth-host.clientWidth}
        })
        assert.equal(overflow,0)
        if([320,390,568,1280].includes(width))await p.screenshot({path:shots+'/'+lang+'-'+width+'-'+large+'.png'})
        assert.deepEqual(miss,[])
        assert.ok(dial>=50)
        await check(!large)
        await speaker.tap()
        await check(large)
        assert.ok(await p.locator('#watch').isVisible())
        if(large)await press('f')
      }
    }
  }
  console.log('EN / RU layouts and tap targets in standard and enlarged players passed')

  // The direct link starts on a poster. Keep one camera and count calls to the
  // real preview mixer so enabling sound cannot silently start from the top.
  await p.selectOption('#play-rate','.5')
  await p.evaluate(()=>{
    const f=game.sound,preview=f.preview
    window.calls=[]
    const v=game.menu.library
    f.preview=function(...args){
      calls.push({from:args[4],position:v.position,rate:args[5]})
      return preview.apply(this,args)
    }
    v.theatre.orbit(.25,.1,1.17)
    window.restore=()=>{f.preview=preview}
  })
  const state=()=>p.evaluate(()=>{
    const v=game.menu.library
    return {position:v.position,playing:v.playing,camera:v.theatre.framing,
      voices:[...game.sound.active].filter(voice=>voice.track.channel==='preview').length,
      focus:document.activeElement.dataset.film,calls:window.calls}
  })
  await p.locator('#watch').click()
  await p.waitForFunction(()=>game.menu.library.position>.08)
  const start=await state()
  assert.equal(start.focus,'play')
  assert.equal(start.voices,1)
  await speaker.click()
  await check(false)
  const muted=await state()
  assert.ok(muted.position>=start.position&&muted.playing)
  assert.equal(muted.focus,'play')
  assert.deepEqual(muted.camera,start.camera)
  assert.equal(muted.voices,0)
  await p.waitForFunction(pos=>game.menu.library.position>pos+.025,muted.position)
  await press('m')
  await check(true)
  const resumed=await state(),last=resumed.calls.at(-1)
  assert.ok(resumed.position>muted.position&&resumed.playing)
  assert.equal(resumed.focus,'play')
  assert.equal(resumed.voices,1)
  assert.deepEqual(resumed.camera,start.camera)
  assert.equal(resumed.calls.length,2)
  assert.equal(last.rate,.5)
  assert.ok(last.from>muted.position&&last.from===last.position)
  await press('Space')
  const paused=await state()
  assert.ok(!paused.playing)
  assert.equal(paused.voices,0)
  await press('m')
  await film('locale').click()
  await check(false)
  const key=opts=>p.evaluate(opts=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{
    code:'KeyM',key:'ь',bubbles:true,cancelable:true,...opts
  })),opts)
  for(const flag of ['metaKey','shiftKey','ctrlKey','altKey','isComposing'])assert.ok(await key({[flag]:true}))
  await key({repeat:true})
  await check(false)
  await key({})
  await check(true)
  const still=await state()
  assert.equal(still.position,paused.position)
  assert.ok(!still.playing)
  assert.deepEqual(still.calls,paused.calls)
  await p.evaluate(()=>window.restore())
  await film('search').click()
  await p.locator('#query').press('m')
  assert.equal(await p.locator('#query').inputValue(),'m')
  assert.ok(await key({}))
  await check(true)
  await film('clear').click()
  await press('Escape')
  console.log('Mid-scene audio, camera, Space, modifier keys, physical Russian M and search passed')

  // Borrow the cast preview from the settings draft. Only Apply commits it.
  await press('c')
  await p.locator('[data-do=cast-show]').click()
  await speaker.click()
  await check(false,true)
  await p.locator('[data-do=cast-back]').click()
  await p.locator('[data-do=cast-show]').click()
  await check(false,true)
  await press('Escape')
  await press('Escape')
  assert.deepEqual(await p.evaluate(()=>[game.menu.open,game.options.sound,game.sound.enabled]),[false,true,true])

  // Rehearse a recorded move at zero volume, then reopen the normal library.
  await p.evaluate(()=>{
    game.begin({...game.options,sound:false,volume:0,players:'local'},new Map())
    game.play(0,game.match.legal.find(m=>m.from===12&&m.to===28))
  })
  await press('h')
  await p.locator('[data-replay="0"]:not([data-part])').click()
  await check(false)
  await speaker.click()
  await check(true)
  assert.equal(await p.evaluate(()=>game.options.volume),.64)
  await p.locator('.takes-bar [data-do=moves]').click()
  await press('Escape')
  await press('l')
  await check(true)
  await press('m')
  await check(false)
  await press('Escape')
  assert.equal(await p.evaluate(()=>game.options.sound),false)
  console.log('Cast draft cancellation, game record, volume recovery and board synchronization passed')
  assert.deepEqual(errors,[])
}finally{await session?.close();await server.close()}
