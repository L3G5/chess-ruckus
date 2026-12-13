import {withReel} from '../russian-comedy/preview.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir='work/phone-comedy/screens'
mkdirSync(dir,{recursive:true})
await withReel('phone-shelf',async({p,el,url,engine,click,film,view,mode})=>{
  p.setDefaultTimeout(60000)
  await view(360,740)
  await p.goto(url+'?lang=en')
  await el('[data-do=library]').first().waitFor()
  await p.keyboard.press('l')
  await click('[data-reel=stories]')
  await click('[data-shelf=serial]')
  const measure=async(label,strict=true)=>{
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const data=await el('#reel-list').evaluate(node=>{
      const outer=node.closest('.contents')
      const top=Math.max(outer.getBoundingClientRect().top,node.getBoundingClientRect().top)
      const end=Math.min(outer.getBoundingClientRect().bottom,node.getBoundingClientRect().bottom)
      const rows=[...node.querySelectorAll('button')]
      const active=node.querySelector('[aria-pressed=true]')
      const visible=row=>row.getBoundingClientRect().top>=top-1&&row.getBoundingClientRect().bottom<=end+1
      return {view:[innerWidth,innerHeight],height:Math.floor(end-top),count:rows.filter(visible).length,
        selected:!!active&&visible(active),over:outer.scrollHeight-outer.clientHeight,
        id:active?.dataset.clip,horizontal:outer.scrollWidth-outer.clientWidth}
    })
    console.log(engine,label,JSON.stringify(data))
    assert.ok(data.horizontal<2)
    if(strict)assert.ok(data.over<=2&&data.count>=1&&data.selected&&data.height>=68,label+' '+JSON.stringify(data))
    return data
  }
  await measure('serial')
  await film('search')
  await el('#query').fill('ice cream')
  await click('[data-clip=s-ice]')
  await film('clear')
  await p.screenshot({path:dir+'/'+engine+'-'+(mode||'dev')+'-ice.png'})
  assert.equal((await measure('found')).id,'s-ice')
  for(const [w,h] of [[360,720],[360,760],[375,812],[390,844],[412,915],[360,740],[320,568]]){
    await view(w,h)
    const strict=h>=568
    await measure('EN',strict)
    await film('locale')
    await measure('RU',strict)
    await film('locale')
  }
})
