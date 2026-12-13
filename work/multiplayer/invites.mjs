// The fallback transport keeps these lobby and navigation tests self-contained.
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='work/multiplayer/screens/'
mkdirSync(dir,{recursive:true})
const engine=process.env.RUCKUS_BROWSER||'chromium'
const vite=await createServer({server:{host:'127.0.0.1',port:5397,hmr:false},logLevel:'error'})
await vite.listen()
const base=vite.resolvedUrls.local[0]
const b=await browser()
const errors=[]
const press=(page,id)=>page.locator('dialog [data-do='+id+']').click()
const choose=(p,field,value)=>p.locator('[data-field='+field+'][data-value='+value+']').click()
try{
  const c=await b.newContext({viewport:{width:320,height:568}})
  await c.addInitScript(()=>{window.RTCPeerConnection=undefined})
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort())
  const open=async (address=base+'?lang=ru')=>{
    const p=await c.newPage()
    p.setDefaultTimeout(18000)
    p.on('pageerror',e=>errors.push(e))
    await p.goto(address)
    await p.waitForFunction(()=>window.game!==undefined)
    return p
  }
  const host=await open()
  const first='ABCDE-FGHJK-LMNPQ',second='QPNML-KJHGF-EDCBA'
  const follow=(page,code=first)=>page.evaluate(code=>{location.hash='room='+code},code)
  const join=async (page,code=first)=>{
    const field=page.locator('#join-code')
    await field.waitFor()
    assert.equal(await field.inputValue(),code)
  }
  const dismiss=async(page)=>{
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>!location.hash&&!game.menu.open)
  }
  await follow(host)
  await join(host)
  await dismiss(host)
  await host.goto(base+'?lang=ru#room='+first)
  await join(host)
  await dismiss(host)
  await host.keyboard.press('c')
  await host.locator('[data-do=cast-show]').waitFor()
  await follow(host,second)
  await host.waitForTimeout(180)
  assert.equal(await host.locator('#join-code').count(),0)
  assert(await host.locator('[data-do=cast-show]').isVisible())
  await host.keyboard.press('Escape')
  await join(host,second)
  await dismiss(host)
  console.log(engine,'same URL twice, cancel, deferred invite when cast is still open')
  const verify=async(page,seat,locale)=>{
    await page.waitForFunction(s=>game.room?.frame?.you===s,seat)
    const team=page.locator('.room-pair')
    await team.waitFor()
    const label=s=>(locale==='ru'?'Доска ':'Board ')+s[0]+' · '+(locale==='ru'?(s[1]==='w'?'Белые':'Чёрные'):(s[1]==='w'?'White':'Black'))
    const teammate=({Aw:'Bb',Ab:'Bw',Bw:'Ab',Bb:'Aw'})[seat]
    assert.deepEqual(await team.locator('> span > span').allTextContents(),[label(seat),label(teammate)])
    assert.equal(await team.getAttribute('aria-label'),locale==='ru'?'Ваша команда':'Your team')
    assert.equal(await page.locator('.room-seat.self').getAttribute('data-chair'),seat)
    const clipped=await page.locator('.room-pair,.room-pair span,.room-seat,.room-seat div').evaluateAll(els=>els.filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.innerText,el.scrollWidth,el.clientWidth]))
    assert.deepEqual(clipped,[])
    await team.scrollIntoViewIfNeeded()
    await page.screenshot({path:dir+engine+'-'+locale+'-'+seat+'.png'})
  }
  for(const lineup of ['team','four']){
    const captain=lineup==='team'?host:await open()
    await captain.locator('nav [data-do=new]').click()
    await choose(captain,'players','online')
    await choose(captain,'variant','bughouse')
    await choose(captain,'lineup',lineup)
    await choose(captain,'side','b')
    await press(captain,'apply')
    await verify(captain,'Ab','ru')
    const address=await captain.locator('#manual-link').inputValue()
    const hash=new URL(address).hash
    await follow(captain,second)
    await captain.waitForFunction(h=>location.hash===h,hash)
    assert.equal(await captain.locator('#join-code').count(),0)
    const guests=[]
    for(let i=0;i<(lineup==='team'?1:3);i++){
      const guest=await open(address)
      guests.push(guest)
      await join(guest,hash.slice(6))
      await press(guest,'apply')
      await guest.waitForFunction(()=>game.room?.frame?.you)
      const seat=await guest.evaluate(()=>game.room.frame.you)
      await verify(guest,seat,'ru')
      await press(guest,'locale')
      await verify(guest,seat,'en')
      if(lineup==='team')assert.equal(seat,'Bw')
    }
    if(lineup==='four'){
      const seats=await Promise.all([captain,...guests].map(p=>p.evaluate(()=>game.room.frame.you)))
      assert.deepEqual(seats.sort(),['Ab','Aw','Bb','Bw'])
    }
    await press(captain,'launch')
    await captain.waitForFunction(()=>game.match.online&&!game.menu.open)
    await follow(captain,first)
    await captain.waitForFunction(h=>location.hash===h,hash)
    assert.equal(await captain.evaluate(()=>game.room.frame.you),'Ab')
    assert.equal(await captain.locator('#join-code').count(),0)
    console.log(engine,lineup,'both languages, host on A Black, all guests, teammates and active-room guard')
    for(const p of [...guests,captain])await p.close()
  }
  assert.deepEqual(errors,[])
}finally{
  await b.close()
  await vite.close()
}
