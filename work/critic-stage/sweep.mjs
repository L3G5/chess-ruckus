import {writeFileSync} from 'node:fs'
const root='work/critic-stage/'
export async function sweep(p,name){
 const report=await p.evaluate(async()=>{
  const {atLine,stories,titles,shortScripts}=await import('/work/russian-comedy/stories.ts')
  const lib=game.menu.library
  const d=q=>document.querySelector(q), qa=q=>Array.from(document.querySelectorAll(q))
  const seen=[],issues=[],heights=[]
  const wait=ms=>new Promise(r=>setTimeout(r,ms))
  function bounds(q){const e=d(q),b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]}
  for(const shelf of ['long','short']){
   d('[data-shelf='+shelf+']').click()
   for(const button of qa('#reel-list button')){
    button.click()
    await wait(65)
    const id=button.dataset.clip
    const seq=lib.theatre.sequence
    if(!seq){issues.push([id,'missing']);continue}
    const clip=lib.clip
    const expected=seq.sketch?stories.get(seq.sketch).title[0]:titles[seq.table][0]
    if(expected!==d('#clip-name').innerText)issues.push([id,'wrong title',expected,d('#clip-name').innerText])
    if(d('#watch').hidden||lib.playing)issues.push([id,'reduced motion failed'])
    if(qa('#script [data-line]').length!==seq.beats.length)issues.push([id,'wrong length'])
    if(!d('#preview').width)issues.push([id,'no canvas'])
    const sizes=[]
    for(let j=0;j<seq.beats.length;j++){
     const pos=atLine(seq,j+.7)
     lib.seek(pos);lib.cover(false);lib.seek(pos)
     const beat=seq.beats[j]
     if(!d('#exchange .current').textContent.endsWith(beat.ru))issues.push([id,'wrong subtitle',beat.ru])
     const box=bounds('#exchange .current'),screen=bounds('.contents'),view=bounds('#preview')
     const f=d('.contents')
     if(f.scrollWidth>f.clientWidth+1||box[3]>screen[3]+1||box[2]>screen[2]+1||view[1]<screen[1]-1)issues.push([id,j,'overflow',screen,box,view])
     sizes.push([view[1],view[3],box[3],f.scrollHeight-f.clientHeight])
    }
    seen.push([id,seq.row,seq.beats.length])
    heights.push([id,sizes])
   }
  }
  return {viewport:[innerWidth,innerHeight],seen,issues,heights}
 })
 writeFileSync(root+name+'.json',JSON.stringify(report,null,2))
 return {viewport:report.viewport,count:report.seen.length,issues:report.issues.slice(0,3),n:report.issues.length,deltas:report.heights.map(([id,rows])=>[id,Math.max(...rows.map(r=>r[0]))-Math.min(...rows.map(r=>r[0]))]).sort((a,b)=>b[1]-a[1]).slice(0,3)}
}
