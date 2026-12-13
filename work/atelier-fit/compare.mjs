// A proof sheet made from matching WebGL frames at identical camera settings.
import {browser} from '../qa/browser.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
const tag=process.argv[2]??'rise'
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:1584,height:1756}})
  const columns=[['before','Before','Было'],[tag,'Now','Стало']]
  const poses=[
    ['guard',0,26,1020,550],
    ['queen',70,10,888,600],
    ['office',0,55,1020,544],
    ['bishop',0,0,1020,598],
  ]
  const base=pathToFileURL(resolve('work/atelier-fit/screens')).href+'/'
  const html=`<!doctype html><meta charset="utf-8"><title>Chess Ruckus · Wardrobe</title>
    <style>
    *{box-sizing:border-box}
    body{display:grid;grid-template-columns:1fr 1fr;gap:12px;background:#221814;padding:16px;margin:0}
    h2{margin:0 0 10px;height:54px;line-height:54px;font-family:Georgia,serif;color:#fff0d3;
      font-size:38px;font-weight:500;padding-left:12px}
    h2 span{color:#d7b270;margin-left:12px}
    article:last-child h2{color:#efc377}
    figure{margin:0 0 10px;overflow:hidden;position:relative;border-radius:5px}
    img{position:absolute}
    </style>`+columns.map(([label,en,ru])=>'<article><h2>'+en+'<span>· '+ru+'</span></h2>'+
    poses.map(([name,x,y,width,height])=>{
      const scale=770/width
      return '<figure style="height:'+Math.floor(height*scale)+'px"><img src="'+base+label+'/'+name+'.png" style="width:'+1020*scale+'px;left:-'+x*scale+'px;top:-'+y*scale+'px"></figure>'
    }).join('')+'</article>').join('')
  const proof=resolve('work/atelier-fit/drafts/proof.html')
  writeFileSync(proof,html)
  await p.goto(pathToFileURL(proof).href)
  await p.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
  const height=await p.evaluate(()=>document.body.offsetHeight)
  await p.setViewportSize({width:1584,height})
  await p.screenshot({path:'docs/costumes.jpg',quality:91})
  console.log('docs/costumes.jpg',1584,height)
}finally{await b.close()}
