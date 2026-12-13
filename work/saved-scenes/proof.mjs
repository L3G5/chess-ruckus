// Run check.mjs in Chromium first. The callback, two alternate readings and a different set.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'

const b=await browser()
try{
  const images=['callback','russian','medieval'].map(i=>{
    const bytes=readFileSync('work/saved-scenes/screens/chromium-'+i+'.png')
    return '<img src="data:image/png;base64,'+bytes.toString('base64')+'">'
  })
  const page=await b.newPage({viewport:{width:1210,height:868}})
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:12px;background:#191510;color:#fff4dc}
    article{display:flex;gap:8px;align-items:start}
    img{display:block;min-width:0;flex:1;border-radius:9px;background:#2b211a}
  </style><article>`+images.join('')+'</article>')
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await page.screenshot({type:'jpeg',path:'docs/favorites.jpg',quality:95,fullPage:true})
}finally{await b.close()}
