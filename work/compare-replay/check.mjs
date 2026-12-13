// Play the moves from the replay-link test, including Len's callback.
import { missedSlap } from './fixture.mjs'
import { browser } from '../qa/browser.mjs'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { ru } from '../../src/i18n/index.ts'

const home='work/compare-replay'
const engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache',logLevel:'error'})
await server.listen()
const url=server.resolvedUrls.local[0]
const client=await browser()
mkdirSync(home+'/screens',{recursive:true})
const errors=[]
const page=async()=>{
  const p=await client.newPage({viewport:{width:390,height:844},locale:'en-US'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(34000)
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
    writeText:async text=>{window.link=text}
  }}))
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  return p
}
const copy=async p=>{
  await p.evaluate(()=>{window.link=''})
  await p.locator('#clip-id').click()
  await p.waitForFunction(()=>!!window.link)
  return new URL(await p.evaluate(()=>window.link))
}
const speech=p=>p.locator('#exchange p').allTextContents()
const photo=async(p,path)=>{
  await p.waitForTimeout(210)
  await p.screenshot({path:home+'/screens/'+engine+'-'+path+'.png'})
}
try{
  const p=await page()
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>!!window.game)
  const lines=await missedSlap(p)
  assert.deepEqual(lines,[[['Len','THAT one landed.']],[['Rita','Your hiding place, sir.'],['Edwin','We prefer “summer residence.”']]])

  const loc=s=>p.locator(s)
  const film=key=>loc('[data-film="'+key+'"]')
  const action=key=>loc('dialog [data-do="'+key+'"]').first()
  const move=i=>loc('.history-list [data-replay="'+i+'"]:not([data-part])')
  const current=()=>loc('#cinema').getAttribute('data-clip-id')
  const pause=mark=>loc('#playhead').evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}))},mark)
  const stage=()=>p.evaluate(()=>{
    const {theatre:c}=game.menu.library
    return {
      lead:c.cast.lead.id,partner:c.cast.partner?.id,distance:c.spec.distance,
      from:c.places.from,to:c.places.to,seed:c.seed,
      angle:c.framing.angle,tilt:c.framing.tilt,scale:c.framing.scale,
      at:document.querySelector('#playhead').value,
    }
  })
  const fit=async()=>assert.deepEqual(await p.evaluate(()=>Array.from(document.querySelectorAll(
      'dialog,.history-list>div,.named-take,.film-heading,.patter,#after-move,.takes-bar'))
      .filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+2).map(e=>e.className||e.id)),[])
  const viewport=async(width,height)=>{
    await p.setViewportSize({width,height})
    await p.waitForTimeout(200)
    await fit()
  }
  await loc('nav [data-do=moves]').click()
  const title=await move(2).locator('small').innerText()
  assert.ok(title.trim())
  assert.equal(await move(0).locator('small').count(),0)
  await viewport(320,568)
  await photo(p,'history')
  await move(2).click()
  await pause('486')
  const exact=await stage()
  assert.equal(await current(),'pxp')
  assert.equal(await loc('#clip-name').innerText(),title)
  assert.ok((await film('compare').innerText()).includes('1/3'))
  assert.deepEqual(await speech(p),['Len THAT one landed.'])
  const ticket=await copy(p)
  assert.ok(ticket.searchParams.get('aside'))
  await viewport(390,844)
  await photo(p,'original')
  await film('compare').click()
  const second=await current()
  assert.ok(['pxp-story','pxp-encore'].includes(second))
  assert.equal(await film('recorded').isVisible(),true)
  assert.equal(await film('lines').isVisible(),true)
  assert.ok((await film('lines').innerText()).includes('Lines'))
  assert.deepEqual(await stage(),exact)
  assert.match(await loc('#billing').innerText(),/Alternate.*exd5/)
  await film('lines').click()
  const other=await speech(p)
  const variation=await copy(p)
  assert.equal(variation.searchParams.get('cast'),ticket.searchParams.get('cast'))
  assert.equal(variation.searchParams.has('aside'),false)
  await film('locale').click()
  await photo(p,'alternate')
  await fit()
  await p.keyboard.press('t')
  assert.equal(new Set(['pxp',second,await current()]).size,3)
  await p.keyboard.press('Shift+t')
  assert.equal(await current(),second)
  await film('locale').click()
  assert.deepEqual(await speech(p),other)
  await film('prev').click()
  assert.equal(await current(),'pxp')
  assert.deepEqual(await stage(),exact)
  assert.deepEqual(await speech(p),['Len THAT one landed.'])
  assert.equal((await copy(p)).href,ticket.href)
  await p.keyboard.press('Shift+t')
  await film('reset').click()
  assert.deepEqual(await stage(),exact)
  await loc('#try-style').selectOption('modern')
  assert.deepEqual(await stage(),exact)
  await viewport(320,568)
  await film('recorded').click()
  assert.equal(await current(),'pxp')
  assert.deepEqual(await speech(p),['Len THAT one landed.'])
  assert.deepEqual(await stage(),exact)
  await film('vary').click()
  await pause('620')
  await film('recorded').click()
  assert.deepEqual(await stage(),{...exact,at:'620'})
  if(engine==='chromium'){
    await viewport(390,844)
    await loc('#try-style').selectOption('court')
    await film('locale').click()
    for(const [i,n] of ['490','615','531'].entries()){
      await pause(n)
      await p.waitForTimeout(180)
      await loc('.projection').screenshot({path:home+'/screens/bill-'+i+'.png'})
      await film('compare').click()
    }
    await film('locale').click()
  }
  await action('moves').click()
  assert.ok(await move(2).evaluate(e=>e===document.activeElement))
  await move(6).click()
  await pause('541')
  assert.ok((await film('compare').innerText()).includes('/12'))
  const knight=await stage(),first=await current()
  const seen=new Set([first])
  for(let i=0;i<12;i++){
    await p.keyboard.press('t')
    assert.deepEqual(await stage(),knight)
    seen.add(await current())
  }
  assert.equal(seen.size,12)
  assert.equal(await current(),first)
  assert.equal(await film('recorded').count(),0)
  await action('moves').click()
  await move(10).click()
  assert.equal(await film('compare').isVisible(),false)
  await film('locale').click()
  assert.deepEqual(await speech(p),lines[1].map(row=>row.map(ru).join(' ')))
  await action('moves').click()
  await viewport(320,568)
  assert.equal(await move(2).locator('small').innerText(),ru(title))
  await photo(p,'history-ru')
  // A public link with a callback should keep the speakers and script
  // through one full turn around the three alternatives as well.
  await p.goto(ticket.href)
  await loc('#preview').waitFor()
  for(let i=0;i<3;i++)await film('compare').click()
  assert.equal((await copy(p)).href,ticket.href)
  assert.deepEqual(await speech(p),['Len THAT one landed.'])
  assert.deepEqual(errors,[])
  console.log(engine,'Three pawn captures, twelve knight moves, callbacks, camera, languages and castling passed')
} finally {
  await client.close()
  await server.close()
}
