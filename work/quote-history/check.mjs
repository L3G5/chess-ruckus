import {browser} from '../qa/browser.mjs'
import {missedSlap} from '../compare-replay/fixture.mjs'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {ru} from '../../src/i18n/index.ts'

const home='work/quote-history'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache',logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const b=await browser()
mkdirSync(home+'/screens',{recursive:true})
const errors=[]
try{
  const p=await b.newPage({viewport:{width:390,height:844},locale:'en-US',hasTouch:true})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(19000)
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const film=k=>p.locator('[data-film='+k+']')
  const tap=async key=>film(key).tap()
  const query=p.locator('#query')
  const history=p.locator('[data-quote]')
  const speech=()=>p.locator('#exchange').textContent()
  const signed=()=>p.evaluate(()=>game.menu.library.turn?.result.san)
  const score=()=>p.locator('#billing').textContent()
  const screen=async label=>{
    await p.waitForTimeout(205)
    await p.screenshot({path:home+'/screens/'+engine+'-'+label+'.png'})
  }
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>!!window.game)
  const lines=await missedSlap(p)
  await p.evaluate(async()=>{
    const {playedGag}=await import('/src/game/reactions.ts')
    const turn=game.match.turns[1]
    turn.reaction=playedGag(turn.scene.stunt)
    game.menu.rehearse(undefined,{id:'pxn',style:'modern',seed:42})
  })
  await tap('search')
  assert.equal(await history.count(),0)
  await query.fill('А вот ТЕПЕРЬ попало')
  assert.equal(await history.count(),1)
  assert.match(await history.first().textContent(),/2\. exd5 · Len.*THAT one landed\./)
  assert.equal(await film('next').isDisabled(),false)
  await screen('reply')
  await query.press('Enter')
  assert.equal(await signed(),'exd5')
  assert.equal(await speech(),'Len THAT one landed.')
  assert.equal(await p.locator('#try-style').inputValue(),'court')
  assert.equal(await history.first().getAttribute('aria-pressed'),'true')
  await tap('locale')
  assert.equal(await query.inputValue(),'А вот ТЕПЕРЬ попало')
  assert.match(await speech(),/ТЕПЕРЬ/)
  await query.fill('Len landed')
  assert.equal(await history.count(),1)
  await tap('compare')
  assert.equal(await signed(),undefined)
  assert.equal(await history.first().getAttribute('aria-pressed'),'false')
  await tap('recorded')
  assert.equal(await history.first().getAttribute('aria-pressed'),'true')
  await screen('callback')
  await query.fill('Rita summer residence')
  assert.equal(await history.count(),1)
  assert.match(await history.first().textContent(),/6\. O-O/)
  await history.first().tap()
  assert.equal(await signed(),'O-O')
  assert.equal(await speech(),lines[1].map(pair=>pair.map(ru).join(' ')).join(''))
  assert.match(await score(),/O-O/)
  await p.setViewportSize({width:320,height:568})
  await screen('castle')
  await query.fill('O-O')
  assert.equal(await history.count(),1)
  assert.equal(await history.first().getAttribute('aria-pressed'),'true')
  assert.ok(await p.locator('[data-clip]').count()>1)
  assert.equal(await p.locator('#reel-list [aria-pressed=true]').count(),1)
  await tap('next')
  assert.equal(await signed(),undefined)
  assert.equal(await history.first().getAttribute('aria-pressed'),'false')
  await tap('prev')
  assert.equal(await signed(),'O-O')
  await p.setViewportSize({width:390,height:844})
  await screen('mixed')
  const reaction=await p.evaluate(()=>game.match.turns[1].reaction)
  assert.ok(reaction)
  if(reaction){
    await query.fill('d5')
    const row=history.filter({hasText:/1… d5/}).first()
    assert.equal(await row.count(),1)
    await row.tap()
    assert.equal(await p.locator('#cinema').getAttribute('data-clip-id'),reaction)
  }
  await query.fill('THAT one landed')
  await history.first().tap()
  await tap('favorite')
  await tap('clear')
  await tap('saved')
  assert.equal(await p.locator('[data-saved]').count(),1)
  assert.match(await p.locator('[data-saved]').textContent(),/ТЕПЕРЬ/)
  await p.evaluate(()=>{
    game.menu.close()
    game.begin(game.options,game.photos)
    game.menu.rehearse()
  })
  await tap('search')
  await query.fill('THAT one landed')
  assert.equal(await history.count(),0)
  await tap('clear')
  await tap('saved')
  await p.locator('[data-saved]').tap()
  assert.match(await speech(),/ТЕПЕРЬ/)
  assert.equal(await signed(),undefined)
  await p.evaluate(async()=>{
    const {review}=await import('/work/ru-replay/fixtures.ts')
    game.menu.close()
    const {options,match,remarks}=review('both','medieval')
    game.begin(options)
    game.openingAt=0
    game.match=match
    game.apply(options,new Map(),true)
    game.voice.spoken.length=0
    game.voice.spoken.push(...remarks)
    game.menu.rehearse()
  })
  await tap('search')
  for(const [q,move,san,line] of [
    ['A e4','A · 1. e4','e4','Залог'],
    ['B d6','B · 3… d6','d6','короной'],
    ['Сидр блинчик','B · 3. Nxe5','Nxe5','С чем вам блинчик?'],
    ['instructions','B · 3. Nxe5','Nxe5','Как его снять?'],
  ]){
    await query.fill(q)
    assert.equal(await history.count(),1,q)
    assert.ok((await history.first().textContent()).includes(move))
    await history.first().tap()
    assert.equal(await signed(),san)
    assert.ok((await score()).includes(move),await score())
    assert.ok((await speech()).includes(line))
  }
  await p.locator('#playhead').evaluate(e=>{e.value=530;e.dispatchEvent(new Event('input',{bubbles:true}))})
  await screen('other-board')
  assert.deepEqual(errors,[])
  console.log(engine,'A · 1. e4, B · 3… d6 and both voices on B · 3. Nxe5 reopened in Russian by either translation')
  console.log(engine,'RU and EN queries led back to exd5, its callback, a castle, a reaction and a saved excerpt after the rematch')
}catch(error){console.error(error);process.exitCode=1}
finally{await b.close();await server.close()}
