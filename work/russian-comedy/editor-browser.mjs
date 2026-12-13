// Rehearse both readings of each sketch. Use public controls and checking
// ranges on the actual subtitles so a missed translation cannot hide in a list.
import assert from 'node:assert/strict'
import {atLine,sketchSequence,sketches} from './stories.ts'
import {withReel} from './preview.mjs'
await withReel('editor',async({p,engine,mode,el,click,film,view,seek,snap,url})=>{
  await p.goto(url+'?clip=a-pay-talk&set=medieval&take=42&lang=ru')
  await el('#watch').waitFor()
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  assert.equal(await current(),'a-pay-talk')
  const sizes=[[320,568],[390,844],[844,390],[1366,768],[568,320],[768,1024]]
  let lines=0
  const overflow=[]
  for(const [i,{id,title}] of sketches.entries()){
    await view(...sizes[i%sizes.length])
    if(await current()!=='a-'+id)await click('[data-clip="a-'+id+'"]')
    assert.equal(await current(),'a-'+id)
    const seq=sketchSequence(id)
    await el('#try-style').selectOption(['court','medieval','modern','festival'][i%4])
    for(const lang of ['ru','en']){
      const expected=seq.beats.map(b=>b[lang])
      assert.equal(await el('#clip-name').textContent(),title[lang==='ru'?0:1])
      const text=await el('#script ol [data-line]').allTextContents()
      assert.equal(text.length,expected.length)
      for(const [n,message] of expected.entries()){
        assert.ok(text[n].endsWith(message),id+' '+n+' '+text[n])
        await seek(atLine(seq,n+.54))
        const item=await el('#exchange .current').evaluate(node=>{
          const r=document.createRange()
          r.selectNodeContents(node)
          const box=r.getBoundingClientRect()
          const frame=node.closest('#exchange').getBoundingClientRect()
          return {text:node.textContent,visible:box.width>0&&box.height>0,
            out:Math.max(frame.left-box.left,box.right-frame.right,frame.top-box.top,box.bottom-frame.bottom)}
        })
        assert.ok(item.text.endsWith(message),id+' '+n+' '+item.text)
        if(!item.visible||item.out>2)overflow.push([id,lang,n,Math.round(item.out)])
        lines++
      }
      if(['pay-talk','work-party','market-day','monument','after-dinner'].includes(id))await snap(id+'-'+lang)
      const before=await el('#playhead').inputValue()
      await film('locale')
      assert.equal(await el('#playhead').inputValue(),before)
      assert.ok((await el('#exchange .current').textContent()).endsWith(seq.beats.at(-1)[lang==='ru'?'en':'ru']))
    }
  }
  console.log(engine,mode||'dev',sketches.length,'sketches,',lines,'captions and language switches. Overflow',overflow.slice(0,12))
  assert.deepEqual(overflow,[])
})
