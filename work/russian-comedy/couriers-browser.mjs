// node --import tsx work/russian-comedy/couriers-browser.mjs [dist|file|pages]
import assert from 'node:assert/strict'
import {liveBits, titles, atLine, liveSequence} from './stories.ts'
import {isDelivery, nextVisit, previousVisit} from './deliveries.ts'
import {withReel} from './preview.mjs'

await withReel('couriers',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?clip=bit-arrivalQ&set=medieval&take=42&line=5&lang=ru')
  await el('#watch').waitFor()
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  const line=async()=>Number((await el('[data-film=lines]').innerText()).trim().split('/')[0])-1
  const caption=()=>el('#exchange .current').textContent()
  const script=()=>el('#script ol [data-line]').allTextContents()
  const compare=()=>el('[data-film=compare]')
  const keys=Object.keys(titles).filter(isDelivery)
  assert.equal(keys.length,18)
  assert.equal(await el('[data-shelf=delivery][aria-pressed=true]').innerText(),'Шведки')
  assert.equal(await el('#reel-list [data-clip]').count(),keys.length)
  assert.equal(await line(),5)
  await film('watch')
  await p.waitForFunction(()=>window.buffers.length>0)
  await seek(.41)
  await film('compare')
  assert.equal(await current(),'bit-repeatQ')
  assert.equal(await line(),5)
  await p.keyboard.press('t')
  assert.equal(await current(),'bit-arrivalQ')
  assert.equal(await line(),5)
  const sizes=[[390,844],[320,568],[568,320],[1440,900],[844,390],[768,1024],[678,815],[360,640],[320,640]]
  let count=0
  for(const [i,key] of keys.entries()){
    await view(...sizes[i%sizes.length])
    const id='bit-'+key
    if(await current()!==id)await click('[data-clip="'+id+'"]')
    assert.equal(await current(),id)
    assert.equal(await el('#clip-name').innerText(),titles[key][0])
    assert.doesNotMatch(await el('#billing').innerText(),/[a-z]+/i,key)
    const start=await line(),length=liveBits[key].length
    assert.ok(start>=0&&start<length)
    await seek(.12)
    await el('#try-style').selectOption(['modern','medieval','court','festival'][i%4])
    assert.equal(await line(),start)
    const partner=nextVisit(key)??previousVisit(key)
    const cut=await p.evaluate(()=>{
      const visible=Array.from(document.querySelectorAll('#collection button,[data-film=search],[data-film=compare],#clip-name')).filter(n=>!!n.offsetWidth)
      const spills=visible.filter(n=>{
        const box=n.getBoundingClientRect()
        const gutter=n.dataset.film==='compare'?5:1 // enlarged hit area
        return box.left<0||box.right>innerWidth||n.scrollWidth>(n.clientWidth||Math.ceil(box.width))+gutter||
          (getComputedStyle(n).overflowY==='hidden'&&n.scrollHeight>(n.clientHeight||Math.ceil(box.height))+1)
      }).map(n=>[n.innerText,n.clientWidth,n.scrollWidth,n.clientHeight,n.scrollHeight])
      if(document.querySelector('#reel-list').clientHeight<45)spills.push('No space for the titles.')
      return spills
    })
    if(cut.length)await snap('overflow-'+key)
    assert.deepEqual(cut,[],key+' '+cut)
    for(let j=0;j<length;j++){
      const n=(start+j)%length
      const seq=liveSequence(key,n)
      const [,ru,en,reply,answer]=liveBits[key][n]
      assert.equal(await line(),n)
      await seek(atLine(seq,.37))
      assert.ok((await caption()).endsWith(ru),key+' '+ru)
      await seek(atLine(seq,1.45))
      assert.ok((await caption()).endsWith(reply),key+' '+reply)
      if(!j){
        await snap(key)
        assert.equal(await compare().isVisible(),!!partner)
        if(partner){
          assert.equal(await compare().innerText(),nextVisit(key)?'Продолжение':'Первый визит')
          await film('compare')
          assert.equal(await current(),'bit-'+partner)
          assert.equal(await line(),n)
          await film('locale')
          assert.equal(await compare().innerText(),nextVisit(key)?'First visit':'Return visit')
          await p.keyboard.press('t')
          await film('locale')
          assert.equal(await current(),id)
          assert.equal(await line(),n)
          await seek(atLine(seq,1.45))
        }
        await film('script')
        await click('[data-line="1"]')
      }
      await film('locale')
      const text=await script()
      assert.ok(text[0].endsWith(en)&&text[1].endsWith(answer),key+' '+text)
      assert.ok((await caption()).endsWith(answer),key+' '+answer)
      await film('locale')
      await film('lines')
      count++
    }
    console.log(key,titles[key][0])
  }
  assert.equal(count,112)
  await click('[data-shelf=short]')
  await click('[data-shelf=delivery]')
  await film('search')
  for(const [key,row,k] of [['repeatR',0,3],['entryCheckP',3,4],['crownBack',5,2],['arrivalQ',5,1]]){
    const query=liveBits[key][row][k]
    await el('#query').fill(query)
    await click('[data-clip="bit-'+key+'"]')
    assert.equal(await line(),row,query)
    await film('locale')
  }
  await film('compare')
  assert.equal(await current(),'bit-repeatQ')
  assert.equal(await line(),5)
  assert.equal(await el('#query').isVisible(),false)
  console.log(engine,mode||'dev',count,'Bughouse duets in both languages, 18 titles, 12 links, paired rows, search, four sets and nine viewports')
})
