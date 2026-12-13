// First run headroom.mjs --source and high-arc/check.mjs stills in Chromium.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'

const b=await browser()
try{
  const photos=['critic-special-table/screens/source-room-390-court-swap-current',
    'critic-special-table/screens/source-room-390-court-dropN-current',
    'high-arc/screens/after-pawn','high-arc/screens/after-drum']
  const p=await b.newPage({viewport:{width:1616,height:876}})
  const columns=photos.map(path=>'<img src="data:image/png;base64,'+readFileSync('work/'+path+'.png').toString('base64')+'">')
  await p.setContent('<style>body{display:flex;gap:8px;margin:16px;background:#1d1713}img{width:390px;height:844px;border-radius:10px}</style>'+columns.join(''))
  await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await p.screenshot({type:'jpeg',path:'docs/airborne.jpg',quality:96})
}finally{await b.close()}
