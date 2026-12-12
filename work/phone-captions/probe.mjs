// Real game and renderer. Deterministic legal positions and a held line keep
// the speaker visible while Playwright resizes or screenshots a slow GPU.
import assert from 'node:assert/strict'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {fileURLToPath} from 'node:url'
import {mkdir} from 'node:fs/promises'
const output=fileURLToPath(new URL('screens/',import.meta.url))
await mkdir(output,{recursive:true})
const serve=await createServer({cacheDir:output+'cache',server:{host:'127.0.0.1',port:5344,strictPort:true,hmr:false,watch:null}})
const chrome=await browser(['--enable-unsafe-swiftshader'])
try{
  await serve.listen()
  const page=await chrome.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto('http://127.0.0.1:5344/')
  await page.waitForFunction(()=>window.game?.main)
  await page.evaluate(async()=>{
    const {parseSquare,legalMoves}=await import('/work/chess/index.ts')
    window.setup=({style='festival',variant='standard',side='b',plies=1,speed='reduced',frequency='normal'})=>{
      game.begin({...game.options,side,style,variant,index:518,sound:false,speed,frequency})
      game.jobs=[]
      game.openingAt=0
      game.bots.forEach(bot=>bot.cancel())
      const push=(board,moves)=>{
        for (const [a,b] of moves){
          const move=legalMoves(game.match.positions[board]).find(m=>m.from===parseSquare(a)&&m.to===parseSquare(b))
          game.match.push(board,move)
        }
      }
      if(variant==='bughouse'){
        const capture=side==='w'?[['g1','f3'],['d5','e4']]:[['e4','d5']]
        push(1,[['e2','e4'],['d7','d5'],...capture])
        game.partner.clear(game.match.positions[1],game.options,game.photos)
      }
      push(0,[['e2','e4'],['d7','d5'],['e4','d5'],['d8','d5']].slice(0,plies))
      game.main.clear(game.match.home,game.options,game.photos)
      game.repaint()
    }
    window.speak=(name='e4',text='Can the back row see? Good. Clock me in.')=>{
      const result=game.match.last(0)?.result
      const square=name==='captured'?result.move.capture:parseSquare(name)
      const speaker=name==='captured'?result.captured:game.match.home.board[square]
      game.voice.say({lines:[{speaker,square,text}]},game.time+90000,1,true,result?.move)
    }
    window.inspect=()=>{
      const get=s=>document.querySelector(s)
      const box=s=>get(s).getBoundingClientRect()
      const bubble=box('#bubble'),board=box('#board')
      const overlap=(a,b)=>a.width&&b.width&&Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)
      const hits=[]
      const controls=['#opponent','#opponent .takes','.hint','.view-tools','#player','#news','#my-pocket','#them-pocket','#partner','.actions']
      for (const item of controls){
        if(overlap(bubble,box(item)))hits.push('bubble vs '+item)
        if(innerWidth<=345&&game.match.bughouse){
          for(const button of ['.hint','.view-tools']){
            if(item!==button&&overlap(box(button),box(item)))hits.push(button+' vs '+item)
          }
        }
      }
      if(bubble.top<0||bubble.bottom>innerHeight||bubble.left<0||bubble.right>innerWidth)hits.push('off screen')
      if(get('#bubble').scrollWidth>get('#bubble').clientWidth+1)hits.push('text overflow')
      if(getComputedStyle(get('#bubble')).pointerEvents!=='none')hits.push('intercepts input')
      const upper=bubble.width>0&&bubble.top<board.top
      const attached=!get('#bubble').classList.contains('detached')
      if(upper&&attached)hits.push('orphan pointer')
      if(upper&&game.match.bughouse)hits.push('partner obstruction')
      return {hits,upper,attached,label:get('#bubble strong')?.innerText,avatar:!!get('#bubble .sample'),
        pos:[bubble.left,bubble.top,bubble.width,bubble.height].map(Math.round)}
    }
  })
  const size=(width,height)=>page.setViewportSize({width,height})
  const shot=async name=>{
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))})
    const data=await page.evaluate(()=>inspect())
    console.log(name,data.pos,data.upper?'above':data.attached?'attached':'detached')
    await page.screenshot({path:output+name+'.png'})
    assert.deepEqual(data.hits,[],name)
    return data
  }
  const show=(options={},speaker,text)=>page.evaluate(args=>{setup(args.options);speak(args.speaker,args.text)},{options,speaker,text})
  await show()
  assert((await shot('e4-black')).upper)
  await page.locator('[data-do=flip]').tap()
  await shot('e4-flip')
  await size(390,705)
  await shot('e4-shorter')
  await size(844,390)
  await shot('e4-landscape')
  await size(390,844)
  await shot('e4-portrait')
  await page.locator('#board').tap({position:await page.evaluate(()=>stage.where(52))})
  assert(await page.locator('#bubble').isHidden())
  assert.match(await page.locator('#player p').innerText(),/e7/)
  await show({side:'w',plies:3,speed:'normal'},'d5')
  assert(await page.evaluate(()=>{
    game.play(0,game.match.legal.find(m=>m.from===59&&m.to===35))
    return game.main.tracking&&document.querySelector('#bubble').hidden
  }))
  await page.waitForFunction(()=>!game.main.busy&&!document.querySelector('#bubble').hidden)
  const captured=await shot('resumed-after-capture')
  assert(captured.upper&&captured.avatar&&!captured.attached)
  assert.match(captured.label,/WHITE PAWN/i)
  await show({side:'b',plies:3,style:'modern'},'captured')
  assert.match((await shot('captured-black')).label,/BLACK PAWN/i)
  await size(360,780)
  await show({variant:'chess960',side:'w',style:'medieval',plies:1})
  await shot('chess960-white')
  await size(375,667)
  await show({side:'w',style:'court',plies:0},'d2','Room for one more?')
  assert((await shot('attached')).attached)
  await show({variant:'bughouse'})
  for(const [w,h] of [[390,844],[320,568],[280,653]]){
    await size(w,h)
    await shot('bughouse-black-'+w)
  }
  await size(320,568)
  await show({variant:'bughouse',side:'w',plies:4},'captured')
  await shot('bughouse-white')
  await page.locator('.pocket-token').first().tap()
  assert(await page.locator('#bubble').isHidden())
  assert.equal(await page.locator('.pocket-token').first().getAttribute('aria-pressed'),'true')
  await shot('reserve-selected')
  await size(1280,800)
  await show({style:'court',side:'w',plies:0},'d2','Room for one more?')
  assert((await shot('desktop')).attached)
  await show({frequency:'off'})
  assert(await page.locator('#bubble').isHidden())
  await page.locator('[data-do=library]').tap()
  await page.locator('#cinema').waitFor()
  assert(!await page.locator('#cinema #bubble').count())
  assert.deepEqual(errors,[])
  console.log('Phone captions passed in Chromium',chrome.version())
}finally{
  await chrome.close()
  await serve.close()
}
