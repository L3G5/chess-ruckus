import {browser} from '../qa/browser.mjs'
import {assert,set,choose,shot,film} from './base.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const b=await browser()
mkdirSync(new URL('./screens/',import.meta.url),{recursive:true})
const file=new URL('../../offline/Chess-Ruckus.html',import.meta.url)
const engine=process.env.RUCKUS_BROWSER||'chromium'
const p=await b.newPage({viewport:{width:568,height:320},reducedMotion:'reduce',hasTouch:true,offline:engine!=='webkit'})
const out={faults:[],requests:[]}
if(engine==='webkit')await p.route(/^https?:/,r=>r.abort())
p.on('request',r=>{if(!/^file:|^data:|^blob:/.test(r.url()))out.requests.push(r.url().slice(0,125))})
p.on('pageerror',e=>out.faults.push(e.message))
p.setDefaultTimeout(15000)
const key=k=>p.keyboard.press(k)
const stream=async text=>{for(const k of text)await key(({u:'ArrowUp',d:'ArrowDown',r:'ArrowRight',l:'ArrowLeft','!':'Enter'})[k])}
const visible=()=>p.evaluate(()=>{
  const where={}
  const modal=document.querySelector('#modal')
  const contents=modal.querySelector('.contents')
  const {top,bottom}=contents.getBoundingClientRect()
  for(const id of ['.finale','[data-do=again]','[data-film=last-move]','[data-film=curtain]','[data-do=result]','.viewfinder','#exchange']){
    const e=modal.querySelector(id);if(!e)continue
    const r=e.getBoundingClientRect()
    where[id]={y:Math.round(r.y),h:Math.round(r.height),visible:e.closest("footer")?r.bottom<=innerHeight:r.y>=top&&r.bottom<=bottom}
  }
  return {visible:where,scroll:[contents.scrollTop,contents.clientHeight,contents.scrollHeight],active:document.activeElement?.outerHTML.slice(0,95)}
})
try{
  await p.goto(file.href+'?lang=ru')
  await p.locator('#board').waitFor()
  await key('n')
  await set(p,'players','local')
  await choose(p,'apply')
  await p.locator('#board').focus()
  for(const [move,next] of [['r!u!','e7'],['!dd!','e2'],['rr!uu!','e7'],['lu!rrrrdddd!','']]){
    await stream(move)
    if(next)await p.waitForFunction(next=>document.querySelector('#board').ariaLabel.includes(next),next)
  }
  await p.locator('#modal.result[open]').waitFor()
  await shot(p,'file-result')
  out.result=await visible()
  await key('Tab')
  await key('Enter')
  if(!await p.locator('#preview').isVisible())await choose(p,'finale')
  await shot(p,'file-finale')
  out.finale=await visible()
  assert.equal(await p.locator('#watch:focus').count(),1,out.finale.active)
  assert.ok(out.finale.visible['[data-do=result]'].visible,JSON.stringify(out.finale))
  await p.locator('#watch').tap()
  await key('.')
  await film(p,'last-move')
  await shot(p,'file-last')
  out.last=await visible()
  assert.equal(await p.locator('#watch:focus,[data-film=play]:focus').count(),1,out.last.active)
  await film(p,'curtain')
  await film(p,'locale')
  await key('f')
  await film(p,'script')
  await key('Escape')
  await key('Escape')
  await key('Escape')
  await p.locator('#modal.result[open]').waitFor()
  out.returned=await visible()
  await choose(p,'again')
  await p.locator('#board').focus()
  await stream('!uu!')
  await p.waitForFunction(()=>document.querySelector('#last').innerText.includes('e4'))
  out.rematch=await p.locator('#last').innerText()
  assert.deepEqual(out.faults,[])
  assert.deepEqual(out.requests,[])
}catch(e){
  await shot(p,'file-fail')
  out.faults.push(String(e))
  throw e
}finally{
  writeFileSync(new URL('./'+engine+'-file.json',import.meta.url),JSON.stringify(out,null,2)+'\n')
  await b.close()
}
