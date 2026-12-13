// Run scripts with Node from project root. All captures and cache stay here.
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { fileURLToPath } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'

const here = fileURLToPath(new URL('.',import.meta.url))
const captures = here + 'screens/'
mkdirSync(captures,{recursive:true})
export const phone={width:360,height:740},desktop={width:1280,height:800}
export const snap=async (page,name)=>{
  await page.waitForTimeout(100)
  const root=page.locator('dialog[open]').or(page.locator('body:not(:has(dialog[open]))'))
  const structure=await root.ariaSnapshot()
  const defects=await root.evaluate(root=>[...root.querySelectorAll('*')]
    .filter(el=>el instanceof HTMLElement && el.clientWidth>1 && el.scrollWidth>el.clientWidth+1 && ['hidden','clip'].includes(getComputedStyle(el).overflowX))
    .map(el=>[el.tagName,el.id,el.className,el.clientWidth,el.scrollWidth,el.innerText.slice(0,55)]))
  writeFileSync(captures+name+'.txt',structure+'\n'+JSON.stringify(defects,null,2))
  await page.screenshot({path:captures+name+'.png'})
  console.log(name,defects.length?'overflow '+JSON.stringify(defects).slice(0,450):'')
}
export const click=(p,id)=>{
  const button=p.locator('[data-do="'+id+'"]:visible').first()
  return p.viewportSize().width<=phone.width?button.tap():button.click()
}
export const esc=p=>p.keyboard.press('Escape')
export const key=(p,code,key,shiftKey=false)=>p.evaluate(({code,key,shiftKey})=>{
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,code,bubbles:true,shiftKey,cancelable:true}))
},{code,key,shiftKey})
export async function lab(run){
  const v=await createServer({configFile:false,root:here+'../..',cacheDir:here+'vite',logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false,watch:null}})
  await v.listen()
  const url=v.resolvedUrls.local[0]
  const b=await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
  try{
    const c=await b.newContext({locale:'ru-RU',viewport:desktop,hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'})
    await c.route('**/*',r=>r.request().url().startsWith(url)||/^(blob:|data:)/.test(r.request().url())?r.continue():r.abort())
    await c.addInitScript(()=>{Object.defineProperty(window,'RTCPeerConnection',{value:undefined})})
    const page=async(viewport=desktop,path='?lang=ru')=>{
      const p=await c.newPage()
      await p.setViewportSize(viewport)
      p.setDefaultTimeout(14000)
      p.on('pageerror',e=>console.error('page error', e.message))
      await p.goto(url+path,{waitUntil:'domcontentloaded',timeout:60000})
      await p.locator('#turn').waitFor({timeout:45000})
      return p
    }
    await run(page)
  }finally{await b.close();await v.close()}
}
