// Reuse the exact cross-profile play scripts for each transport.
// Keep clipboard contents in memory. Never include them in output, screens or errors.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {createServer,preview} from 'vite'
import {log,dlg,nav,val,wait,all} from '../critic-publicroom/players.mjs'

const dir=fileURLToPath(new URL('.',import.meta.url))
mkdirSync(dir+'.cache',{recursive:true})
mkdirSync(dir+'screens',{recursive:true})
process.env.TMPDIR=dir+'.cache'
const mode=process.env.DIRECT_PAGE||'dev'
const outage=process.env.BLOCK_ROOM==='1'
const detailed=process.env.DIRECT_CASES==='1'
const prevent=process.env.DIRECT_CLIPBOARD==='0'
const desktop={width:1170,height:790}
const phone={width:320,height:568}
const wide={width:568,height:320}
const deskPhone=[desktop,phone,wide,{width:390,height:844}]
const home=async()=>{
  if(mode==='file')return {base:pathToFileURL(resolve('offline/Chess-Ruckus.html')).href}
  if(mode==='pages')return {base:'https://l3g5.github.io/chess-ruckus/'}
  const config={configFile:false,cacheDir:dir+'.cache/vite-'+process.pid,logLevel:'error'}
  const server={host:'127.0.0.1',port:0,hmr:false,watch:null}
  const dist=mode==='dist'
  const site=await (dist?preview({...config,preview:server}):createServer({...config,server}))
  if(!dist)await site.listen()
  return {base:site.resolvedUrls.local[0],stop:()=>site.close()}
}
const action=(p,key)=>p.locator('dialog [data-do="'+key+'"]')
const step=async(p,expected)=>{
  const s=p.locator('.pairing[data-step="'+expected+'"]')
  await s.or(p.locator('.pairing[data-step="failed"]')).first().waitFor()
  if(!await s.count())throw Error('Failed during '+expected)
}
async function shot(p,file){
  await p.evaluate(()=>document.fonts.ready)
  const overflow=await p.locator('dialog,dialog .shell,.contents,.network-note,.join-box,.room-status,.invite,.pairing,.tip,.pairing h3,dialog footer,dialog button,.segmented').evaluateAll(nodes=>
    nodes.filter(el=>el.offsetWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.dataset.do||el.className||el.id||el.tagName))
  await p.screenshot({path:dir+'screens/'+mode+'-'+file+'.png',
    style:'.invite strong, #manual-link, #join-code, #pair-input, #pair-output{color:transparent!important;caret-color:transparent!important;text-shadow:none!important;visibility:hidden!important}'})
  if(overflow.length)throw Error('Layout '+file+' '+overflow)
}
const copied=async p=>{
  await dlg(p,'pair-copy')
  if(prevent){
    const input=p.locator('#pair-output')
    await input.waitFor()
    assert.ok(await input.evaluate(el=>el.selectionStart===0&&el.selectionEnd===el.value.length&&el.value.length>50))
    return input.inputValue()
  }
  return p.evaluate(()=>window.lastCopy)
}
const clean=async p=>{
  assert.ok(await p.evaluate(()=>{
    const privateText=/cr1\.(offer|answer)\.|#direct=/
    const stored=(store)=>Object.keys(store).some(key=>privateText.test(key+store.getItem(key)))
    return !privateText.test(location.href)&&!stored(localStorage)&&!stored(sessionStorage)
  }))
}
export async function direct({variant,lineup,side,lang,test,engines,sizes,trade},run,config){
  const {players,launch,field,active,swap,allSeats,end}=config
  const {base,stop}=await home()
  const n=variant==='bughouse'&&lineup==='four'?4:2
  const browsers=new Map(),ps=[],errors=[]
  const open=async(i)=>{
    const engine=engines[i]||'chromium'
    if(!browsers.has(engine))browsers.set(engine,await launch(engine))
    const context=await browsers.get(engine).newContext({serviceWorkers:'block',reducedMotion:process.env.DIRECT_ANIMATE?'no-preference':'reduce',viewport:sizes[i]||deskPhone[i]})
    await context.addInitScript(blocked=>{
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
        if(blocked)throw Error('Clipboard disabled')
        window.lastCopy=text
      }},configurable:true})
    },prevent)
    if(mode!=='file'){
      await context.route(/^https?:/,r=>{
        const url=r.request().url()
        if(url.startsWith(base)){
          const networkModule=/peerjs|\/(?:isolated|bundler)-[^/]+\.js/i.test(url)
          if(!networkModule)return r.continue()
          if(outage)return r.abort()
        }
        errors.push('unexpected resource')
        return r.abort()
      })
    }
    await context.routeWebSocket(/^wss?:/,ws=>{
      const conn=new URL(ws.url())
      const dev=mode==='dev'&&conn.hostname==='127.0.0.1'
      if(!dev)errors.push('socket')
      ws.close()
    })
    const p=ps[i]=await context.newPage()
    const locale=(i%2?lang==='en':lang==='ru')?'ru':'en'
    p.setDefaultTimeout(mode==='pages'?600000:35000)
    p.on('pageerror',e=>errors.push(e.name))
    p.on('request',r=>{
      if(mode==='file'&&/^https?:/.test(r.url()))errors.push('network requested')
    })
    players.set(p,{test:'wifi-'+test,name:'P'+(i+1),lang:locale})
    await p.goto(base+'?lang='+locale,{waitUntil:'commit'})
    await p.locator('nav [data-do=new]').waitFor()
    log('Ready',i+1,engine,locale)
    return p
  }
  let phase='launching',previous=''
  const connect=async(h,p,i,again='')=>{
    phase='request on host'
    await dlg(h,'pair')
    await step(h,'offer')
    if(detailed)await shot(h,'offer-'+i)
    const offer=await copied(h)
    assert.ok(offer.includes('cr1.offer.'))
    const raw=offer.slice(offer.indexOf('cr1.offer.'))
    phase='private link'
    if(outage&&!again){
      await nav(p,'new')
      await field(p,'players','online')
      await field(p,'access','join')
      await p.locator('#join-code').fill(h.url())
      await dlg(p,'apply')
      await action(p,'retry').waitFor()
      await dlg(p,'pair')
      await step(p,'paste')
      await p.keyboard.press('Escape')
      await action(p,'retry').waitFor()
      await dlg(p,'pair')
      await p.locator('#pair-input').fill(offer)
      await dlg(p,'pair-submit')
    }else if(again){
      if(again==='reload'){
        await dlg(p,'apply')
      }else{
        if(!await p.locator('dialog[open].room').count())await nav(p,'room')
        await dlg(p,'pair')
      }
      await step(p,'paste')
      await p.locator('#pair-input').fill(offer)
      await dlg(p,'pair-submit')
    }else{
      if(mode!=='file'&&i===1){
        // A same-document link and a cold load use separate entry points.
        if(process.env.COLD_LINK)await p.goto('about:blank')
        await p.goto(offer,{waitUntil:'commit'})
      }else{
        await nav(p,'new')
        await field(p,'players','online')
        await field(p,'access','join')
        await p.locator('#join-code').fill(i===2?raw:offer)
      }
      await wait(p,'dialog [data-do=apply]',/Reply to host|Ответить ведущему/)
      const locale=players.get(p).lang
      if(await p.locator('html').getAttribute('lang')!==locale)await dlg(p,'locale')
      if(detailed){
        assert.ok(await p.locator('#replace-code .icon').isVisible())
        await shot(p,'reply-'+i)
        await dlg(p,'replace-code')
        assert.ok(!await p.locator('#join-code').inputValue())
        await p.locator('#join-code').fill(offer)
        await wait(p,'dialog [data-do=apply]',/Reply to host|Ответить ведущему/)
      }
      await clean(p)
      if(i===2)await p.locator('#join-code').press('Enter')
      else await dlg(p,'apply')
    }
    phase='guest response'
    await step(p,'answer')
    const reply=await copied(p)
    assert.ok(reply.startsWith('cr1.answer.'))
    if(detailed)await shot(p,'response-'+i)
    phase='paste response'
    const fieldReply=h.locator('#pair-input')
    if(detailed&&!again){
      for(const invalid of [raw,reply.slice(0,-10),previous].filter(Boolean)){
        await fieldReply.fill(invalid)
        await dlg(h,'pair-submit')
        await h.locator('.pair-error').waitFor()
        assert.ok(!await fieldReply.inputValue())
        assert.ok(offer===await copied(h))
      }
      await shot(h,'problem-'+i)
    }
    previous=reply
    await fieldReply.fill(reply)
    if(detailed&&!again){
      await dlg(h,'locale')
      assert.ok(reply===await fieldReply.inputValue())
      await dlg(h,'locale')
    }
    if(i===1)await fieldReply.press('Enter')
    else await dlg(h,'pair-submit')
    phase='confirm seat'
    await all([h,p],clean)
    await wait(h,'.room-title span',i+1+' / '+n)
    if(!again)await wait(p,'.room-title span',i+1+' / '+n)
    log('Paired',i+1,again||'',prevent?'manual':'clipboard')
  }
  try{
    const h=await open(0)
    for(let i=1;i<n;i++)await open(i)
    phase='setup'
    await nav(h,'new')
    await field(h,'players','online')
    if(!outage)await field(h,'access','wifi')
    await field(h,'variant',variant)
    if(variant==='bughouse'){
      await field(h,'lineup',lineup)
      if(lineup==='team')await field(h,'level','casual')
    }
    if(variant==='chess960')await h.locator('#scharnagl').fill('3')
    await field(h,'side',side)
    if(detailed)await shot(h,'setup-'+test)
    await dlg(h,'apply')
    if(outage)await action(h,'retry').waitFor()
    else await wait(h,'.room-status',/Waiting for players|Ждём игроков/)
    if(detailed){
      await shot(h,'waiting-'+test)
      await dlg(h,'pair')
      await step(h,'offer')
      await h.keyboard.press('Escape')
      await action(h,'pair').waitFor()
    }
    for(let i=1;i<n;i++)await connect(h,ps[i],i)
    await all(ps,p=>wait(p,'.room-title span',n+' / '+n))
    assert.ok(!await action(h,'pair').count())
    phase='seats'
    if(trade)await swap(ps)
    const seats=await allSeats(ps)
    const bySeat=Object.fromEntries(seats.map((s,i)=>[s,ps[i]]))
    assert.equal(seats[0],'A'+side)
    assert.equal(new Set(seats).size,n)
    await dlg(h,'launch')
    await all(ps,async(p,i)=>{
      await active(p)
      await p.locator('nav [data-do=room]').waitFor()
      assert.equal(await p.locator('#player').getAttribute('data-color'),seats[i][1])
    })
    log('Seats',seats)
    phase='gameplay'
    await run({ps,h,...bySeat,seats,connect})
    await all(ps,clean)
    assert.deepEqual(errors,[])
    log('Passed direct mode',mode,variant,lineup)
  }catch(e){
    const details=await Promise.all(ps.map(async p=>p.evaluate(()=>[
      document.querySelector('dialog[open]')?.className,
      document.querySelector('.pairing')?.dataset.step,
      document.querySelector('.pair-error,.room-status,#join-error')?.textContent?.slice(0,115),
      document.querySelector('#turn')?.textContent?.slice(0,50),
    ]).catch(()=>[])))
    // Neither traces nor raw automation exceptions are safe for private text.
    const info=/^Layout /.test(e.message)?e.message.slice(0,140):e.name
    log('Failed during',phase,info,details,errors)
    log((e.stack||'').split('\n').filter(line=>/at .*room-direct|at .*critic-publicroom/.test(line)).map(line=>line.split('/work/').at(-1)).slice(-4))
    process.exitCode=1
  }finally{
    try{if(ps[0]){ps[0].setDefaultTimeout(2300);await end(ps[0])}}catch{}
    await Promise.allSettled([...browsers.values()].map(b=>b.close()))
    await stop?.()
  }
}
