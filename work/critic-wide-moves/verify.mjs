import {browser} from '../qa/browser.mjs'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const dir='work/critic-wide-moves'
const b=await browser()
try{
  const page=await b.newPage({viewport:{width:900,height:870}})
  const errors=[]
  page.on('pageerror',err=>errors.push(String(err)))
  page.on('requestfailed',req=>errors.push(req.url()))
  await page.goto(pathToFileURL(resolve(dir+'/compare.html')).href)
  await page.locator('.row').first().waitFor()
  for(const text of await page.locator('option').allTextContents()){
    await page.selectOption('select',{label:text})
    const entries=await page.locator('main a').evaluateAll(a=>a.map(e=>e.getAttribute('href')))
    assert.equal(entries.length,5)
    for(const entry of entries){
      const png=readFileSync(dir+'/'+entry)
      const data=JSON.parse(readFileSync(dir+'/'+entry.replace('screens/','.cache/').replace('.png','.json')))
      assert.equal(data.length,12)
      const n=entry.includes('live')?6:8
      const size=entry.includes('phone')?92:entry.includes('wide')?144:194
      assert.equal(png.readUInt32BE(16),55+size*n)
      assert.equal(png.readUInt32BE(20),20+size*12)
      if(!entry.includes('theatre'))for(const row of data)assert.equal(row.frames.length,n,entry+' '+row.name)
    }
    assert.equal(await page.locator('.row').count(),30)
    if(text.startsWith('Phone · Court · White'))await page.screenshot({path:dir+'/screens/selection.png'})
    console.log(text,'ok')
  }
  assert.deepEqual(errors,[])
}finally{await b.close()}
