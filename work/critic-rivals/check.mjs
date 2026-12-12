import {browser} from '../qa/browser.mjs'
import {resolve} from 'node:path'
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
 await page.setViewportSize({width:320,height:568})
 await page.waitForTimeout(300)
 await es('rook')
 await tap('[data-film=search]')
 for(const [width,height] of [[320,568],[360,670],[380,780],[390,844],[430,920],[480,852],[568,320],[690,385],[740,420],[810,420]]) {
   await page.setViewportSize({width,height})
   await page.waitForTimeout(200)
   await es('size'+width)
   await snap('fixedSearch'+width)
 }
 await page.setViewportSize({width:320,height:568})
 await loc('#query').fill('RxQ')
 await tap('[data-clip=rxq-encore]')
 await page.waitForTimeout(1000)
 await snap('retake')
 await loc('#playhead').press('End')
 await tap('[data-film=clear]')
 await snap('fixedRook')
}finally { await b.close() }
