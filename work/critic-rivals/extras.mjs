import { createServer } from 'vite'
import { resolve } from 'node:path'
const server = await createServer({configFile:false,cacheDir:resolve("work/critic-rivals/screens/vite"),server:{host:'127.0.0.1',port:53187,strictPort:true,hmr:false,watch:null}})
await server.listen()
import {browser} from '../qa/browser.mjs'
process.env.TMPDIR=resolve('work/critic-rivals/screens')
const b=await browser(['--disable-background-networking','--no-first-run'])
const origin="http://127.0.0.1:53187"
const page=await b.newPage({hasTouch:true,viewport:{width:1100,height:750}})
page.on('pageerror',err=>console.log(err.message))
page.on('console',m=>{if(m.type()==='error') console.log(m.text())})
await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
page.setDefaultTimeout(10000)
const loc=s=>page.locator(s), click=s=>loc(s).click(), press=k=>page.keyboard.press(k)
const go=async q=>{await page.goto(origin+'/'+q);await loc('#watch').waitFor({state:'visible'});await page.waitForTimeout(500)}
const snap=async tag=>{await page.screenshot({path:process.env.TMPDIR+'/'+tag+'.jpg',quality:86})}
const info=async tag=>console.log(tag,await page.evaluate(()=>{const $=s=>document.querySelector(s);return [$('#clip-name')?.innerText,$('#playhead')?.value,$('#clip-id')?.innerText,$('[data-film=queue]')?.ariaPressed,$('#query')?.value,$('#reel-list')?.childElementCount,$('#exchange')?.textContent]}))
const tap=s=>loc(s).tap()
const es=async (tag)=>console.log(tag,await page.evaluate(()=>{let rows=Array.from(document.querySelectorAll('[data-clip]'));let texts=rows.map(r=>r.lastElementChild.getBoundingClientRect());const overlaps=texts.filter((r,i)=>r.bottom>texts[i+2]?.top);const spills=rows.filter((r,i)=>r.getBoundingClientRect().bottom<texts[i].bottom||r.getBoundingClientRect().top>texts[i].top);return {count:rows.length,overlaps:overlaps.length,spills:spills.length,css:getComputedStyle(document.querySelector('#reel-list')).gridTemplateRows.slice(0,24),examples:spills.slice(0,4).map(x=>x.dataset.clip)}}))
try {
 await go('?clip=rxq-encore&set=medieval&take=42')
 await press('/')
 const q=loc('#query')
 const word=await page.evaluate(async()=>{
   const {findClips}=await import('/src/library/find.ts')
   const {availableClips}=await import('/src/library/catalogue.ts')
   const opts=window.game.options
   const clips=availableClips(opts)
   return ['moat','chain','mail','ye','drawbridge','royal','village','peasants','tavern','tournament','joust','castle','siege','sword','crown','abbey','ale','squire','dragon','wax','lance','banquet','plague','herald','pottage','vassal','trencher'].find(word=>findClips(clips,word,{...opts,style:'medieval'}).length>1&&findClips(clips,word,{...opts,style:'modern'}).length===0)
 })
 if(word) {
   console.log('word to try:',word)
   await q.fill(word)
   await loc('#play-rate').selectOption('1.5')
   await tap('[data-film=queue]')
   await info('queue')
   await loc('#try-style').selectOption('modern')
   await info('modern')
   await page.waitForTimeout(3700)
   await info('modern with delay')
   await snap('listZero')
   await tap('[data-reel=moves]')
   await info('moved to moves')
   await page.waitForTimeout(3000)
   await info('moved to moves with delay')
 }
 await click('.modal-head .close')
 await click('[data-do=settings]')
 await click('[data-tab=comedy]')
 await loc('[name=cheeky]').setChecked(true)
 await click('[data-do=apply]')
 await press('l')
 await loc('#preview').waitFor()
 await press('/')
 await info('extras')
 for(const id of ['rude','nxq-flirt','qxn-flirt']){
   await tap('[data-clip="'+id+'"]')
   console.log(id,await loc('#clip-id').isDisabled())
 }
 await click('.modal-head .close')
 await click('[data-do=settings]')
 await click('[data-tab=comedy]')
 await click('[data-value=off]')
 await loc('[name=antics]').setChecked(false)
 await click('[data-do=apply]')
 await press('l')
 await loc('#preview').waitFor()
 await press('/')
 await info('no antics')
 await snap('minimal')
}finally{await b.close();await server.close()}
