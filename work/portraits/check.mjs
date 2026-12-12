import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdir } from 'node:fs/promises'

const dir='work/portraits/screens'
await mkdir(dir,{recursive:true})
const vite=await createServer({server:{host:'127.0.0.1',port:5177},logLevel:'error'})
await vite.listen()
let instance
try {
  instance=await browser()
  const page=await instance.newPage({viewport:{width:1620,height:1080}})
  page.on('console',msg=>console.log(msg.text()))
  page.on('pageerror',error=>console.log(error.message))
  const args=process.argv.slice(2)
  for(const arg of args.length?args:['portrait']) {
    const [name,q='']=arg.split('?')
    await page.goto(vite.resolvedUrls.local[0]+'work/portraits/studio.html?'+q)
    await page.waitForSelector('body[data-done]',{timeout:12000})
    await page.locator('canvas').screenshot({path:dir+'/'+name+'.png'})
  }
} finally {
  await instance?.close()
  await vite.close()
}
