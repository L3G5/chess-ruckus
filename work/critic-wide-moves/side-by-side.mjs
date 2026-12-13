// Use the frames saved by proof.mjs. Check the routes and clocks before
// putting the two 390 px boards in the same screenshot at their native size.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {browser} from '../qa/browser.mjs'
import {libraryRu} from '../ru-library/index.ts'

const base='work/critic-wide-moves'
const sheets=process.env.PAIRS||'r0 r2 r6 r8 q0 q1 q4 q11'
const pairs=sheets.split(' ')
const roomy=!!process.env.ROOMY
const size=roomy?128:92
const takes=roomy?['-wide-pre','-wide-post']:['','-revised']
const name=(role,take)=>'phone-court-'+role+'-w-43'+take
const game=new Map()
const images=[]
for(const role of new Set(pairs.map(id=>id[0]))){
  for(const take of takes){
    const sheet=name(role,take)
    const data=JSON.parse(readFileSync(base+'/.cache/'+sheet+'.json'))
    game.set(sheet,data)
    const file=readFileSync(base+'/screens/'+sheet+'.png').toString('base64')
    images.push('.'+sheet+'{background-image:url(data:image/png;base64,'+file+');}')
  }
}
const times=game.get(name(pairs[0][0],takes[0]))[0].frames.map(f=>f.t)
const marks=roomy?times.map((_,i)=>i):[1,3,4,5,6]
const columns=size*marks.length
const width=columns*2+216
const row=id=>{
  const role=id[0],n=+id.slice(1)
  const [a,b]=takes.map(take=>game.get(name(role,take))[n])
  const signature=x=>[x.name,x.seed,x.move,x.duration,x.frames.map(f=>f.t)]
  assert.deepEqual(signature(a),signature(b))
  assert.equal(a.seed,43)
  assert.deepEqual(a.frames.map(f=>f.t),times)
  const labels='<div><b>'+libraryRu[a.name]+'</b><span>'+a.name+'</span><small>'+id+' · '+a.duration+' ms</small></div>'
  const shots=takes.map(take=>'<div class="takes">'+marks.map(k=>
    '<i class="'+name(role,take)+'" style="background-position:-'+(55+k*size)+'px -'+(20+n*size)+'px"></i>'
  ).join('')+'</div>')
  return '<section>'+labels+shots.join('')+'</section>'
}
const mark=marks.map(k=>'<em>'+Math.round(times[k]*100)+'%</em>').join('')
const head='<div><b>Раньше</b><span>Before</span></div><div><b>Теперь</b><span>Now</span></div>'
const html=`<!doctype html><meta charset="utf-8">
<style>
body{background:#191712;color:#faf3da;margin:0;padding:24px 28px 28px;font:16px/1.25 Arial,sans-serif;width:${width}px}
header,section,footer{display:grid;grid-template-columns:176px ${columns}px ${columns}px;align-items:center;column-gap:20px}
header,footer{color:#e8c881}
header b{font:700 25px Georgia,serif}
header span{font-size:15px;margin-left:9px;color:#f6edce}
header small{font-weight:bold;letter-spacing:.12em}
footer{font-size:13px;margin:10px 0 7px}
section{padding:5px 0;border-top:1px solid #3d372b}
section b{font:700 18px/1.05 Georgia,serif}
section span{display:block;margin-top:4px;color:#f2ca84}
section small{color:#d4c9ac;display:block;font-size:13px;margin-top:6px}
.takes{display:flex}
i,em{width:${size}px;display:block;text-align:center;font-style:normal}
i{height:${size}px}
${images.join('')}
</style>
<header><small>CHESS RUCKUS</small>${head}</header>
<footer><div>390 × 844 · Take 43</div><div class="takes">${mark}</div><div class="takes">${mark}</div></footer>
${pairs.map(row).join('')}`
const b=await browser()
try{
  const p=await b.newPage({viewport:{width:width+56,height:96+(size+8)*pairs.length},deviceScaleFactor:1})
  await p.setContent(html)
  await p.evaluate(async()=>{
    await document.fonts.ready
    await Promise.all([...new Set([...document.querySelectorAll('i')].map(i=>getComputedStyle(i).backgroundImage))].map(url=>{
      const pic=new Image()
      pic.src=url.slice(5,-2)
      return pic.decode()
    }))
  })
  const shots=await p.locator('i').count()
  assert.equal(shots,pairs.length*marks.length*2)
  const picture=await p.screenshot({type:'jpeg',fullPage:true,quality:93})
  writeFileSync(process.env.OUTPUT||base+'/screens/then-and-now.jpg',picture)
  console.log('Verified',shots,'matching clips and frame times')
}finally{await b.close()}
