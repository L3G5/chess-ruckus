import {browser} from '../qa/browser.mjs'
import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
const folder=resolve('work/ru-queen-theatre/screens')
process.env.TMPDIR=resolve('work/ru-queen-theatre/.cache')
const app=await browser()
try{
  for(const list of process.argv.slice(2)){
    const [prefix,...files]=list.split(',')
    const page=await app.newPage({viewport:{width:1000,height:650}})
    await page.setContent('<style>body{display:flex;align-items:flex-start;margin:0;background:#352124}img{display:block;width:'+(100/files.length)+'%}</style>'+
       files.map(name=>'<img src="data:image/png;base64,'+readFileSync(folder+'/'+name+'.png').toString('base64')+'">').join(''))
    await page.waitForFunction(()=>Array.from(document.images).every(m=>m.complete&&m.naturalWidth))
    await page.screenshot({path:folder+'/'+prefix+'.jpg',quality:93,fullPage:true})
    await page.close()
  }
}finally{await app.close()}
