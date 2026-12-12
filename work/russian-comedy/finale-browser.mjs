// Run with node --import tsx work/russian-comedy/finale-browser.mjs [dist|file]
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {preview,createServer} from 'vite'
import assert from 'node:assert/strict'
import {curtains,finaleSequence,finaleReasons} from './finales.ts'
import {atLine} from './stories.ts'
import {ru} from '../../src/i18n/index.ts'

const mode=process.argv[2]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
const prefix=dir+'/'+engine+'-'+(mode||'dev')+'-finale-'
const server=mode==='file'?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
  preview:{host:'127.0.0.1',port:5454},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:5454,hmr:false},logLevel:'error'})
if(!mode)await server.listen()
const url=mode==='file'?'file://'+resolve('offline/Chess-Ruckus.html'):server.resolvedUrls.local[0]
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1280,height:800}})
  p.setDefaultTimeout(18000)
  const faults=[]
  p.on('pageerror',e=>faults.push(e.message))
  if(mode==='file')p.on('request',r=>{if(/^http/.test(r.url()))faults.push(r.url().slice(0,92))})
  const el=s=>p.locator(s)
  const click=s=>el(s).click()
  const film=key=>click('[data-film="'+key+'"]')
  const snap=async label=>{
    await p.waitForTimeout(190)
    await p.screenshot({path:prefix+label+'.png'})
  }
  await p.addInitScript(()=>{
    window.buffers=[]
    const base=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer?.numberOfChannels===2)window.buffers.push(this.buffer.duration)
      return base.apply(this,args)
    }
  })

  const choose=action=>click('[data-do="'+action+'"]')
  const view=(width,height)=>p.setViewportSize({width,height})
  const seek=async(id,mark)=>{
    const tick=Math.round(1000*atLine(finaleSequence(id),mark))
    await el('#playhead').evaluate((e,n)=>{
      e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}))
    },tick)
  }
  const verify=async(id,lang)=>{
    const index=lang==='ru'?0:1,play=curtains.get(id)
    assert.equal(await el('#clip-name').innerText(),play.title[index])
    assert.ok((await el('#billing').innerText()).startsWith(finaleReasons[id][index]))
    const lines=await el('#script [data-line]').evaluateAll(els=>els.map(e=>e.querySelector('span+span').lastChild.textContent.trim()))
    assert.deepEqual(lines,play.lines.map(s=>s[index+2]),id)
  }
  await p.goto(url+'?clip=f-repeat&lang=ru&set=medieval&take=42')
  await el('#watch').waitFor()
  assert.equal(await el('[data-shelf=finale][aria-pressed=true]').innerText(),'После партии')
  assert.equal(await el('#reel-list [data-clip]').count(),17)
  await snap('poster')
  await film('watch')
  await p.waitForFunction(()=>window.buffers.some(n=>n>6))
  const marks={'mate-p':4.49,'mate-n':2.28,'mate-b':4.48,'mate-r':1.73,'mate-q':5.87,smother:1.23,
    scholar:4.27,fool:3.54,hatch:4.39,castle:3.54,double:4.61,rush:3.27,quiet:4.68,repeat:3.24,fifty:4.84,bare:4.79,resign:3.26}
  for(const [i,[id,scene]] of Array.from(curtains.entries()).entries()){
    await click('[data-clip=f-'+id+']')
    await seek(id,marks[id])
    if(!mode)await el('#try-style').selectOption(['medieval','modern','court','festival'][i%4])
    await verify(id,'ru')
    const first=await el('#playhead').inputValue()
    await film('locale')
    assert.equal(await el('#playhead').inputValue(),first)
    await verify(id,'en')
    const answer=scene.lines[Math.floor(marks[id])][3]
    assert.ok((await el('#exchange .current').textContent()).includes(answer),id)
    await film('locale')
    if(!mode)await snap(id)
  }
  await film('script')
  await click('#script [data-line="5"]')
  assert.ok((await el('#exchange .current').textContent()).includes('Не верит'))
  await film('search')
  for(const [text,id] of [['Спёртый мат','smother'],['Scholar’s mate','scholar'],['валенки','rush'],['fool’s mate','fool'],['Сопрано','double'],['material','bare']]){
    await el('#query').fill(text)
    assert.ok(await el('[data-clip="f-'+id+'"]').isVisible(),text)
  }
  await film('clear')
  await click('[data-shelf=trio]')
  await click('[data-shelf=finale]')
  await click('[data-clip=f-fifty]')
  await seek('fifty',4.76)
  for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[740,360],[800,550]]){
    await view(width,height)
    await snap('mobile-'+width)
    const r=await p.evaluate(()=>{
      const rect=document.querySelector('.contents').getBoundingClientRect()
      return [...document.querySelectorAll('#collection button,#exchange,.transport,.film-tools,.takes-bar,.reels button')].flatMap(el=>{
        const x=el.getBoundingClientRect()
        return x.left<rect.left-1||x.right>rect.right+1||el.scrollWidth>el.clientWidth+2?[el.outerHTML.slice(0,100)]:[]
      })
    })
    assert.deepEqual(r,[],width+' px '+JSON.stringify(r))
  }
  await p.keyboard.press('Escape')
  await view(390,844)
  await choose('resign')
  await choose('giveup')
  assert.equal(await el('.finale b').innerText(),'Погромче')
  await snap('zero-moves')
  await choose('finale')
  await verify('resign','ru')
  assert.equal(await el('[data-film=last-move]').count(),0)
  await seek('resign',5.68)
  await snap('phone')
  await film('locale')
  await choose('result')
  assert.equal(await el('.finale b').innerText(),'A Little Louder')
  await choose('again')
  assert.ok(!await el('#modal').isVisible())
  assert.deepEqual(faults,[])
  console.log(engine,mode||'dev','17 finales, 88 bilingual cues, search, sound, 6 viewports, resignation and rematch passed')
  if(!mode){
    await view(1180,790)
    await p.evaluate(async()=>{
      const {rehearsal}=await import('/work/ru-finales/positions.ts')
      const {curtainFor}=await import('/src/game/finale.ts')
      const {createPosition}=await import('/work/chess/index.ts')
      const {t,russian}=await import('/src/i18n/index.ts')
      window.prepare=async(id,style,preferences={})=>{
        if(game.menu.open)game.menu.returnToGame()
        if(!russian())game.language()
        const {start,steps}=rehearsal(id)
        const startBoards=id==='rush'?[start,createPosition('bughouse',518,'B')]:[start]
        game.begin({...game.options,players:'local',lineup:'four',variant:start.variant,style,frequency:'often',sound:false,...preferences},new Map(),startBoards)
        game.director.random=()=>0
        for(const [i,s] of steps.entries()){
          game.perform(0,s.move,42+i)
          game.time=game.main.finalTime+.2
          game.main.tick(game.time)
          game.voice.tick(game.time)
          game.time+=7200
          game.voice.tick(game.time)
        }
        if(id==='resign')game.match.resign()
        game.endingAt=0
        game.menu.result()
        const c=curtainFor(game.match)
        return {id:c.id,actors:[c.lead,c.partner].map(a=>[a.id,a.role,t(game.director.actor(a).name)]),san:game.match.turns.at(-1).result.san}
      }
    })
    for(const [i,id] of Array.from(curtains.keys()).entries()){
      const style=['court','medieval','modern','festival'][i%4]
      const {actors,san}=await p.evaluate(args=>window.prepare(...args),[id,style])
      assert.equal(await el('.finale b').innerText(),curtains.get(id).title[0],id)
      if(id==='fool'||id==='hatch')await snap('result-'+id)
      await choose('finale')
      await seek(id,marks[id])
      await verify(id,'ru')
      const pair=await p.evaluate(()=>{
        const l=game.menu.library
        const {lead,partner}=l.theatre.cast
        return [lead,partner].map((piece,i)=>[piece.id,piece.role,l.names[i]])
      })
      assert.deepEqual(pair.map(([id,role,name])=>[id,role,ru(name)]),actors,id)
      if(id!=='resign'){
        assert.ok((await el('[data-film=last-move]').innerText()).includes(san))
        await film('last-move')
        assert.ok((await el('#billing').innerText()).includes(san))
        await film('curtain')
        await verify(id,'ru')
      }
      await p.keyboard.press('Escape')
      assert.ok(await el('.result').isVisible(),id)
    }
    for(const preferences of [{frequency:'off'},{speed:'reduced'}]){
      await p.evaluate(prefs=>window.prepare('bare','court',prefs),preferences)
      await choose('finale')
      if(preferences.frequency)assert.ok(!await el('.patter').isVisible()&&!await el('#script').isVisible())
      else assert.ok(await el('#watch').isVisible())
      await p.keyboard.press('Escape')
    }
    assert.deepEqual(faults,[])
    console.log(engine,'all 17 real games used the right actors. Last move, return and accessibility switches passed.')
  }
}finally{await b.close();await server?.close()}
