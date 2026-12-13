import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'

const root='work/ru-replay/'
await mkdir(root+'screens',{recursive:true})
const server=await createServer({cacheDir:root+'vite',server:{host:'127.0.0.1',port:5621,hmr:false,watch:null},logLevel:'error'})
await server.listen()
const b=await browser()
const engine=process.env.RUCKUS_BROWSER||'chromium'
try{
  const page=await b.newPage({viewport:{width:360,height:800}})
  const faults=[]
  page.on('pageerror',err=>faults.push(err.message))
  const el=q=>page.locator(q)
  const snapshot=async name=>{
    if(!process.env.FAST)await page.screenshot({animations:'disabled',path:root+'screens/'+engine+'-'+name+'.png'})
  }
  await page.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await page.waitForFunction(()=>!!window.game)
  const checks=[
    ['pancake','court','ru',360,800,4],
    ['filter','court','en',360,800,2],
    ['both','modern','ru',320,568,5],
    ['pancake','festival','en',568,320,4],
    ['both','medieval','en',1366,768,6],
    ['filter','modern','ru',760,680,2],
  ]
  for(const [key,style,lang,width,height,index] of checks){
    await page.setViewportSize({width,height})
    const sample=await page.evaluate(async({key,style,lang,index})=>{
      const {review}=await import('/work/ru-replay/fixtures.ts')
      const {t}=await import('/src/i18n/index.ts')
      if(game.menu.open)game.menu.close()
      if(document.documentElement.lang!==lang)game.language()
      const {options,match,remarks}=review(key,style)
      const turn=match.turns[index]
      game.begin(options)
      game.openingAt=0
      game.match=match
      game.apply(options,new Map(),true)
      game.voice.spoken.length=0
      game.voice.spoken.push(...remarks)
      game.command('moves')
      return {san:turn.result.san,lines:turn.remarks.map(x=>t(x.text)),seed:turn.seed,ids:turn.remarks.map(x=>x.piece.id)}
    },{key,style,lang,index})
    const name=[lang,key,style].join('-')
    if(key==='pancake'){
      const mute=el('.history-list [data-replay="1"][data-part=reaction]')
      assert.equal((await mute.innerText()).trim(),lang==='ru'?'Ладушки':'Pat-a-Cake')
      await snapshot(name+'-reaction')
      await mute.click()
      await el('#cinema[data-clip-id=slap-ladushki]').waitFor()
      assert.equal(await el('#exchange p').count(),0)
      assert.deepEqual(await page.evaluate(()=>{
        const {lead,partner}=game.menu.library.theatre.cast
        return [lead.id,partner.id]
      }),['A:e7','A:e2'])
      await el('dialog [data-do=moves]').click()
      assert.equal(await mute.evaluate(n=>document.activeElement===n),true)
    }
    await el('button[data-tab=banter]').click()
    const tickets=el('.voices button[data-replay]')
    const watch=el('.voices [data-replay="'+index+'"]')
    assert.equal(await tickets.count(),key==='both'?3:1)
    assert.equal(await el('.opening-line button').count(),0)
    assert.equal(await watch.locator('.quote').count(),sample.lines.length)
    assert.equal(await watch.locator('.icon').isVisible(),true)
    assert.ok((await watch.innerText()).includes(sample.san))
    for(const text of sample.lines)assert.ok((await watch.innerText()).includes(text),text)
    if(key==='both')assert.ok((await watch.innerText()).includes('B · 3'))
    const overflow=await el('.voices, .voices *, dialog .contents').evaluateAll(nodes=>nodes
      .filter(n=>n.clientWidth>0&&n.scrollWidth>n.clientWidth+2)
      .map(n=>n.className+': '+n.scrollWidth+' > '+n.clientWidth).slice(0,6))
    assert.deepEqual(overflow,[])
    await snapshot(name)
    await watch.locator('.quote').last().click()
    await el('#cinema').waitFor()
    const original=await page.evaluate(()=>{
      const lib=game.menu.library
      return {san:lib.turn.result.san,lines:lib.turn.remarks.map(r=>r.piece.id),seed:lib.turn.seed}
    })
    assert.deepEqual(original,{san:sample.san,lines:sample.ids,seed:sample.seed})
    const words=await el('#exchange').textContent()
    for(const text of sample.lines)assert.ok(words.includes(text),words)
    if(key==='pancake')assert.equal(await el('#cinema').getAttribute('data-clip-id'),'nxp-story')
    await snapshot(name+'-watch')
    await el('dialog [data-do=moves]').click()
    assert.equal(await watch.evaluate(n=>document.activeElement===n),true)
    assert.equal(await el('button[data-tab=banter]').getAttribute('aria-pressed'),'true')
    assert.equal(await page.evaluate(()=>game.match.turns.length),key==='pancake'?6:key==='both'?7:4)
    console.log(engine,width+'x'+height,name,sample.san,'and focus restored')
  }
  assert.deepEqual(faults,[])
}finally{
  await b.close()
  await server.close()
}
