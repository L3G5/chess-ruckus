// From repository root use node work/critic-parlour/parlour.mjs [local|four|classic|chess960|team]
// Phone sizes and tap coordinates are intentional. No invites are written to disk.
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { systemBrowser } from '../qa/browser.mjs'
import { mkdirSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('.', import.meta.url))
for (const dir of ['.cache', 'screens']) mkdirSync(root + dir, {recursive:true})
process.env.TMPDIR = root + '.cache'
const site = await createServer({
  configFile:false, cacheDir:root + '.cache/vite', logLevel:'error',
  server:{watch:null, hmr:false, host:'127.0.0.1', port:0}
})
await site.listen()
const base = site.resolvedUrls.local[0]
const browser = await chromium.launch({
  executablePath:systemBrowser(),
  args:['--disable-background-networking', '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']
})
const errors = []
const pages = []
const log = console.log
const pause = ms => new Promise(r => setTimeout(r, ms))
const loc = (i,s) => pages[i].locator(s).first()
const see = (i,s,re) => pages[i].locator(s).filter({hasText:re}).first().waitFor()
const tap = (i,s) => loc(i,s).tap()
const nav = (i,key) => tap(i,'nav [data-do="'+key+'"]')
const act = (i,key) => tap(i,'dialog [data-do="'+key+'"]')
const field = (i,key,value) => tap(i,'dialog [data-field="'+key+'"][data-value="'+value+'"]')
const turn = (i,re=/Your move|Ваш ход/) => see(i,'#turn',re)
const last = (i,san) => see(i,'#last:not([hidden])',san)
const board = i => loc(i,'nav [data-do=room]').waitFor()
const seat = i => loc(i,'.room-seat.self').getAttribute('data-chair')
const touch = (i,x,y) => pages[i].touchscreen.tap(x,y)
const ready = i => loc(i,'nav [data-do=new]').waitFor({timeout:30000})
const reloaded = async i => { await pages[i].reload(); await ready(i) }

async function start(i,lang='ru',width=320,height=568,motion='reduce'){
  const ctx=await browser.newContext({
    isMobile:true, hasTouch:true, deviceScaleFactor:1, serviceWorkers:'block',
    viewport:{width,height},reducedMotion:motion,locale:lang==='ru'?'ru-RU':'en-US'
  })
  // Emulate copying between different people's phones without using the system clipboard.
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
    configurable:true,value:{writeText:async text=>window.copyBuffer=text}
  }))
  await ctx.route(/^https?:/,r=>r.request().url().startsWith(base)?r.continue():r.abort())
  await ctx.routeWebSocket(/^wss?:/,ws=>ws.close())
  const p=pages[i]=await ctx.newPage()
  p.setDefaultTimeout(23000)
  p.on('pageerror',e=>errors.push(e.name))
  await p.goto(base+'?lang='+lang)
  await ready(i)
  assert.equal(await loc(i,'html').getAttribute('lang'),lang)
}

async function shot(i,name){
  const p=pages[i]
  await p.evaluate(()=>document.fonts.ready)
  await p.screenshot({path:root+'screens/'+name+'.png',
    style:'.invite strong,#join-code,#pair-input,#pair-output,#manual-link {visibility:hidden!important}'})
}

async function move(i,from,to,san){
  await touch(i,...from)
  await loc(i,'.person.picked').waitFor()
  await touch(i,...to)
  if(san)await last(i,san)
}

async function save(i){
  const [d]=await Promise.all([pages[i].waitForEvent('download'),act(i,'download')])
  const contents=await readFile(await d.path(),'utf8')
  await d.delete()
  return contents
}

async function setup(i,variant,online=false,lineup='four',side='w'){
  await nav(i,'new')
  await field(i,'players',online?'online':'local')
  if(online)await field(i,'access','wifi')
  await field(i,'variant',variant)
  if(variant==='bughouse'){
    await field(i,'lineup',lineup)
    if(lineup==='team')await field(i,'level','casual')
  }
  if(variant==='chess960')await loc(i,'#scharnagl').fill('3')
  if(online||lineup==='team')await field(i,'side',side)
}

async function connect(g,count,mode='join'){
  await act(0,'pair')
  await loc(0,'.pairing[data-step=offer]').waitFor()
  await act(0,'pair-copy')
  const offer=await pages[0].evaluate(()=>window.copyBuffer)
  assert.ok(offer.includes('cr1.offer.'))
  if(mode==='return'){
    if(await loc(g,'#join-code').isVisible())await act(g,'apply')
    else{
      if(!await loc(g,'dialog.room').isVisible())await nav(g,'room')
      await act(g,'pair')
    }
    await loc(g,'#pair-input').fill(offer)
    await act(g,'pair-submit')
  }else{
    if(mode==='fresh'){
      assert.ok(offer.startsWith(base))
      await pages[g].goto(offer)
    }else{
      await nav(g,'new')
      await field(g,'players','online')
      await field(g,'access','join')
      await loc(g,'#join-code').fill(offer)
    }
    await see(g,'dialog [data-do=apply]',/Reply to host|Ответить ведущему/)
    await act(g,'apply')
  }
  await loc(g,'.pairing[data-step=answer]').waitFor()
  await act(g,'pair-copy')
  const reply=await pages[g].evaluate(()=>window.copyBuffer)
  assert.ok(reply.startsWith('cr1.answer.'))
  await loc(0,'#pair-input').fill(reply)
  await act(0,'pair-submit')
  await see(0,'.room-title span',count+' / ')
  if(mode==='join')await see(g,'.room-title span',count+' / ')
  if(mode==='fresh')await see(g,'.room-status',/original tab/)
}

async function play(count){
  await act(0,'launch')
  await Promise.all(Array.from({length:count},(_,i)=>board(i)))
  await pause(500)
}

async function local(){
  await start(0)
  await setup(0,'bughouse')
  await act(0,'apply')
  await turn(0,/Ход белых/)
  await move(0,[175,308],[174,262],'e4')
  await turn(0,/Ход чёрных/)
  await move(0,[146,196],[146,239],'d5')
  await turn(0,/Ход белых/)
  await move(0,[174,261],[146,239],'exd5')
  await turn(0,/Ход чёрных/)
  await tap(0,'#partner-expand')
  await tap(0,'#other')
  await turn(0,/B · Ход белых/)
  await move(0,[147,196],[147,239],'e4')
  await turn(0,/Ход чёрных/)
  await tap(0,'[data-drop]')
  await touch(0,204,287)
  await last(0,'P@c6')
  await turn(0,/Ход белых/)
  await tap(0,'#last')
  await loc(0,'#playhead').waitFor()
  await shot(0,'repeat-local-drop')
  await act(0,'moves')
  assert.match(await save(0),/P@c6/)
  await act(0,'cancel')
  await nav(0,'undo')
  await nav(0,'moves')
  await loc(0,'[data-do=redo]').waitFor()
  await shot(0,'repeat-footer')
  const edge=(await loc(0,'dialog [data-do=undo]').boundingBox()).x
  log('Undo left edge',Math.round(edge))
  assert.ok(edge>6)
  await act(0,'redo')
  await last(0,'P@c6')

  await setup(0,'chess960')
  await shot(0,'repeat-960-setup')
  await act(0,'apply')
  await turn(0,/Ход белых/)
  await tap(0,'[data-do=help]')
  await shot(0,'repeat-960-help')
  const heading=await loc(0,'[data-rules=chess960]').boundingBox()
  assert.ok(heading.y>0&&heading.y<400)
  await act(0,'cancel')
  await move(0,[214,347],[246,347],'1. O-O')
  await turn(0,/Ход чёрных/)
  await move(0,[205,153],[235,154],'1… O-O')
  await turn(0,/Ход белых/)
  await shot(0,'repeat-960-castled')

  await setup(0,'bughouse',false,'team','b')
  await act(0,'apply')
  await turn(0,/A · Ход чёрных/)
  await tap(0,'#partner-expand')
  await touch(0,175,348)
  await turn(0,/B · Ход белых/)
  await tap(0,'#switch-board')
  await turn(0,/A · Ход чёрных/)
  await move(0,[145,309],[145,262])
  await turn(0,/A · Ход чёрных/)
  await tap(0,'#switch-board')
  await turn(0,/B · Ход белых/)
  await move(0,[175,308],[175,262])
  await turn(0,/B · Ход белых/)
  await nav(0,'moves')
  const record=await save(0)
  assert.match(record,/1a\. e5/)
  assert.match(record,/1B\. e4/)

  await start(1,'en',360,640,'no-preference')
  await setup(1,'standard')
  await tap(1,'.switches .toggle')
  await act(1,'apply')
  await turn(1,/White to move/)
  for(const [from,to,san] of [
    [[236,360],[235,331],'f3'],[[161,360],[162,300],'e5'],
    [[275,360],[269,300],'g4'],[[199,395],[58,270],'Qh4#']
  ]){
    await move(1,from,to,san)
    if(san!=='Qh4#'){
      await turn(1,/to move/)
      await pause(1000)
    }
  }
  await see(1,'dialog.result','Black wins')
  await shot(1,'repeat-classic-mate')
}

async function classic(){
  await start(0,'en',390,844)
  await start(1)
  await setup(0,'standard',true,'four','b')
  await act(0,'apply')
  await connect(1,2)
  await play(2)
  await turn(1)
  await move(1,[177,317],[176,262],'e4')
  await turn(0)
  await nav(1,'room')
  await shot(1,'repeat-room-before')
  const before=await loc(1,'dialog').innerText()
  await move(0,[216,459],[216,393],'d5')
  await see(1,'.room-now',/d5/)
  await shot(1,'repeat-room-after')
  assert.notEqual(before,await loc(1,'dialog').innerText())
  await act(1,'cancel')
  await turn(1)
  await nav(0,'moves')
  await move(1,[176,262],[143,235],'exd5')
  await see(0,'.record-news',/exd5/)
  await shot(0,'repeat-record-after')
  assert.match(await save(0),/exd5/)
  await act(0,'cancel')
  await turn(0)
  // A messenger can open a new browser instead of the guest's original tab.
  // Leave that seat held, then reconnect with the original page.
  await reloaded(1)
  await nav(0,'room')
  await loc(0,'[data-do=release-Aw]').waitFor()
  await start(2,'en',360,640)
  await connect(2,1,'fresh')
  await shot(2,'repeat-fresh-tab')
  await shot(0,'repeat-fresh-host')
  await connect(1,2,'return')
  await turn(0)
  await act(0,'cancel')
  await last(1,'exd5')
}

async function chess960(){
  await start(0)
  await start(1,'en',360,640,'no-preference')
  await setup(0,'chess960',true)
  await shot(0,'repeat-private-960')
  await act(0,'apply')
  await connect(1,2)
  await see(1,'.castle-hint',/king/)
  await shot(1,'repeat-960-guest')
  await play(2)
  await turn(0)
  await move(0,[214,347],[246,347],'1. O-O')
  await turn(1)
  await tap(0,'#last')
  await loc(0,'#playhead').waitFor()
  await move(1,[121,395],[83,395],'1… O-O')
  await see(0,'.live-return',/O-O/)
  await shot(0,'repeat-replay-960')
  await tap(0,'.live-return')
  await turn(0)
  await nav(0,'moves')
  assert.match(await save(0),/1\. O-O O-O/)
}

async function team(){
  await start(0,'en',390,844)
  await start(1)
  await setup(0,'bughouse',true,'team','b')
  await act(0,'apply')
  await connect(1,2)
  assert.deepEqual(await Promise.all([seat(0),seat(1)]),['Ab','Bw'])
  await play(2)
  await Promise.all([turn(0),turn(1)])
  const cue=async(i,code)=>{
    await tap(i,'#ask-team')
    await tap(i,'[data-signal='+code+']')
  }
  await Promise.all([cue(0,'n'),cue(1,'p')])
  await see(1,'#team-live',/Конь/)
  await tap(1,'#ask-team')
  await shot(1,'repeat-signals')
  await tap(1,'[data-signal=yes]')
  await see(0,'#team-live',/OK/)
  await Promise.all([move(0,[215,457],[215,392]),move(1,[175,308],[175,262])])
  await Promise.all([turn(0),turn(1)])
  await Promise.all([nav(0,'moves'),nav(1,'moves')])
  const [a,b]=await Promise.all([save(0),save(1)])
  assert.equal(a,b)
  assert.match(a,/1a\. d5/)
  assert.match(a,/1B\. e4/)
  assert.match(a,/2A\./)
  assert.match(a,/1b\./)
}

const cases={local,classic,chess960,team,four}
const wanted=process.argv[2]?[process.argv[2]]:Object.keys(cases)
let current=''
try{
  log('Chromium',browser.version())
  for(current of wanted){
    log('Testing',current)
    await cases[current]()
    assert.deepEqual(errors,[])
    for(const p of pages)await p.context().close()
    pages.length=0
    log('Passed',current)
  }
}catch(e){
  // Raw errors can contain invite text. Only report a stack location and chess labels.
  log('Stopped',current,e.name,errors,(e.stack||'').split('\n')
    .filter(line=>line.includes('parlour.mjs:')).map(line=>line.split('parlour.mjs:').at(-1)))
  for(const [i,p] of pages.entries()){
    log(i,await p.evaluate(()=>['#turn','#last:not([hidden])','dialog[open] #modal-title','.room-status']
      .map(s=>document.querySelector(s)?.textContent).filter(Boolean)).catch(()=>[]))
    await shot(i,'repeat-stopped-'+current+'-'+i).catch(()=>{})
  }
  process.exitCode=1
}finally{
  await browser.close()
  await site.close()
}

async function four(){
  await start(0)
  await start(1,'en',360,640)
  await start(2,'ru',375,667)
  await start(3,'en',390,844)
  await setup(0,'bughouse',true,'four','b')
  await act(0,'apply')
  await connect(1,2)
  await act(1,'seat-Aw')
  await loc(1,'.room-seat.self[data-chair=Aw]').waitFor()
  await shot(0,'repeat-moved')
  await connect(2,3)
  await connect(3,4)
  await see(1,'.room-title span','4 / 4')
  const allSeats=()=>Promise.all([0,1,2,3].map(seat))
  assert.deepEqual(await allSeats(),['Ab','Aw','Bw','Bb'])
  const before=await loc(0,'dialog').innerText()
  await shot(0,'repeat-swap-before')
  await act(1,'swap-Bw')
  await loc(0,'.seat-change').waitFor()
  await shot(0,'repeat-swap-proposed')
  await tap(2,'[data-do^=accept-]')
  await loc(0,'.seat-change').waitFor({state:'detached'})
  await loc(1,'.room-seat.self[data-chair=Bw]').waitFor()
  await loc(2,'.room-seat.self[data-chair=Aw]').waitFor()
  assert.deepEqual(await allSeats(),['Ab','Bw','Aw','Bb'])
  assert.notEqual(before,await loc(0,'dialog').innerText())
  await see(0,'[data-chair=Bw] small',/Гость 1/)
  await shot(0,'repeat-swap-after')
  await play(4)

  await Promise.all([move(1,[199,359],[197,300],'e4'),move(2,[205,375],[205,317],'e4')])
  await Promise.all([turn(0),turn(3)])
  await tap(3,'#ask-team')
  await tap(3,'[data-signal=p]')
  await see(2,'#team-live',/Пешка/)
  await Promise.all([move(3,[215,456],[215,379],'d5'),move(0,[174,308],[174,262],'d5')])
  await Promise.all([turn(1),turn(2)])
  await move(1,[236,394],[95,270],'Bb5+')
  await turn(3,/Check! Your move/)
  await tap(3,'#last')
  await loc(3,'#playhead').waitFor()
  await move(2,[205,313],[170,283],'exd5')
  await see(3,'.live-return',/Check! · Pawn ready/)
  await shot(3,'repeat-checked')
  await reloaded(2)
  await see(3,'.live-return',/Paused/)
  await nav(0,'room')
  await loc(0,'[data-do=release-Aw]').waitFor()
  await connect(2,4,'return')
  await see(3,'.live-return',/Check! · Pawn ready/)
  await tap(3,'.live-return')
  await turn(3)
  await tap(3,'[data-drop]:enabled')
  await touch(3,254,420)
  await last(3,'P@c6')
  await last(1,'P@c6')
  await shot(3,'repeat-dropped')
  await reloaded(0)
  await loc(0,'[data-do=resume]').waitFor()
  await shot(0,'repeat-host-reload')
  await act(0,'resume')
  await board(0)
  await pause(900)
  await shot(0,'repeat-host-restored')
  await loc(0,'dialog.room[open]').waitFor()
  await see(0,'[data-chair=Bw] small',/Гость 1/)
  await see(0,'[data-chair=Aw] small',/Гость 2/)
  await nav(3,'room')
  await shot(3,'repeat-guest-lost')
  await shot(0,'repeat-held')
  await connect(3,2,'return')
  await connect(1,3,'return')
  await connect(2,4,'return')
  for(const i of [0,1,2,3]){
    if(!await loc(i,'dialog.room').isVisible())await nav(i,'room')
    await see(i,'.room-title span','4 / 4')
  }
  assert.deepEqual(await allSeats(),['Ab','Bw','Aw','Bb'])
  for(const i of [0,1,2,3])await act(i,'cancel')
  await turn(0)
  await move(0,[175,333],[175,262],'Qxd5')
  await loc(1,'[data-drop]:enabled').waitFor()
  await nav(3,'resign')
  await act(3,'giveup')
  const records=[]
  for(const i of [0,1,2,3]){
    await loc(i,'dialog.result[open]').waitFor()
    await act(i,'moves')
    records.push(await save(i))
  }
  assert.equal(new Set(records).size,1)
  assert.match(records[0],/P@c6 2a\. Qxd5 0-1/)
  for(const i of [0,1,2,3]){
    await act(i,'cancel')
    await nav(i,'resign')
    await act(i,'again')
  }
  await turn(2)
  await turn(1)
  log('All 4 seats restored, block and recapture recorded, rematch started.')
}
