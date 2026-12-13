// Play both openings by tapping the visible 390 × 844 board. The first run
// measures the square centres. Release runs need no access to game internals.
import {createServer,preview} from 'vite'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'
import {promotions,locationOnBoard} from './fixture.mjs'

const home='work/promotion-touch'
mkdirSync(home+'/screens',{recursive:true})
const mode=process.argv[2]
const server=mode==='pages'||mode==='file'?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
  preview:{host:'127.0.0.1',port:0},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:0,hmr:false,watch:null},logLevel:'error'})
if(!mode)await server.listen()
const url=mode==='pages'?'https://l3g5.github.io/chess-ruckus/':
  mode==='file'?'file://'+resolve('offline/Chess-Ruckus.html'):server.resolvedUrls.local[0]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const b=await browser(mode==='pages'?['--disable-http2','--disable-quic']:[])
const data=home+'/squares.json'
const positions=mode?JSON.parse(readFileSync(data,'utf8')):{}
try{
  const errors=[]
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(mode==='pages'?300000:40000)
  if(mode==='file')await p.route(/^https?:/,r=>r.abort())
  await p.goto(url+'?lang=en')
  const board=p.locator('#board'),modal=p.locator('#modal')
  const tap=async(square,h=0)=>{
    const key=square+(h?'-face':'')
    if(!mode&&!positions[key]){
      const {x,y}=await locationOnBoard(p,square,h)
      positions[key]={x:Math.round(x),y:Math.round(y)}
    }
    await board.tap({position:positions[key]})
  }
  const ready=side=>p.waitForFunction(s=>document.querySelector('#turn').textContent===s+' to move',side)
  const shot=async title=>p.screenshot({path:home+'/screens/'+engine+'-'+(mode||'dev')+'-'+title+'.png'})
  for(const {moves,from,to,height,role,notation} of promotions){
    await p.locator('nav [data-do=new]').tap()
    await modal.getByRole('button',{name:'Same device',exact:true}).tap()
    await modal.getByRole('button',{name:'Start game',exact:true}).tap()
    await ready('White')
    for(const [i,m] of moves.split(' ').entries()){
      await tap(m.slice(0,2))
      await tap(m.slice(2))
      await ready(i%2?'White':'Black')
    }
    const before=await p.locator('#last').innerText()
    await tap(from)
    await tap(to,height)
    await p.locator('.promotions').waitFor()
    await shot(to+'-choice')
    assert.equal(await p.locator('#last').innerText(),before)
    await modal.locator('[data-do=promote-'+role+']').tap()
    await p.waitForFunction(t=>document.querySelector('#last').textContent.includes(t),notation)
    await p.locator('#last').tap()
    await p.locator('#billing').waitFor()
    const cast=await p.locator('#cinema').getAttribute('data-clip-id')
    assert.equal(cast,'promote-'+role)
    await shot(to+'-replay')
    // Look up the played move using Russian piece initials on an English board.
    const query=p.locator('#query')
    await p.locator('[data-film=search]').tap()
    await query.fill(role==='n'?'=К':'=С')
    const hit=p.locator('[data-quote]')
    await hit.waitFor()
    assert.ok((await hit.innerText()).includes(notation))
    await hit.tap()
    assert.ok((await p.locator('#billing').innerText()).includes(notation))
    await query.fill(notation)
    await p.locator('[data-clip=promote-'+role+']').tap()
    assert.equal((await p.locator('#billing').innerText()).includes(notation),false)
    await hit.tap()
    assert.equal(await hit.getAttribute('aria-pressed'),'true')
    assert.ok((await p.locator('#billing').innerText()).includes(notation))
    await shot(to+'-result')
    // A promotion with a recorded dialogue opens on that performance.
    // Return to its actual board before comparing promotion choices.
    const original=p.locator('[data-film=original]')
    if(await original.count())await original.tap()
    assert.equal(await p.locator('#cinema').getAttribute('data-clip-id'),cast)
    const head=p.locator('#playhead')
    await head.evaluate(e=>{e.value='924';e.dispatchEvent(new Event('input',{bubbles:true}))})
    await p.locator('[data-film=compare]').tap()
    assert.equal(await head.inputValue(),'924')
    const alt=role==='n'?'bxa8=Q':'bxc1=N'
    assert.ok((await p.locator('#billing').innerText()).includes(alt))
    await shot(to+'-alternate')
    await p.locator('[data-film=recorded]').tap()
    assert.ok((await p.locator('#billing').innerText()).includes(notation))
    assert.equal(await hit.getAttribute('aria-pressed'),'true')
    await p.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    console.log(engine,mode||'dev','promoted, found and replayed',notation)
  }
  assert.deepEqual(errors,[])
  if(!mode)writeFileSync(data,JSON.stringify(positions,null,2)+'\n')
}finally{await b.close();await server?.close()}
