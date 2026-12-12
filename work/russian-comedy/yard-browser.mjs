// node --import tsx work/russian-comedy/yard-browser.mjs [dist|file|pages]
import assert from 'node:assert/strict'
import {street} from '../ru-street/index.ts'
import {streetPoster} from './street.ts'
import {withReel} from './preview.mjs'

await withReel('yard',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?clip=slap-snowball&take=42&line=2&lang=ru&set=medieval')
  await el('#watch').waitFor()
  const title=()=>el('#clip-name').innerText()
  const captions=()=>el('#exchange p').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).visibility==='visible').map(n=>n.textContent))
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  assert.equal(await title(),'В снежки')
  assert.ok((await captions())[0].includes(street.slap[0].lines[2][1]))
  await film('watch')
  // The snowball squeak lands at 2.502 s. The actors hold still for the
  // audience to spot it, without padding the sound with a silent second.
  await p.waitForFunction(()=>window.buffers.some(n=>n>2.50&&n<3.10))
  await seek(.76)
  assert.ok((await captions())[1].includes(street.slap[0].lines[2][3]))
  // T swaps the action while holding the playhead and original two actors.
  await p.keyboard.press('t')
  assert.equal(await current(),'slap-string')
  assert.equal(await el('#playhead').inputValue(),'760')
  const all=['slap','mock'].flatMap(kind=>street[kind].map(item=>({...item,key:kind+'-'+item.id})))
  const sizes=[[1120,768],[390,844],[320,568],[844,390],[568,320],[768,1024]]
  for(const [i,{id,key,lines,title:names}] of all.entries()){
    await view(...sizes[i%sizes.length])
    await click('[data-clip="'+key+'"]')
    await seek(.22)
    assert.equal(await current(),key)
    assert.equal(await title(),names[0])
    const marker=el('[data-film=lines]')
    const index=async()=>Number((await marker.innerText()).trim().split('/')[0])-1
    const start=await index()
    assert.ok(Number.isInteger(start)&&start>=0&&start<3)
    assert.equal((await captions()).length,1)
    await el('#try-style').selectOption(['medieval','modern','court','festival'][i%4])
    assert.equal(await index(),start)
    assert.equal(await el('#playhead').inputValue(),'220')
    for(let j=0;j<3;j++){
      const row=(j+start)%3
      const [,ru,en,ru2,en2]=lines[row]
      assert.equal(await index(),row)
      assert.ok((await captions())[0].includes(ru),key+' '+ru)
      await seek(.667)
      assert.ok((await captions())[1].includes(ru2),key+' '+ru2)
      if(j===0||!mode){
        await film('locale')
        assert.equal(await title(),names[1])
        const enText=await captions()
        assert.ok(enText[0].includes(en)&&enText[1].includes(en2),key+' '+enText)
        await film('locale')
      }
      await film('lines')
    }
    await seek(streetPoster[id])
    if(!mode||[0,7,11].includes(i))await snap(id)
    if([1,4,8,12].includes(i)){
      await film('enlarge')
      const fit=await el('#preview').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return r.width>120&&r.height>60&&r.left>=-1&&r.top>=-1&&r.bottom<=innerHeight+1
      })
      assert.equal(fit,true,key)
      await snap(id+'-large')
      await film('enlarge')
    }
    console.log(key,names[0])
  }
  await film('search')
  await el('#query').fill('У меня тут репутация')
  await click('[data-clip=slap-ladushki]')
  await seek(.71)
  assert.ok((await captions())[1].includes('репутация'))
  await film('locale')
  await el('#query').fill('pretzel')
  await click('[data-clip=mock-bublik]')
  await seek(.71)
  assert.ok((await captions())[1].includes('pretzel'))
  assert.ok(await el('#clip-id').isEnabled())
  console.log(engine,mode||'dev','14 paired acts, 42 readings, stereo, compare, search in both languages, set changes, 6 viewports')
})
