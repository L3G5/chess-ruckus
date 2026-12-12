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
import { writeFile } from 'node:fs/promises'
const sheet=async (tag,ids)=>{
 const data=await page.evaluate(async ids=>{
 const sheet=document.createElement('canvas')
 sheet.width=1200;sheet.height=ids.length*163
 const ctx=sheet.getContext('2d')
 ctx.fillStyle='#201913'
 ctx.fillRect(0,0,sheet.width,sheet.height)
 ctx.fillStyle='white'
 ctx.font='14px sans-serif'
 const canvas=document.querySelector('#preview')
 const dial=document.querySelector('#playhead')
 for(let i=0;i<ids.length;i++){
  document.querySelector('[data-clip="'+ids[i]+'"]').click()
  const h=i*163
  ctx.fillText(document.getElementById('clip-name').innerText+' — '+document.getElementById('exchange').textContent,7,h+15)
  const moments=ids[i].startsWith('rival')?[220,380,600,850]:[0,350,530,1000]
  for(const [j,t] of moments.entries()){
   dial.value=t
   dial.dispatchEvent(new Event('input'))
   ctx.drawImage(canvas,300*j,h+20,299,142)
  }
 }
 return sheet.toDataURL('image/jpeg',.9)
 },ids)
 await writeFile(resolve(process.env.TMPDIR,tag+'.jpg'), Buffer.from(data.split(',')[1],'base64'))
}
try {
 await go('?clip=castle960-cross&set=medieval&take=43')
 await press('/')
 await info('fresh')
 const query=loc('#query')
 for(const word of ['castle','castling','chess960','O-O','O-O-O','promotion','en passant','rivals']){
   await query.fill(word)
   const ids=await loc('[data-clip]').evaluateAll(list=>list.map(v=>v.dataset.clip))
   console.log(word,ids.length,ids.slice(0,8))
 }
 await query.fill('')
 await sheet('castle',['castle','castle-queen','castle960','castle960-king','castle960-rook','castle960-cross','pass','promote-q','promote-r','promote-n'])
 await query.fill('moat')
 await tap('[data-film=queue]')
 await info('before set change')
 await loc('#try-style').selectOption('modern')
 await info('after set change')
 await snap('change')
}finally{await b.close();await server.close()}
