import {preview} from 'vite'
import {browser} from '../qa/browser.mjs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const here=resolve('work/critic-entry')
const b=await browser()
const variants=process.argv.slice(2)
if(!variants.length)variants.push('baseline','gallery')
const styleKeys={modern:'skyline',festival:'kingdom',medieval:'gallery',court:'gallery'}
const hashes=new Map()
let changed=0
try{
  for(const build of variants){
    const server=await preview({configFile:false,base:'/chess-ruckus/',cacheDir:here+'/vite',build:{outDir:here+'/.cache/'+build},
      preview:{host:'127.0.0.1',port:0,headers:{'Cache-Control':'max-age=600'}},logLevel:'error'})
    try{
      const url=server.resolvedUrls.local[0]
      for(const [lang,style,width,height] of [['ru','modern',390,844],['en','festival',1216,798]]){
        const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
        const faults=[]
        p.on('pageerror',e=>faults.push(e.message))
        p.on('requestfailed',r=>faults.push(r.failure()?.errorText))
        p.on('response',r=>{if(r.status()>=400)faults.push(r.status())})
        await p.goto(url+'?clip=draw-stalemate&take=42&line=0&set='+style+'&lang='+lang)
        await p.locator('#watch').waitFor()
        await p.waitForLoadState('networkidle')
        const media=await p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.webp')).map(r=>r.name.split('/').pop()))
        console.log(build,style,lang,'on entry',media)
        assert.ok(media.includes(styleKeys[style]+'.webp'))
        if(build!=='baseline')assert.ok(!media.includes('gallery.webp'))
        for(const key of [style,'medieval',style==='modern'?'festival':'modern','court']){
          if(key!==style)await p.locator('#try-style').selectOption(key)
          const window=p.locator('.viewfinder')
          const bg=await window.evaluate(el=>getComputedStyle(el,'::before').backgroundImage)
          assert.ok(bg.includes('/art/'+styleKeys[key]+'.webp'))
          await p.waitForFunction(file=>performance.getEntriesByType('resource').some(row=>row.name.endsWith(file)),styleKeys[key]+'.webp')
          await p.waitForTimeout(450)
          const label=lang+'-'+key
          const pixels=await window.screenshot({path:here+'/screens/preview-'+build+'-'+label+'.png',animations:'disabled'})
          const hash=createHash('sha256').update(pixels).digest('hex')
          if(!hashes.has(label))hashes.set(label,hash)
          if(hash!==hashes.get(label))changed++
          console.log(label,hash)
        }
        assert.deepEqual(faults,[])
        await p.close()
      }
    }finally{await server.close()}
  }
}finally{await b.close()}
assert.equal(changed,0,'Preview screenshot differences')
