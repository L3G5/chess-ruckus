// node --import tsx work/russian-comedy/variants-browser.mjs [dist|file|pages]
import assert from 'node:assert/strict'
import {atLine} from './stories.ts'
import {variantSequence,variantStills,specialPlays} from './variants.ts'
import {withReel} from './preview.mjs'

await withReel('variants',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  const choose=id=>click('[data-clip="v-'+id+'"]')
  const scrubbing=(id,mark)=>seek(atLine(variantSequence(id),mark))
  const slots=[[1130,768],[390,844],[320,568],[844,390],[568,320],[768,1024],[413,713],[360,640],[1024,600],[667,375],[375,812],[1240,800]]
  const fitShelf=async()=>{
    const problems=await el('#cinema').evaluate(box=>Array.from(box.querySelectorAll('#collection button,[data-film=search],.reels,.viewfinder,#play-rate')).flatMap(b=>{
      const r=b.getBoundingClientRect()
      const modal=box.closest('.library').getBoundingClientRect()
      return b.matches('#collection button')&&b.scrollWidth>b.clientWidth+1||
        r.left<modal.left-1||r.right>modal.right+1?[b.tagName,b.innerText,r.x,r.width,b.scrollWidth,r.right,modal.left,modal.right]:[]
    }))
    assert.deepEqual(problems,[])
  }
  const state=async(id,language)=>{
    const scene=specialPlays.get(id),ix=language==='ru'?0:1
    const name=scene.kind==='bughouse'?['Шведки','Bughouse']:['Шахматы 960','Chess960']
    assert.equal(await el('#clip-name').textContent(),scene.title[ix])
    assert.ok((await el('#billing').innerText()).startsWith(name[ix]+' · '),await el('#billing').innerText())
    const scripts=await el('#script [data-line]').evaluateAll(els=>els.map(e=>e.querySelector('span+span').lastChild.textContent.trim()))
    assert.deepEqual(scripts,scene.lines.map(line=>line[ix+2]))
    assert.equal(await el('#cinema').getAttribute('data-clip-id'),'v-'+id)
    assert.equal(await el('#clip-id').isEnabled(),true)
    assert.equal(await el('#reel-list [data-clip]').count(),12)
    await fitShelf()
  }
  await p.goto(url+'?clip=v-postcard-pawn&lang=ru&set=medieval&take=42')
  await el('#watch').waitFor()
  await state('postcard-pawn','ru')
  assert.equal(await el('[data-shelf=variant][aria-pressed=true]').innerText(),'Варианты')
  await snap('poster')
  await film('watch')
  await p.waitForFunction(()=>window.buffers.some(n=>n>6))
  for(const [i,[id,scene]] of Array.from(specialPlays).entries()){
    await view(...slots[i])
    await choose(id)
    await scrubbing(id,variantStills[id])
    await el('#try-style').selectOption(['medieval','modern','court','festival'][i%4])
    await state(id,'ru')
    await snap(id+'-poster')
    const first=await el('#playhead').inputValue()
    await film('locale')
    assert.equal(await el('#playhead').inputValue(),first)
    await state(id,'en')
    await film('locale')
    for(const [j,[,,ru]] of scene.lines.entries()){
      await scrubbing(id,j+.38)
      assert.ok((await el('#exchange .current').textContent()).includes(ru),id+' '+j)
      assert.ok(await el('#exchange .current').isVisible(),id+' '+j)
    }
    if(id==='postcard-knight'){
      for(const step of [4.12,4.25,4.4,4.6]){
        await scrubbing(id,step)
        await snap('pail-'+step)
      }
    }
    if(i%3===0||i===2){
      await film('enlarge')
      await scrubbing(id,scene.lines.length-.61)
      assert.equal(await el('.reels').isVisible(),false)
      await snap(id+'-big')
      await film('enlarge')
    }
    console.log(id,scene.title[0])
  }
  await film('script')
  await click('#script [data-line="5"]')
  assert.ok((await el('#exchange .current').textContent()).includes('Мяу.'))
  await film('search')
  for(const [term,id] of [['шведские шахматы','postcard-pawn'],['One sneeze','house-long'],['уши развесили','postcard-queen'],['Фишера','house-rook']]){
    await el('#query').fill(term)
    assert.ok(await el('#reel-list [data-clip="v-'+id+'"]').isVisible(),term)
  }
  await film('clear')
  await click('[data-shelf=finale]')
  await click('[data-shelf=variant]')
  assert.equal(await el('#clip-name').textContent(),'Мам, я тут!')
  console.log(engine,mode||'dev','12 variant stories, 67 spoken turns, both locales, 12 screens, search, playback and staging')
})
