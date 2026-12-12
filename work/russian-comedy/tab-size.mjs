import {withReel} from './preview.mjs'
import assert from 'node:assert/strict'

// Measure the gap between the letters themselves. A tab can have its own
// box and still read as part of its neighbour in one translation.
await withReel('tabs',async ({p,engine,el,view,snap,url})=>{
  for(const lang of ['ru','en']){
    await p.goto(url+'?clip=slap-keeper&set=modern&take=42&lang='+lang)
    await el('#watch').waitFor()
    await p.evaluate(()=>document.fonts.ready)
    const results=[]
    for(const [w,h] of [[320,568],[360,640],[375,667],[390,844],[412,712],[431,705],[540,740],[640,360],[844,390],[768,568],[1024,768]]){
      await view(w,h)
      const [gap,end]=await el('.reels').evaluate(e=>{
        const buttons=Array.from(e.querySelectorAll('button:not([hidden])'))
        const words=buttons.map(b=>{
          const r=new Range()
          r.selectNodeContents(b)
          return r.getBoundingClientRect()
        })
        const close=e.closest('.library').querySelector('.modal-head .close')?.getBoundingClientRect()
        const right=close?.bottom>words[0].top?close.left:e.getBoundingClientRect().right
        return [Math.min(...words.slice(1).map((w,i)=>w.left-words[i].right)),right-words.at(-1).right]
      })
      results.push([w,Number(gap.toFixed(2)),Number(end.toFixed(2))])
      if(w===320||gap<2||end<0)await snap(lang+'-'+w)
    }
    console.log(engine,lang,JSON.stringify(results))
    assert.ok(results.every(([,gap,end])=>gap>=2&&end>=0))
  }
})
