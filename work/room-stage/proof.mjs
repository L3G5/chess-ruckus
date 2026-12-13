// Two players in duel.mjs, the same moment in the performance.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
const mode=process.argv[2]||'dev'
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:820,height:876}})
  const images=['ru','en'].map(lang=>'<img src="data:image/png;base64,'+
    readFileSync(new URL('screens/'+mode+'-scene-'+lang+'.png',import.meta.url)).toString('base64')+'">')
  await p.setContent('<style>body{display:flex;gap:8px;margin:16px;background:#1d1713}img{width:390px;height:844px;border-radius:10px}</style>'+images.join(''))
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await p.screenshot({type:'jpeg',path:'docs/together.jpg',quality:95})
}finally{await b.close()}
