// Chromium, Firefox and WebKit, from Vite, a clean build, a file, or Pages.
import {withReel} from './preview.mjs'
import {defaults} from '../../src/game/options.ts'
import {ru} from '../../src/i18n/index.ts'
import {availableClips,scriptsFor} from '../../src/library/catalogue.ts'
import {moveAsides} from '../ru-quiet-lines/index.ts'
import assert from 'node:assert/strict'

await withReel('asides',async({p,el,film,snap,seek,view,url,engine,mode})=>{
  await p.addInitScript(()=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.publicTake=value}}})
  })
  const clips=availableClips(defaults())
  const clip=id=>clips.find(c=>c.id===id)
  const lines=(id,style)=>moveAsides(clip(id).role,clip(id).variant,style)
  const expect=async(id,en,russian=true)=>{
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),id)
    const actual=await el('#exchange p').innerText()
    const text=russian?ru(en):en
    assert.ok(actual.replaceAll(/\s+/g,' ').endsWith(text),actual+' vs '+text)
    const width=await el('#exchange p').evaluate(e=>e.scrollWidth-e.clientWidth)
    assert.ok(width<=2,'caption overflows '+width+' px')
  }

  await view(360,760)
  await p.goto(url+'?clip=k2&set=modern&take=42&lang=ru')
  await el('#watch').waitFor()
  await expect('k2',lines('k2','modern')[0].line)
  await seek(.572)
  await snap('medals')
  await film('lines')
  for(const style of ['modern','medieval','festival','court']){
    await el('#try-style').selectOption(style)
    assert.equal(await el('#playhead').inputValue(),'572')
    await expect('k2',lines('k2',style)[1].line)
    await film('locale')
    await expect('k2',lines('k2',style)[1].line,false)
    await film('locale')
  }
  await film('link')
  await p.waitForFunction(()=>!!window.publicTake)
  const ticket=new URL(await p.evaluate(()=>window.publicTake))
  const idx=scriptsFor(clip('k2'),defaults()).findIndex(x=>x.line===lines('k2','court')[1].line)
  assert.deepEqual(Object.fromEntries(ticket.searchParams),{clip:'k2',set:'court',take:'42',line:String(idx),lang:'ru'})
  await view(1224,820)
  await p.goto(url+ticket.search)
  await el('#watch').waitFor()
  await expect('k2',lines('k2','court')[1].line)
  await film('vary')
  await expect('k2',lines('k2','court')[0].line)
  await film('search')
  let count=0
  for(const [id,lang,i] of [
    ['b2','en',0],['q4','ru',1],['r2','en',1],['k7','ru',0],
    ['p11','en',0],['n6','ru',1],
  ]){
    const pair=lines(id,'court')
    const line=pair[i].line
    await el('#query').fill(lang==='ru'?ru(line):line)
    await p.waitForFunction(id=>document.querySelector('#reel-list [data-clip]')?.dataset.clip===id,id)
    await el('#reel-list [data-clip]').first().click()
    await expect(id,line)
    await film('locale')
    await expect(id,line,false)
    await film('locale')
    if(count===0||count===5){
      await seek(id==='b2'?.51:.64)
      await snap(id+'-found')
    }
    count++
  }
  console.log(engine,mode||'dev','Selecting another script, all casts, position, two languages, clean shared URL, another take and',count,'quoted moves')
})
