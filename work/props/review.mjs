import { mkdir,writeFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
const output='work/props/proofs'
await mkdir(output,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5183,hmr:false},logLevel:'error'})
await server.listen()
let session
try{
  session=await browser()
  const page=await session.newPage()
  page.on('pageerror',e=>console.error(e))
  for(const request of process.argv.slice(2)){
    const [name,q]=request.split('?')
    if(!/^[a-z0-9_-]+$/i.test(name)) throw Error('Invalid preview name')
    await page.goto(server.resolvedUrls.local[0]+'work/props/review.html?'+q)
    await page.waitForSelector('[data-ready]',{timeout:18000})
    const data=await page.locator('canvas').evaluate(c=>c.toDataURL().split(',')[1])
    await writeFile(output+'/'+name+'.png',Buffer.from(data,'base64'))
  }
}finally{
  await session?.close()
  await server.close()
}
