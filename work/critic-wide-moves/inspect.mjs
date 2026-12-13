import {browser} from '../qa/browser.mjs'
import {readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const dir='work/critic-wide-moves/screens'
const b=await browser()
try{
  const page=await b.newPage({viewport:{width:1280,height:1800}})
  for(const name of readdirSync(dir).filter(s=>/^(theatre|wide)-court-.-w-43.png$/.test(s))){
    await page.goto(pathToFileURL(resolve(dir+'/'+name)).href)
    const img=page.locator('img')
    await img.evaluate(e=>{e.style.width='930px';e.style.height='auto'})
    await img.screenshot({path:dir+'/proof-'+name.replace('.png','.jpg'),quality:88,type:'jpeg'})
  }
}finally{await b.close()}
