// Start with a callback from a real exd5. A rematch clears the game record,
// so any later success must be a reconstruction from the public repertory.
import {browser} from '../qa/browser.mjs'
import {missedSlap} from '../compare-replay/fixture.mjs'
import {createServer} from 'vite'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {savedKey} from '../../src/library/saved.ts'

const home='work/saved-scenes'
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
  p.setDefaultTimeout(17000)
  await p.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
  const film=k=>p.locator('[data-film='+k+']')
  const clip=k=>p.locator('[data-saved="'+k+'"]')
  const active=()=>p.locator('[data-saved][aria-pressed=true]').getAttribute('data-saved')
  const item=()=>p.locator('#exchange').textContent()
  const star=async()=>film('favorite').getAttribute('aria-pressed')
  const saved=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),savedKey)
  const screen=async label=>{
    await p.waitForTimeout(180)
    await p.screenshot({path:home+'/screens/'+engine+'-'+label+'.png'})
  }
  const tap=async key=>film(key).tap()
  const pause=val=>p.locator('#playhead').evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('input',{bubbles:true}))},val)
  const check=async state=>{
    const issues=await p.evaluate(()=>{
      const parts=['dialog','.film-tools','#reel-list','.projection','.patter','.transport','.takes-bar','.film-heading','.shelf-actions','.film-actions']
      const errors=[]
      for(const key of parts){
        const el=document.querySelector(key)
        if(el.scrollWidth>el.clientWidth+2)errors.push(key+' overflow '+el.scrollWidth+' / '+el.clientWidth)
      }
      const buttons=[...document.querySelectorAll('.film-tools button')].filter(e=>e.offsetWidth)
      for(const [i,a] of buttons.entries()){
        const box=a.getBoundingClientRect()
        if(a.scrollWidth>a.clientWidth+2)errors.push((a.dataset.film||a.dataset.actor||a.dataset.shelf)+' clipped')
        for(const c of buttons.slice(i+1)){
          const other=c.getBoundingClientRect()
          if(other.left<box.right-.1&&other.right>box.left+.1&&other.top<box.bottom-.1&&other.bottom>box.top+.1)
            errors.push(a.outerHTML.slice(0,36)+' meets '+c.outerHTML.slice(0,36))
        }
      }
      return errors
    })
    if(issues.length){await screen('bad-'+state);throw Error(state+' '+issues.join(' '))}
  }
  await p.goto(url+'?lang=en')
  await p.waitForFunction(()=>!!window.game)
  await missedSlap(p)
  await p.evaluate(()=>game.menu.rehearse(game.match.turns[2]))
  assert.equal(await item(),'Len THAT one landed.')
  await pause(486)
  await tap('favorite')
  assert.equal(await star(),'true')
  const callback={id:'pxp',style:'court',seed:1638678810,cast:'1219',aside:'305a9b0c.12'}
  assert.deepEqual(await saved(),[callback])
  await screen('callback')
  await tap('compare')
  assert.equal(await star(),'false')
  await tap('favorite')
  const first=await item()
  await tap('lines')
  const other=await item()
  assert.notEqual(other,first)
  assert.equal(await star(),'false')
  await tap('favorite')
  await tap('saved')
  assert.equal(await active(),'0')
  await tap('next')
  assert.equal(await active(),'1')
  assert.equal(await item(),first)
  await tap('prev')
  assert.equal(await item(),other)
  assert.equal(await active(),'0')
  await tap('locale')
  assert.equal(await active(),'0')
  assert.match(await clip(2).textContent(),/ТЕПЕРЬ/)
  await screen('russian')
  await p.evaluate(()=>{
    game.menu.close()
    game.begin({...game.options,style:'modern',language:true,cheeky:true},game.photos)
    game.menu.rehearse()
  })
  assert.equal(await p.evaluate(()=>game.match.turns.length),0)
  await tap('saved')
  await clip(2).tap()
  assert.match(await item(),/ТЕПЕРЬ/)
  assert.equal(await p.locator('#try-style').inputValue(),'court')
  assert.equal(await p.evaluate(()=>game.options.style),'modern')
  await tap('locale')
  assert.equal(await item(),'Len THAT one landed.')
  assert.equal(await active(),'2')
  await clip(1).tap()
  assert.equal(await item(),first)
  await p.goto(url+'?clip=nxn&set=medieval&take=1910&lang=ru')
  await p.locator('#watch').waitFor()
  await tap('favorite')
  await tap('saved')
  assert.equal(await p.locator('[data-saved]').count(),4)
  await p.waitForTimeout(1900)
  await screen('medieval')
  await tap('favorite')
  assert.equal(await p.locator('[data-saved]').count(),3)
  await p.locator('#play-rate').selectOption('1.5')
  await tap('queue')
  assert.equal(await active(),'0')
  await p.waitForFunction(()=>document.querySelector('[data-saved="1"]')?.getAttribute('aria-pressed')==='true')
  await p.waitForFunction(()=>document.querySelector('[data-saved="2"]')?.getAttribute('aria-pressed')==='true')
  await p.waitForFunction(()=>document.querySelector('[data-film=queue]')?.getAttribute('aria-pressed')==='false')
  assert.equal(await active(),'2')
  assert.match(await item(),/ТЕПЕРЬ/)
  await screen('queue')
  console.log(engine,'saved callback and two takes survived a rematch, new language, different opt-ins, reload and a full playlist')
  for(const [w,h] of [[320,568],[568,320],[390,844],[360,700],[780,800],[1024,720],[1280,920]]){
    await p.setViewportSize({width:w,height:h})
    for(const lang of ['ru','en']){
      if(await p.locator('html').getAttribute('lang')!==lang)await tap('locale')
      const mode=w+'-'+lang
      await p.waitForTimeout(135)
      await check(mode+'-saved')
      for(const tab of ['captures','stories','antics','specials']){
        await p.locator('[data-reel='+tab+']').tap()
        await p.waitForTimeout(60)
        await check(mode+'-'+tab)
      }
      await tap('saved')
    }
  }
  console.log(engine,'70 list layouts with no overflow or overlaps')
  await p.addInitScript(()=>Object.defineProperty(Storage.prototype,'setItem',{value(){throw Error('blocked')}}))
  await p.goto(url+'?clip=pxn-encore&line=0&take=42&set=medieval&lang=ru')
  await p.locator('#watch').waitFor()
  await tap('favorite')
  assert.match(await p.locator('.film-notice').textContent(),/Только в этой вкладке/)
  await tap('saved')
  assert.equal(await p.locator('[data-saved]').count(),4)
  await p.keyboard.press('Escape')
  await p.evaluate(()=>game.menu.rehearse())
  await tap('saved')
  assert.equal(await p.locator('[data-saved]').count(),4)
  for(let i=0;i<4;i++){
    await clip(0).tap()
    await tap('favorite')
  }
  assert.equal(await p.locator('[data-saved]').count(),0)
  assert.match(await p.locator('#reel-list').textContent(),/звёздочку/)
  assert.equal(await film('next').isEnabled(),false)
  await tap('saved')
  assert.ok((await p.locator('[data-clip]').count())>0)
  assert.deepEqual(errors,[])
  console.log(engine,'blocked storage is temporary across dialog closes, deleting the last star left usable controls')
}finally{await b.close();await server.close()}
