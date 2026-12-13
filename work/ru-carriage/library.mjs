import {run} from './review.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

for(const small of [true,false]){
  await run(async p=>{
    const loc=small?'phone':'desktop'
    const styles=['court','modern','medieval','festival']
    for(const style of styles){
      const prefix='work/ru-carriage/screens/'+(process.env.TAG||'final')+'-'+loc+'-'+style
      const route=new URL(p.url())
      route.search='clip=nxq&set='+style+'&take='+(small?43:42)+'&line=0&lang=en'
      await p.goto(route.toString())
      assert.equal(await p.locator("#try-style").inputValue(),style)
      const panel=p.locator('#preview'), dial=p.locator('#playhead')
      await dial.waitFor({state:'visible'})
      await p.evaluate(()=>document.fonts.ready)
      const play=p.locator('[data-film=play]')
      if(/pause/i.test(await play.getAttribute('aria-label')))await play.click()
      assert.equal(await p.locator('#clip-name').textContent(),'Royal carriage')
      const marks=[.11,.173,.227,.29,.373,.50,.605,.657,.723,.789,.834,.881]
      for(const [i,mark] of marks.entries()){
        await dial.evaluate((el,time)=>{
          el.value=Math.round(time*1000)
          el.dispatchEvent(new Event('input',{bubbles:true}))
          el.dispatchEvent(new Event('change',{bubbles:true}))
        },mark)
        await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
        assert.equal(await dial.inputValue(),String(Math.round(mark*1000)))
        if(i===5)await p.screenshot({path:prefix+'-full.png'})
        await p.screenshot({clip:await panel.boundingBox(),path:prefix+'-'+i+'.png'})
      }
      execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',prefix+'-%d.png','-vf','scale='+ (small?340:440)+':-1,tile=3x4:padding=2:margin=1','-frames:v','1',prefix+'.png'])
      console.log(prefix,await panel.boundingBox())
    }
  },small)
}
