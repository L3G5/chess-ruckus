import {run,root,sheet} from './review.mjs'
import assert from 'node:assert/strict'
const frames=process.env.QUICK?[.5,.632,.875]:[.222,.356,.454,.5,.555,.58,.632,.692,.795,.839,.875,.923]
for(const phone of process.env.PHONE?[true]:[true,false]){
  await run(async p=>{
    const loc=phone?'phone':'desktop'
    const styles=process.argv.length>2?process.argv.slice(2):['court','modern','medieval','festival']
    for(const style of styles){
      const route=new URL(p.url())
      route.search='clip=bxn&set='+style+'&take='+(phone||!process.env.LEGACY?42:43)+'&lang=ru'+(process.env.LEGACY?'&line=0':'')
      await p.goto(route.toString())
      const panel=p.locator('#preview'), dial=p.locator('#playhead')
      await dial.waitFor({state:'visible'})
      await p.evaluate(()=>document.fonts.ready)
      const play=p.locator('[data-film=play]')
      if(/пауз|приостанов|pause/i.test(await play.getAttribute('aria-label')))await play.click()
      assert.equal(await p.locator('#try-style').inputValue(),style)
      const title=await p.locator('#clip-name').textContent()
      const marks=await p.evaluate(async frames=>{
        const {clockTime}=await import('/work/choreography/timing.ts')
        return frames.map(t=>Math.round(clockTime(t,true)*1000))
      },frames)
      for(const enlarged of [false,true]){
        const prefix=root+'/screens/'+(process.env.TAG||(process.env.LEGACY?'ui':'featured'))+'-'+loc+'-'+(enlarged?'large-':'')+style
        if(enlarged)await p.locator('[data-film=enlarge]').click()
        for(const [i,mark] of marks.entries()){
          await dial.evaluate((el,time)=>{
            el.value=time
            el.dispatchEvent(new Event('input',{bubbles:true}))
            el.dispatchEvent(new Event('change',{bubbles:true}))
          },mark)
          await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
          assert.equal(await dial.inputValue(),String(mark))
          if([.5,.632,.875].includes(frames[i]))await p.screenshot({path:prefix+'-full-'+i+'.png'})
          await p.screenshot({clip:await panel.boundingBox(),path:prefix+'-'+i+'.png'})
        }
        sheet(prefix,frames.length,phone?320:412,process.env.QUICK?3:4)
        const lines=await p.locator("#cinema .patter").textContent()
        if(!process.env.LEGACY)assert(lines.includes('Икота прошла?')&&lines.includes('К вам перешла.'))
        console.log(title,style,loc,enlarged,await panel.boundingBox(),lines)
      }
    }
  },phone)
}
