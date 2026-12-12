import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {writeFile} from 'node:fs/promises'

const v=await createServer({server:{host:'127.0.0.1',port:5185},logLevel:'warn'})
await v.listen()
const b=await browser()
try {
  const p=await b.newPage()
  p.on('pageerror',error=>console.error(error))
  await p.goto(v.resolvedUrls.local[0]+'work/art/atlas.html')
  await p.waitForFunction(()=>window.makeAtlas!==undefined)
  for(const style of ['court','festival','medieval','modern']) {
    const data=await p.evaluate(style=>window.makeAtlas(style),style)
    const file='public/art/'+style+'.webp'
    await writeFile(file,Buffer.from(data.split(',')[1],'base64'))
    console.log(file)
  }
} finally {await b.close();await v.close()}
