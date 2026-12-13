// Render from the live pieces. The big sheet and its small sibling each get
// a single WebP encoding, both from the renderer's uncompressed canvas.
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const out='work/ru-identity/'
await mkdir(out+'mini',{recursive:true})
const v=await createServer({cacheDir:out+'vite-mini',server:{host:'127.0.0.1',port:5264,hmr:false},logLevel:'warn'})
await v.listen()
const b=await browser()
try{
  const page=await b.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e))
  await page.goto(v.resolvedUrls.local[0]+'work/art/atlas.html')
  await page.waitForFunction(()=>typeof window.makeAtlas==='function')
  let bytes=0
  const size=Number(process.argv[2]||40),quality=Number(process.argv[3]||.78)
  for(const key of ['court','festival','medieval','modern','medieval-b','modern-b']){
    const {data,counts}=await page.evaluate(async({key,size,quality})=>{
      const [style,b]=key.split('-')
      await window.makeAtlas(style,b?'B':'A')
      const raw=document.querySelector('canvas')
      if(raw.width!==8*192||raw.height!==4*192)throw Error('Unexpected atlas dimensions')
      const c=document.createElement('canvas')
      c.width=8*size
      c.height=4*size
      const ctx=c.getContext('2d',{willReadFrequently:true})
      ctx.imageSmoothingQuality='high'
      ctx.drawImage(raw,0,0,c.width,c.height)
      const counts=Array.from({length:32},(_,i)=>{
        const data=ctx.getImageData((i%8)*size,Math.floor(i/8)*size,size,size).data
        let n=0
        for(let j=3;j<data.length;j+=4)n+=Number(data[j]>127)
        return n
      })
      return {data:c.toDataURL('image/webp',quality),counts}
    },{key,size,quality})
    assert.match(data,/^data:image\/webp;base64,/)
    assert.ok(counts.every(n=>n>size*size*.05&&n<size*size*.9))
    const buf=Buffer.from(data.split(',')[1],'base64')
    await writeFile(out+'mini/'+key+'.webp',buf)
    bytes+=buf.length
    console.log(key,buf.length,Math.min(...counts),Math.max(...counts))
  }
  if(errors.length)throw new AggregateError(errors)
  console.log('All 192 tiles rendered',size,quality,bytes)
  assert.ok(bytes<130000)
}finally{await b.close();await v.close()}
