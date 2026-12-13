import {openBrowser,server,phone,prepared,paths,save,snapshot} from './local.mjs'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const b=await openBrowser()
const srv=await server({intercept:async({file,res,doc})=>{
  if(!file.endsWith('.webp'))return false
  res.writeHead(200,doc.headers)
  res.write(doc.data.subarray(0,Math.floor(doc.data.length/2)))
  await wait(80)
  res.destroy()
  return true
}})
try{
  const {p,unwanted,errors}=await phone(b,srv,'slowCPU',{reducedMotion:'reduce'})
  const log=[]
  await p.goto(srv.url+paths.game,{waitUntil:'commit'})
  await prepared(p,'game')
  await p.touchscreen.tap(215,455)
  await p.locator('#player.picked').waitFor()
  await p.touchscreen.tap(215,390)
  await p.waitForFunction(()=>document.querySelector('#last').textContent.startsWith('1…')&&document.querySelector('#turn').textContent.includes('Ваш ход'))
  const before=await p.locator('#last').innerText()
  const tap=s=>p.locator(s).first().tap()
  for(const style of ['modern','festival','medieval','court']){
    await tap('[data-do=cast]')
    await tap('[data-tab=sets]')
    await tap('[data-value='+style+']')
    await tap('[data-tab=cast]')
    await p.locator('.seat-grid').waitFor()
    assert.equal(await p.locator('.seat .figure').evaluateAll(els=>els.filter(e=>getComputedStyle(e).backgroundImage.includes('data:image/webp')).length),16)
    await tap('[data-do=apply]')
    await p.waitForFunction(key=>{
      const t=probe.taps.findLast(t=>t[2]==='apply')
      return t&&document.body.dataset.style===key&&probe.draws.some(d=>d[0]>=t[0]&&d[1]==='board')
    },style)
    const dt=await p.evaluate(()=>{
      const t=probe.taps.findLast(t=>t[2]==='apply')[0]
      return probe.draws.find(d=>d[0]>=t&&d[1]==='board')[0]-t
    })
    assert.equal(await p.locator('#last').innerText(),before)
    if(style==='festival')assert.equal(await p.locator('#lettering').isVisible(),true)
    console.log(style,dt,'ms, retained last move, 16 fallback tiles')
    log.push({style,dt})
  }
  save('sets',{log,unwanted,errors,detail:await snapshot(p)})
  assert.deepEqual(unwanted,[])
  assert.deepEqual(errors,[])
}finally{await b.close();srv.close()}
