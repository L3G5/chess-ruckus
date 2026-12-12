import {createServer,preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const mode=process.argv[2]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const base='/chess-ruckus/'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
const srv=mode==='file'?null:mode?
  await preview({base,build:{outDir:resolve(mode)},preview:{host:'127.0.0.1',port:5312},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:5312,hmr:false},logLevel:'error'})
if(!mode)await srv.listen()
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1150,height:780}})
  p.setDefaultTimeout(18000)
  const faults=[]
  let index=0
  p.on('pageerror',err=>faults.push(err.message))
  p.on('requestfailed',req=>{
    if(req.failure()?.errorText?.includes('ABORT'))return
    faults.push(req.failure()?.errorText)
  })
  await p.addInitScript(()=>{
    // Capture the start times and lengths of real buffers to check that a
    // language switch doesn't restart an audible performance.
    window.buffers=[]
    const old=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.duration>.3)window.buffers.push(this.buffer.duration)
      return old.apply(this,args)
    }
  })
  const url=mode==='file'?'file://'+resolve('offline/Chess-Ruckus.html'):srv.resolvedUrls.local[0]
  const el=s=>p.locator(s)
  const click=async s=>el(s).click()
  const command=s=>click('[data-film="'+s+'"]')
  const snap=async name=>{
    await p.waitForTimeout(180)
    await p.screenshot({path:dir+'/'+engine+'-'+(mode||'dev')+'-'+(++index)+'-'+name+'.png'})
  }
  const title=()=>el('#clip-name').innerText()
  const words=()=>el('#exchange .current').innerText()
  const progress=async()=>Number(await el('#playhead').inputValue())
  await p.goto(url+'?clip=a-curtain-call&lang=ru&take=42&set=medieval')
  await el('#watch').waitFor()
  assert.equal(await title(),'На бис')
  assert.match(await words(),/Выхожу на поклон/)
  assert.equal(await el('[data-reel=stories]').textContent(),'Сценки')
  assert.equal(await el('[data-clip]').count(),28)
  assert.ok(!/повторение/.test(await el('#exchange').innerText()))
  await snap('curtain')
  await el('#play-rate').selectOption('1.5')
  await command('watch')
  await p.waitForFunction(()=>Number(document.querySelector('#playhead').value)>230)
  await command('play')
  const held=await progress()
  assert.ok(held>230&&held<760)
  assert.equal(await el('#script').isVisible(),false)
  await command('script')
  assert.equal(await el('#script [data-line]').count(),5)
  assert.match(await el('#script').innerText(),/Троекратное повторение/)
  await snap('script')
  await command('locale')
  assert.match(await el('#script').innerText(),/Threefold repetition/)
  assert.equal(await title(),'Curtain Call')
  assert.equal(await progress(),held)
  await click('#script [data-line="4"]')
  assert.ok(await progress()>650)
  assert.match(await words(),/Threefold repetition/)
  await command('play')
  const prev=await progress()
  await command('script')
  await p.keyboard.press('Escape')
  assert.equal(await el('#script').isVisible(),false)
  assert.ok(await el('#cinema').isVisible())
  assert.equal(await progress(),prev)
  await command('enlarge')
  await el('#playhead').focus()
  await p.keyboard.press('Home')
  assert.match(await words(),/First bow/)
  await command('locale')
  await command('script')
  await p.keyboard.press('Escape')
  assert.ok(await el('dialog.enlarged').isVisible())
  await p.keyboard.press('Escape')
  assert.ok(await el('#reel-list').isVisible())
  await click('[data-shelf=short]')
  assert.equal(await el('[data-clip]').count(),15)
  assert.equal(await el('[data-clip=bit-rude]').count(),0)
  await click('[data-clip=bit-near]')
  const first=await words()
  await command('lines')
  assert.notEqual(await words(),first)
  await command('search')
  await el('#query').fill('бумажноенесуществующееслово')
  assert.equal(await el('[data-clip]').count(),0)
  await el('#query').fill('jam jar')
  await click('[data-clip=bit-near]')
  await el('#playhead').focus()
  await p.keyboard.press('End')
  assert.match(await words(),/банку/)
  await command('locale')
  assert.match(await words(),/jam jar/)
  await command('locale')
  await el('#query').fill('спокойной ночи')
  await click('[data-clip=a-lights-out]')
  await command('play')
  assert.match(await words(),/тикает/)
  await command('clear')
  const current=await progress()
  assert.ok(current<300)
  await el('#try-style').selectOption('court')
  assert.equal(await progress(),current)
  for(const [width,height] of [[390,844],[320,568],[844,390]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(210)
    await el('#playhead').evaluate(el=>{
      el.value='537'
      el.dispatchEvent(new Event('input',{bubbles:true}))
    })
    await snap(width)
    const errors=await p.evaluate(()=>{
      const elements=document.querySelectorAll('.reels button,#collection button,#clip-name,#cinema .transport,#cinema .patter,#cinema .takes-bar,#reel-list button')
      return Array.from(elements).filter(n=>n.clientWidth>0&&n.scrollWidth>n.clientWidth+1).map(n=>[n.innerText,n.scrollWidth-n.clientWidth])
    })
    assert.deepEqual(errors,[],'horizontal overflow at '+width+' '+JSON.stringify(errors))
    await command('script')
    await snap('script-'+width)
    await command('dismiss')
  }
  await p.setViewportSize({width:1120,height:740})
  await p.keyboard.press('Escape')
  const samples=await p.evaluate(()=>window.buffers)
  assert.ok(samples.some(t=>t>5),'No stereo clip above 5s '+samples)
  assert.equal(await el('#turn').textContent(),'Ваш ход')
  await p.goto(url+'?clip=nxq-story&set=medieval&take=42&lang=ru')
  await el('#watch').waitFor()
  const reply=el('#exchange p').last()
  assert.equal(await reply.isVisible(),false)
  await command('lines')
  await el('#playhead').evaluate(el=>{
    el.value='610'
    el.dispatchEvent(new Event('input',{bubbles:true}))
  })
  assert.equal(await reply.isVisible(),true)
  const retort=await reply.innerText()
  assert.match(retort,/вприсядку/)
  await el('#try-style').selectOption('modern')
  assert.equal(await reply.innerText(),retort)
  assert.equal(await progress(),610)
  await el('#playhead').focus()
  await p.keyboard.press('Home')
  assert.equal(await reply.isVisible(),false)
  assert.deepEqual(faults,[])
  console.log(engine, mode||'dev','Stories, transcript jumps, language, search, speed, audio, tap targets and Escape passed.',samples.map(t=>t.toFixed(2)))
}finally{
  await b.close()
  await srv?.close()
}
