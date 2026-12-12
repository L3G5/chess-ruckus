// Run with node --import tsx work/russian-comedy/trio-browser.mjs [dist|file]
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {preview,createServer} from 'vite'
import assert from 'node:assert/strict'
import {plays,trioSequence} from './trios.ts'
import {atLine} from './stories.ts'
import {ru} from '../../src/i18n/index.ts'
import {roleName} from '../../src/game/options.ts'

const mode=process.argv[2]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const dir='work/russian-comedy/screens'
mkdirSync(dir,{recursive:true})
const prefix=dir+'/'+engine+'-'+(mode||'dev')+'-trio-'
const server=mode==='file'?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
  preview:{host:'127.0.0.1',port:5442},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:5442,hmr:false},logLevel:'error'})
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
  await p.goto(url+'?clip=t-compartment&lang=ru&set=medieval&take=42')
  await el('#watch').waitFor()
  assert.equal(await el('[data-shelf=trio][aria-pressed=true]').innerText(),'На троих')
  assert.equal(await el('#reel-list [data-clip]').count(),12)
  await snap('poster')
  await film('watch')
  await p.waitForFunction(()=>window.buffers.some(n=>n>6))
  const seek=async(id,mark)=>{
    const tick=Math.round(1000*atLine(trioSequence(id),mark))
    await el('#playhead').evaluate((e,n)=>{
      e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}))
    },tick)
  }
  const marks={compartment:2.34,textbook:5.72,hide:2.42,hitch:4.46,witness:.34,portrait:4.224,
    promotion:.683,pony:3.46,snooze:2.61,cough:4.46,shuttle:2.74,mirror:6.82}
  const styles=['medieval','court','modern','festival']
  const inspect=async(id,lang)=>{
    const play=plays.get(id)
    assert.equal(await el('#clip-name').innerText(),play.title[lang==='ru'?0:1])
    const names=play.cast.map(r=>lang==='ru'?ru(roleName[r]):roleName[r])
    assert.equal(await el('#billing').textContent(),names.join(', '))
    const lines=await el('#script [data-line]').evaluateAll(rows=>rows.map(row=>({
      text:row.querySelector('span+span').lastChild.textContent.trim(),name:row.querySelector('b').textContent,
      active:row.getAttribute('aria-current')==='true',
    })))
    assert.equal(lines.length,play.lines.length)
    const cast=new Map()
    for(const [i,[seat,,russian,english]] of play.lines.entries()){
      const {text,name}=lines[i]
      assert.equal(text,lang==='ru'?russian:english,id)
      assert.ok(name.length>0)
      if(cast.has(seat))assert.equal(name,cast.get(seat))
      cast.set(seat,name)
    }
    assert.equal(new Set(cast.values()).size,3,JSON.stringify([...cast.entries()])+' in '+id)
    const spoken=lines.find(r=>r.active)
    assert.equal(await el('#exchange .current b').innerText(),spoken.name)
    assert.ok((await el('#exchange .current').textContent()).includes(spoken.text))
  }
  let index=0
  for(const [id] of plays){
    if(index)await click('[data-clip=t-'+id+']')
    await seek(id,marks[id])
    if(!mode)await el('#try-style').selectOption(styles[index%4])
    await inspect(id,'ru')
    const head=Number(await el('#playhead').inputValue())
    await snap(id)
    if(!mode){
      const actors=await p.evaluate(()=>{
        const t=window.game.menu.library.theatre
        return [...t.stage.actors].map(([id,a])=>({id,role:a.model.piece.role}))
      })
      assert.deepEqual(actors.map(a=>a.role),[...plays.get(id).cast])
    }
    await film('locale')
    await inspect(id,'en')
    assert.equal(Number(await el('#playhead').inputValue()),head)
    await film('locale')
    index++
  }
  console.log(engine,mode||'dev','12 trios, all 70 speeches, 3 distinct names and exact language swaps')
  await film('script')
  await click('#script [data-line="5"]')
  assert.match(await el('#exchange .current').innerText(),/угощаю|пломбира/u)
  await seek('mirror',6.8)
  await film('enlarge')
  await p.waitForFunction(()=>{
    const c=document.querySelector('#preview')
    return c.width>=Math.min(1600,c.clientWidth)-2&&c.clientWidth>800
  })
  await snap('ice')
  await p.keyboard.press('Escape')
  await film('search')
  for(const q of ['корон','станц','We just left it','как меня не видно','шведские троих','960 трио']){
    await el('#query').fill(q)
    if(['шведские троих','960 трио'].includes(q))assert.equal(await el('[data-clip^=t-]').count(),3)
    if(q==='как меня не видно')assert.ok(await el('[data-clip=t-portrait]').isVisible())
    if(q==='We just left it')assert.ok(await el('[data-clip=t-compartment]').isVisible())
  }
  await film('clear')
  await click('[data-shelf=long]')
  await click('[data-shelf=trio]')
  await click('[data-clip=t-snooze]')
  await seek('snooze',2.99)
  for(const [width,height] of [[320,568],[360,640],[390,844],[568,320],[736,360],[976,550]]){
    await p.setViewportSize({width,height})
    await snap('mobile-'+width)
    const r=await p.evaluate(()=>{
      const rect=document.querySelector('.contents').getBoundingClientRect()
      return [...document.querySelectorAll('#collection button,#exchange,.transport,.film-tools,.takes-bar,.reels button')].flatMap(el=>{
        const x=el.getBoundingClientRect()
        return x.left<rect.left-1||x.right>rect.right+1||el.scrollWidth>el.clientWidth+2?[el.outerHTML.slice(0,80)]:[]
      })
    })
    assert.deepEqual(r,[],width+' px '+JSON.stringify(r))
  }
  assert.ok(await p.evaluate(()=>window.buffers.length>8))
  assert.deepEqual(faults,[])
  console.log(engine,'audio, script jump, search, mobile layouts and enlarged theatre passed')
  if(!mode){
    await p.setViewportSize({width:1160,height:776})
    await p.evaluate(async()=>{
      game.menu.returnToGame()
      const {inspiration}=await import('/work/russian-comedy/trio-positions.ts')
      window.example=(id,preferences={})=>{
        const match=inspiration(id)
        game.begin({...game.options,...match.options,sound:false,...preferences},new Map(),match.initial)
        for(const turn of match.turns)game.match.push(turn.board,turn.result.move,turn.seed)
        game.apply(game.options,new Map(),true)
        game.menu.rehearse(game.match.turns.at(-1))
      }
    })
    for(const id of ['portrait','snooze','mirror','shuttle','promotion','pony']){
      await p.evaluate(n=>window.example(n),id)
      const button=el('[data-film=sketch]')
      const title=plays.get(id).title[0]
      assert.ok((await button.innerText()).includes(title))
      if(id==='snooze'||id==='portrait')await snap('ticket-'+id)
      await button.click()
      assert.equal(await el('#clip-name').innerText(),title)
      await seek(id,marks[id])
      assert.match(await el('#billing').innerText(),/По мотивам хода/)
      assert.equal(await el('#script [data-line]').count(),plays.get(id).lines.length)
      assert.ok(await el('#exchange .current').isVisible())
      assert.ok(await el('[data-film=original]').isVisible())
      await film('original')
      assert.ok(await el('[data-film=sketch]').isVisible())
      await p.keyboard.press('Escape')
      assert.equal(await el('#cinema').isVisible(),false)
    }
    for(const preference of [{frequency:'off'},{antics:false}]){
      await p.evaluate(preferences=>window.example('snooze',preferences),preference)
      assert.equal(await el('[data-film=sketch]').count(),0)
      await p.keyboard.press('Escape')
    }
    assert.deepEqual(faults,[])
    console.log(engine,'invitations tied to six legal replays, return path and comedy switches passed')
  }
}finally{
  await b.close()
  await server?.close()
}
