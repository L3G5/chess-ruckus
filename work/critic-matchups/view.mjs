import {browser} from '../qa/browser.mjs'
import {writeFile} from 'node:fs/promises'
const br = await browser(['--enable-unsafe-swiftshader','--disable-background-networking'])
const phone = process.env.PHONE
const page = await br.newPage(phone ? {viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1} : {viewport:{width:1280,height:840},deviceScaleFactor:1})
await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:5637/') ? r.continue() : r.abort())
page.on('pageerror',error=>console.error(error.message))
await page.goto('http://127.0.0.1:5637/')
await page.waitForTimeout(400)
const js = s=>page.evaluate(s)
const save = async file=>page.screenshot({path:'screens/'+file+'.png'})
const act = async s=>page.locator(s).first().click()
const actText = async s=>page.getByText(s,{exact:true}).first().click()
const wait = ms=>page.waitForTimeout(ms)
const html = () => js("Array.from(document.querySelectorAll('button, select, input')).filter(el=>el.checkVisibility()).map(el=>el.outerHTML.split('>')[0] + '>' + (el.innerText||'').slice(0,35))")
try {
for await(const line of (await import('node:readline')).createInterface({input:process.stdin,terminal:false})){
  if(line==='quit') break
  try {console.log(await eval('(async()=>{'+line+'})()'))}catch(e){console.error(e.message)}
}
} finally {process.stdin.pause();await br.close()}
