import {writeFile} from 'node:fs/promises'
export async function observe(page,label) {
 const by=s=>page.locator(s)
 const act=s=>by(s).click({timeout:4200})
 const button=op=>'[data-film="'+op+'"]'
 const views=[]
 const trace=async op=>{
  if(op)await act(button(op))
  await page.waitForTimeout(150)
  const data=await page.evaluate(()=>{
    const q=s=>document.querySelector(s)
    return {
      id:q('[data-clip][aria-pressed=true]').dataset.clip,
      lang:document.documentElement.lang,
      name:q('#clip-name').innerText,
      dice:q('[data-film=vary]').innerText,
      cycle:q('[data-film=compare]').innerText,
      text:q('#exchange').innerText,
      page:q('[data-film=lines]').innerText,
      label:q('#clip-id').innerText,
      hidden:document.documentElement.scrollWidth>innerWidth,
    }
  })
  views.push({op,...data})
 }
 await act('[data-actor=p]')
 await act('[data-clip=pxq]')
 await trace('locale')
 for (const op of ['vary','vary','vary','compare','compare','compare'])await trace(op)
 await trace('locale')
 await writeFile(label+'-controls.json',JSON.stringify(views,null,2))
 const runs=[]
 for (const cl of ['pxr','pxq-encore','pxq-story']) {
  await act('[data-clip='+cl+']')
  await page.waitForTimeout(160)
  const data=await page.evaluate(async()=>{
    const restart=document.querySelector('[data-film=restart]')
    const slider=document.querySelector('#playhead')
    const frames=[]
    const t0=performance.now()
    restart.click()
    await new Promise(r=>{
      function step(){
        const t=Math.round(performance.now()-t0)
        frames.push([t,+slider.value])
        if(+slider.value===1000||t>6500)return r()
        requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
    return frames
  })
  runs.push({cl,data})
  console.log(cl,data.length,data.at(-1))
 }
 await writeFile(label+'-timing.json',JSON.stringify(runs,null,2))
}
