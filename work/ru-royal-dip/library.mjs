import {run} from './review.mjs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

for(const small of [true,false]){
  await run(async p=>{
    const loc=small?'phone':'desktop'
    const styles=small?['court','modern','medieval','festival']:['medieval','court']
    for(const style of styles){
      const prefix='work/ru-royal-dip/screens/'+loc+'-'+style
      const route=new URL(p.url())
      route.search='clip=qxn&set='+style+'&take=43&line=0&lang=en'
      await p.goto(route.toString())
      const panel=p.locator('#preview'), dial=p.locator('#playhead')
      await dial.waitFor({state:'visible'})
      await p.evaluate(()=>document.fonts.ready)
      const play=p.locator('[data-film=play]')
      if(/pause/i.test(await play.getAttribute('aria-label')))await play.click()
      assert.equal(await p.locator('#clip-name').textContent(),'Royal escort')
      const marks=[.146,.235,.309,.393,.45,.50,.56,.615,.66,.695,.759,.91]
      for(const [i,mark] of marks.entries()){
        await dial.evaluate((el,time)=>{
          el.value=Math.round(time*1000)
          el.dispatchEvent(new Event('input',{bubbles:true}))
          el.dispatchEvent(new Event('change',{bubbles:true}))
        },mark)
        await p.waitForTimeout(135)
        assert.equal(await dial.inputValue(),String(Math.round(mark*1000)))
        if(i===5)await p.screenshot({path:prefix+'-full.png'})
        await p.screenshot({clip:await panel.boundingBox(),path:prefix+'-'+i+'.png'})
      }
      execFileSync('ffmpeg',['-v','error','-y','-threads','1','-i',prefix+'-%d.png','-vf','scale='+ (small?340:440)+':-1,tile=3x4:padding=2:margin=1','-frames:v','1',prefix+'.png'])
      console.log(prefix,await panel.boundingBox())
    }
  },small)
}
