import {preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const outDir=resolve(process.argv[2]??'dist')
const server=await preview({base:'/chess-ruckus/',build:{outDir},preview:{host:'127.0.0.1',port:5375},logLevel:'warn'})
const b=await browser(),errors=[]
try{
  const [host,guest]=await Promise.all([b.newPage(),b.newPage({viewport:{width:393,height:852}})])
  for(const page of [host,guest]){
    page.on('pageerror',e=>errors.push(e.message))
    page.setDefaultTimeout(40000)
  }
  const base=server.resolvedUrls.local[0]
  const click=(p,act)=>p.locator('dialog [data-do="'+act+'"]').click()
  const status=(p,text)=>p.waitForFunction(text=>document.querySelector('#turn')?.textContent===text,text)
  const step=async p=>{
    await status(p,'Your move')
    await p.locator('#board').focus()
    for(const key of ['Enter','ArrowUp','ArrowUp','Enter'])await p.keyboard.press(key)
    await status(p,'Their move')
  }
  await host.goto(base)
  await host.locator('nav [data-do=new]').click()
  await host.locator('[data-field=players][data-value=online]').click()
  await click(host,'apply')
  await host.getByText('Waiting for players…',{exact:true}).waitFor()
  const url=await host.locator('#manual-link').inputValue()
  assert.ok(url.startsWith(base+'#room='))
  await guest.goto(url)
  await click(guest,'apply')
  await click(host,'launch')
  await host.locator('dialog').waitFor({state:'hidden'})
  await guest.locator('dialog').waitFor({state:'hidden'})
  await step(host)
  await step(guest)
  await status(host,'Your move')
  for(const p of [host,guest])assert.equal(await p.locator('#last span').textContent(),'1… e5')
  console.log('Online e4 e5 succeeded on two independent production pages at',base)
  await host.locator('[data-do=resign]').click()
  await click(host,'giveup')
  for(const p of [host,guest])await p.locator('dialog.result').waitFor()
  assert.equal(await host.locator('#modal-title').textContent(),'Opponent wins')
  assert.equal(await guest.locator('#modal-title').textContent(),'You win!')
  assert.deepEqual(errors,[])
  console.log('Host resignation delivered and both results correct')
}finally{
  await b.close()
  await server.close()
}
