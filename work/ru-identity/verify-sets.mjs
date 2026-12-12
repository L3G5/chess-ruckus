import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'

const out='work/ru-identity/'
await mkdir(out+'screens',{recursive:true})
const file=await readFile(out+'sets.webp')
const uri='data:image/webp;base64,'+file.toString('base64')
console.log('Inline URI',uri.length,'bytes,',gzipSync(uri).length,'bytes after gzip')
const v=await createServer({cacheDir:out+'vite',server:{host:'127.0.0.1',port:5264,hmr:false},logLevel:'warn'})
await v.listen()
const b=await browser()
try{
  for(const [width,height,dpr] of [[390,844,3],[1280,840,2]]){
    const p=await b.newPage({viewport:{width,height},deviceScaleFactor:dpr})
    await p.goto(v.resolvedUrls.local[0]+'?lang=ru')
    await p.locator('[data-do=new]').first().click()
    const menu=p.locator('.sets')
    await menu.waitFor()
    await p.evaluate(()=>Promise.all(document.getAnimations()
      .filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))))
    assert.deepEqual(await menu.locator('.set').evaluateAll(els=>els.map(e=>e.dataset.value)),['court','medieval','modern','festival'])
    const figures=menu.locator('.figure')
    assert.equal(await figures.count(),8)
    let initial
    for(const mode of ['original','inline']){
      const sizes=await figures.evaluateAll(async(els,uri)=>{
        const {imageOf}=await import('/src/ui/portraits.ts')
        const {createPosition}=await import('/work/chess/index.ts')
        const pieces=createPosition().board
        return Promise.all(els.map(async(el,i)=>{
          const style=el.closest('.set').dataset.value
          const template=document.createElement('div')
          template.innerHTML=imageOf(pieces[i%2?4:59],style)
          const original=template.firstElementChild.style
          const url=uri?'url("'+uri+'")':original.backgroundImage
          const img=new Image()
          img.src=url.slice(5,-2)
          await img.decode()
          el.style.backgroundImage=url
          el.style.backgroundSize=uri?'800% 100%':'800% 400%'
          el.style.backgroundPosition=uri?(i*100/7)+'% 0%':original.getPropertyValue('--x')+' '+original.getPropertyValue('--y')
          const box=el.getBoundingClientRect()
          return [box.width,box.height]
        }))
      },mode==='inline'?uri:'')
      assert.ok(sizes.every(([w,h])=>w>20&&h>20))
      if(initial)assert.deepEqual(sizes,initial)
      else initial=sizes
      console.log(width,'DPR',dpr,mode,'cell',sizes[0])
      await menu.screenshot({path:out+'screens/sets-'+width+'-'+mode+'.png'})
    }
    await p.close()
  }
}finally{await b.close();await v.close()}
