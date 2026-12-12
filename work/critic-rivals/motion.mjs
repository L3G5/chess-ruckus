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
  const moments=ids[i].startsWith('rival')?[220,380,600,850]:[220,440,560,750]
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
 await go('?clip=rival-len-oswald&set=modern&take=9')
 await press('/')
 await sheet('rivals',['rival-len-oswald','rival-kit-oswald','rival-len-jem','rival-dot-jem','rival-pip-art','rival-hush-inky','rival-brio-oswald','rival-velvet-sopra'])
 await loc('#try-style').selectOption('medieval')
 await sheet('moves',['rxq','rxq-encore','nxn','nxn-encore','qxn','qxn-encore','p0','p2','p5','p9'])
 await press('Escape')
 const square=name=>page.evaluate(([file,rank])=>window.stage.where('abcdefgh'.indexOf(file) + 8 * (Number(rank) - 1)),name)
 await page.setViewportSize({width:800,height:620})
 for(const [i,slow,zoom] of [[0,true,true],[1,true,false],[2,false,true],[3,false,false]]){
   await page.evaluate(async()=>{
      const {fromFen}=await import('/work/chess/index.ts')
      window.game.begin(window.game.options,new Map(),[fromFen('rnb1kbnr/pppppppp/8/q7/8/8/1PPP1PPP/RNBQKBNR w KQkq - 0 1')])
   })
   await click('[data-do=settings]')
   await loc('[name=slowCaptures]').setChecked(slow)
   await loc('[name=autoZoom]').setChecked(zoom)
   await click('[data-do=apply]')
   await press('+')
   await page.waitForTimeout(150)
   const before=await page.evaluate(()=>window.stage.view)
   for(const name of ['a1','a5']) await loc('#board').click({position:await square(name)})
   console.log('test',i,await page.evaluate(()=>window.game.main.motion?.spec))
   await page.waitForTimeout(350)
   await snap('trial'+i); console.log(await page.evaluate(()=>[window.game.main.motion?.duration,window.game.main.tracking])); await page.waitForFunction(()=>!window.game.main.busy); console.log(before,await page.evaluate(()=>window.stage.view))
 }
} finally {await b.close()}
