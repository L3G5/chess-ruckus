// Uses the live game at 6.Qa4 and 8.e4 from check.mjs, then the shelf test.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'

const b=await browser()
try{
  const panels=['10-detail','14-detail','dev-ice'].map(label=>{
    const png=readFileSync('work/phone-comedy/screens/chromium-'+label+'.png')
    return '<img src="data:image/png;base64,'+png.toString('base64')+'">'
  })
  const p=await b.newPage({viewport:{width:1188,height:868}})
  await p.setContent('<!doctype html><style>body{margin:0;padding:12px;display:flex;align-items:center;gap:12px;background:#211a13}img{border-radius:12px}</style>'+panels.join(''))
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await p.screenshot({type:'jpeg',path:'docs/phone.jpg',quality:93})
}finally{await b.close()}
