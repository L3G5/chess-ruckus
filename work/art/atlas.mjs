import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

const out=process.argv[2]??'public/art'
await mkdir(out,{recursive:true})
const v=await createServer({server:{host:'127.0.0.1',port:5185},logLevel:'warn'})
await v.listen()
const b=await browser()
try {
  const p=await b.newPage()
  p.on('pageerror',error=>console.error(error))
  await p.goto(v.resolvedUrls.local[0]+'work/art/atlas.html')
  await p.waitForFunction(()=>window.makeAtlas!==undefined)
  for(const style of ['court','festival','medieval','modern']) {
    for(const board of style==='medieval'||style==='modern'?['A','B']:['A']) {
      const data=await p.evaluate(([style,board])=>window.makeAtlas(style,board),[style,board])
      const file=join(out,style+(board==='B'?'-b':'')+'.webp')
      await writeFile(file,Buffer.from(data.split(',')[1],'base64'))
      console.log(file)
    }
  }
} finally {await b.close();await v.close()}
