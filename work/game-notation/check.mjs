import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {promotions} from '../promotion-touch/fixture.mjs'
import {silentRecord,findMove} from './fixture.mjs'

const home='work/game-notation',engine=process.env.RUCKUS_BROWSER||'chromium'
const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},cacheDir:home+'/.cache',logLevel:'error'})
await server.listen()
const b=await browser()
mkdirSync(home+'/screens',{recursive:true})
try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(24000)
  await p.goto(server.resolvedUrls.local[0]+'?lang=ru')
  await p.waitForFunction(()=>!!window.game)
  const query=p.locator('#query')
  const hits=p.locator('#reel-list [data-quote]')
  const film=name=>p.locator('[data-film='+name+']')
  const open=async text=>{await findMove(p,text)}
  const screenshot=async name=>{
    await p.waitForTimeout(190)
    await p.screenshot({path:home+'/screens/'+engine+'-'+name+'.png'})
  }
  const check=async (index,count=1,row=0,press=false)=>{
    assert.equal(await hits.count(),count,await query.inputValue())
    if(press)await query.press('Enter')
    else await hits.nth(row).tap()
    const [where,words]=await p.evaluate(()=>{
      const g=window.game
      return [g.match.turns.indexOf(g.menu.library.turn),document.querySelectorAll('#exchange p').length]
    })
    assert.equal(where,index)
    assert.equal(words,0)
    assert.equal(await hits.nth(row).getAttribute('aria-pressed'),'true')
    assert.equal(await p.locator('#try-style').inputValue(),'medieval')
  }
  const close=async()=>{
    await film('play').focus()
    await p.keyboard.press('Escape')
    await p.locator('#cinema').waitFor({state:'detached'})
  }
  await silentRecord(p)
  await open('e4')
  await check(0,2,1)
  await screenshot('first')
  await check(1,2,0,true)
  await query.fill('B · 1… П@e5')
  await check(4)
  await screenshot('drop')
  await film('locale').tap()
  assert.equal(await query.inputValue(),'B · 1… П@e5')
  await check(4)
  await query.fill('1a. P@e5')
  assert.equal(await hits.count(),0)
  await query.fill('1b. P@e5')
  await check(4)
  await close()
  await p.evaluate(()=>game.takeBack())
  await open('P@')
  assert.equal(await hits.count(),0)
  await close()
  await p.evaluate(()=>game.takeBack(true))
  await open('P@')
  await check(4)
  await close()
  console.log(engine,'e4 on both boards and B · 1… P@e5 in both languages, before and after undo and redo')

  for (const {moves,from,to,role,notation} of promotions){
    const played=await silentRecord(p,moves+' '+from+to+role,'often')
    assert.equal(played.at(-1),notation)
    await open(notation)
    await check(played.length-1,1,0,true)
    assert.equal(await p.locator('#cinema').getAttribute('data-clip-id'),'promote-'+role)
    await screenshot('promote-'+role)
    await query.fill(role==='n'?'=К':'=С')
    await check(played.length-1)
    await query.fill(role==='n'?'=B':'=N')
    assert.equal(await hits.count(),0)
    await close()
    console.log(engine,notation,'silent promotion with talk enabled')
  }
  await p.setViewportSize({width:320,height:568})
  await silentRecord(p,'g1f3 g8f6 f3g1 f6g8 g1f3')
  await open('Кf3')
  await check(4,2)
  await film('next').tap()
  assert.equal(await p.evaluate(()=>game.match.turns.indexOf(game.menu.library.turn)),0)
  await query.fill('1. Nf3')
  await check(0)
  await screenshot('first-knight')
  await close()
  await silentRecord(p,'e2e4 a7a6 e4e5 d7d5 e5d6')
  await open('exd6 e.p.')
  await check(4)
  assert.equal(await p.locator('#cinema').getAttribute('data-clip-id'),'pass')
  await close()
  console.log(engine,'repeat moves in score order and an en passant capture on a small screen')
  assert.deepEqual(errors,[])
}finally{
  await b.close()
  await server.close()
}
