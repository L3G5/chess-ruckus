import {vite,url} from './vite.mjs'
import {browser} from '../qa/browser.mjs'
import {mkdirSync} from 'node:fs'
export const root='work/critic-cast-lobby/'
mkdirSync(root+'screens',{recursive:true})
export const base=url
export const b=await browser()
b.on("disconnected",()=>vite.close())
export const c=await b.newContext({viewport:{width:1366,height:768},hasTouch:true,permissions:['clipboard-read','clipboard-write']})
await c.addInitScript(()=>{window.RTCPeerConnection=undefined})
await c.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort())
export async function p(width,height,path){
  const page=await c.newPage()
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>console.log('ERR',e))
  page.on('console',e=>{if(e.type()==='error')console.log(e.text())})
  await page.setViewportSize({width,height})
  await page.goto(path.startsWith('http')?path:base+path)
  await page.waitForFunction(()=>window.game!==undefined)
  return page
}
export const click=async (pg,sel)=>pg.locator(sel).first().click()
export const choose=(pg,f,v)=>click(pg,'[data-field='+f+'][data-value='+v+']')
export const act=(pg,id)=>click(pg,'[data-do='+id+']')
export const body=(pg)=>pg.locator('body').innerText()
export async function shot(pg,name,verbose=false){
  await pg.waitForTimeout(180)
  await pg.screenshot({path:root+'screens/'+name+'.png'})
  console.log(name,await pg.evaluate(()=>Array.from(document.querySelectorAll('dialog[open] *')).filter(t=>t.offsetWidth&&t.scrollWidth>t.clientWidth+2&&!['svg','path'].includes(t.tagName)&&getComputedStyle(t).display!=='inline').map(t=>[t.nodeName,t.className,t.id,t.clientWidth,t.scrollWidth]).slice(0,15)))
  if(verbose)console.log(await body(pg))
}
