// Run both browser checks before assembling these phone screenshots.
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'

const b=await browser()
try{
  for(const [name,folder,shots] of [
    ['journey','bughouse-trail',['chromium-start','chromium-on-b','chromium-back-on-a']],
    ['promotion','critic-special-table',['source-initial','source-to-q','source-to-r','source-to-b']],
  ]){
    const p=await b.newPage({viewport:{width:24+398*shots.length,height:876}})
    const columns=shots.map(id=>'<img src="data:image/png;base64,'+
      readFileSync('work/'+folder+'/screens/'+id+'.png').toString('base64')+'">')
    await p.setContent('<style>body{display:flex;gap:8px;margin:16px;background:#1d1713}img{width:390px;height:844px;border-radius:10px}</style>'+columns.join(''))
    await p.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
    await p.screenshot({type:'jpeg',path:'docs/'+name+'.jpg',quality:96})
    await p.close()
  }
}finally{await b.close()}
