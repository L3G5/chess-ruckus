import { mkdir, writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'

const output='work/wardrobe/proofs'
await mkdir(output,{ recursive:true })
const server=await createServer({ server:{ host:'127.0.0.1',port:5179,hmr:false },logLevel:'error' })
await server.listen()
let session
try {
  session=await browser()
  const page=await session.newPage({viewport:{width:1800,height:1280}})
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(!['debug','warning'].includes(m.type())) console.log(m.text())})
  const requests=process.argv.slice(2)
  for(const arg of requests.length?requests:['medieval','modern?era=modern']) {
    const [name,query='']=arg.split('?')
    await page.goto(server.resolvedUrls.local[0]+'work/wardrobe/studio.html?'+query)
    await page.waitForSelector('body[data-ready]',{timeout:12000})
    if(!/^[a-z0-9_-]+$/i.test(name)) throw new Error('Invalid preview name')
    const png=await page.locator('canvas').evaluate(c=>c.toDataURL().split(',')[1])
    await writeFile(output+'/'+name+'.png',Buffer.from(png,'base64'))
  }
} finally {
  await session?.close()
  await server.close()
}
