// Record the projected tap locations once. Only use the visible UI when
// verifying a packaged build, an offline copy or the public site.
import {createServer,preview} from 'vite'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {browser} from '../qa/browser.mjs'
import {locationOnBoard} from '../promotion-touch/fixture.mjs'

const home='work/bughouse-trail'
const mode=process.argv[2]
const remote=mode==='pages'
const file=mode==='file'
const server=remote||file?null:mode?await preview({base:'/chess-ruckus/',build:{outDir:resolve(mode)},
  preview:{host:'127.0.0.1',port:0},logLevel:'error'}):
  await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false},logLevel:'error'})
if(!mode)await server.listen()
const url=remote?'https://l3g5.github.io/chess-ruckus/':
  file?'file://'+resolve('offline/Chess-Ruckus.html'):server.resolvedUrls.local[0]
const engine=process.env.RUCKUS_BROWSER||'chromium'
const b=await browser(remote?['--disable-http2','--disable-quic']:[])
const data=home+'/squares.json'
const taps=mode?JSON.parse(readFileSync(data,'utf8')):{}
const route=['A · 2. exd5','B · 1… P@d5','B · 2. exd5','A · 2… P@e6','A · 3. dxe6','B · 2… P@c6']
const errors=[]
mkdirSync(home+'/screens',{recursive:true})
try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const shot=name=>p.screenshot({path:home+'/screens/'+engine+'-'+(mode||'dev')+'-'+name+'.png'})
  p.on('pageerror',e=>errors.push(e.message))
  if(file)await p.route(/^https?:/,r=>r.abort())
  await p.goto(url+'?lang=en',{timeout:remote?400000:30000})
  p.setDefaultTimeout(12000)
  const turn=p.locator('#turn')
  const last=p.locator('#last')
  const modal=p.locator('#modal')
  const ready=(board,white)=>p.waitForFunction(s=>document.querySelector('#turn').textContent===s,
    board+' · '+(white?'White':'Black')+' to move')
  const tap=async square=>{
    const key=here+square
    if(!mode&&!taps[key]){
      const {x,y}=await locationOnBoard(p,square)
      taps[key]={x:Math.round(x),y:Math.round(y)}
    }
    await p.locator('#board').tap({position:taps[key]})
  }
  const scene=k=>p.locator('[data-film='+k+']')
  let here='A'
  const count={A:0,B:0}
  try{
    await p.locator('nav [data-do=new]').tap()
    for(const name of ['Same device','Bughouse','4 players','Start game'])
      await modal.getByRole('button',{name,exact:true}).tap()
    for(const pair of 'A:e2e4 A:d7d5 A:e4d5 B:e2e4 B:P@d5 B:e4d5 A:P@e6 A:d5e6 B:P@c6'.split(' ')){
      const [board,m]=pair.split(':')
      if(board!==here){
        await p.locator('#switch-board').tap()
        here=board
      }
      await ready(here,count[here]%2===0)
      if(m.includes('@'))await p.locator('.playable [data-drop="0"]').tap()
      else await tap(m.slice(0,2))
      await tap(m.slice(2))
      await ready(here,++count[here]%2===0)
      console.log(engine,mode||'dev',here,await last.innerText())
    }
    const final=await last.innerText()
    await last.tap()
    const billing=p.locator('#billing')
    await billing.waitFor()
    const visit=async i=>{
      assert.ok((await billing.innerText()).includes(route[i]),await billing.innerText())
      assert.equal(await scene('journey-prev').count(),Number(i>0))
      assert.equal(await scene('journey-next').count(),Number(i<5))
      assert.ok((await p.locator('.traveller b').innerText()).trim())
    }
    await visit(5)
    for(let i=4;i>=0;i--){
      await scene('journey-prev').tap()
      await visit(i)
      if(i===4)await scene('locale').tap()
      if(i===3)await shot('forward')
    }
    for(let i=1;i<6;i++){
      await scene('journey-next').tap()
      await visit(i)
      if(i===1)await scene('locale').tap()
      if(i===2)await shot('back')
    }
    await p.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    await ready('B',true)
    assert.equal(await last.innerText(),final)
    assert.deepEqual(errors,[])
    if(!mode)writeFileSync(data,JSON.stringify(taps,null,2)+'\n')
    console.log('Returned to B with the original last move after following six appearances both ways.')
  }catch(e){
    console.log('Last state',await turn.textContent(),await last.textContent(),errors)
    await shot('interrupted')
    throw e
  }
}finally{await b.close();await server?.close()}
