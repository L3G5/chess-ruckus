// Run after the four-player and Classic cases of critic-parlour. These
// screens show the seating and moves after pairing, never invitations.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'

const labels=[
  ['swap-proposed','Предложение об обмене','Seat swap'],
  ['host-restored','После перезагрузки','Returning as host'],
  ['room-after','Ответ соперника','A move in the room'],
]
const images=labels.map(([shot,ru,en])=>{
  const bytes=readFileSync('work/critic-parlour/screens/repeat-'+shot+'.png')
  assert.equal(bytes.readUInt32BE(16),320)
  assert.equal(bytes.readUInt32BE(20),568)
  return '<section><b>'+ru+'</b><em>'+en+'</em><img src="data:image/png;base64,'+bytes.toString('base64')+'"></section>'
})
const b=await browser()
try{
  const page=await b.newPage({viewport:{width:1040,height:674}})
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    body{margin:0;padding:20px;display:flex;gap:20px;background:#191510;color:#fff4dc;text-align:center}
    b,em{display:block}b{font:bold 20px/26px Georgia,serif}em{font:italic 16px/24px Georgia,serif;color:#e8bd79}
    img{display:block;margin-top:14px;width:320px;border-radius:14px}
  </style>`+images.join(''))
  await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())))
  await page.screenshot({type:'jpeg',path:'docs/lobby.jpg',quality:94})
}finally{await b.close()}
