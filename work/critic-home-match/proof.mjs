// Taken directly from a legal 1.Na3 Nc6 in shortcut.mjs.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1218,height:876}})
  const columns=['link','heard','retort'].map(id=>'<img src="data:image/png;base64,'+
    readFileSync(new URL('screens/chromium-390-'+id+'.png',import.meta.url)).toString('base64')+'">')
  await p.setContent('<style>body{display:flex;gap:8px;margin:16px;background:#1d1713}img{width:390px;height:844px;border-radius:10px}</style>'+columns.join(''))
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await p.screenshot({type:'jpeg',path:'docs/just-heard.jpg',quality:95})
}finally{await b.close()}
