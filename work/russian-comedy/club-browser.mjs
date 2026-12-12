// node --import tsx work/russian-comedy/club-browser.mjs [dist|file|pages]
import assert from 'node:assert/strict'
import { clubBits } from '../ru-club/index.ts'
import { clubTitles } from '../ru-club/titles.ts'
import { atLine, liveSequence } from './stories.ts'
import { withReel } from './preview.mjs'

await withReel('club',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?clip=bit-twins&set=medieval&take=42&line=1&lang=ru')
  await el('#watch').waitFor()
  const title=()=>el('#clip-name').innerText()
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  const line=async()=>Number((await el('[data-film=lines]').innerText()).trim().split('/')[0])-1
  const caption=()=>el('#exchange .current').textContent()
  const script=()=>el('#script ol [data-line]').allTextContents()
  assert.equal(await title(),'Гуськом')
  assert.equal(await line(),1)
  assert.ok((await caption()).includes(clubBits.twins[1][1]))
  await film('watch')
  await p.waitForFunction(()=>window.buffers.length>0)
  const sizes=[[1200,768],[390,844],[320,568],[844,390],[568,320],[768,1024]]
  for(const [i,key] of Object.keys(clubTitles).entries()){
    await view(...sizes[i%sizes.length])
    const id='bit-'+key
    if(await current()!==id)await click('[data-clip="'+id+'"]')
    assert.equal(await current(),id)
    assert.equal(await title(),clubTitles[key][0])
    assert.doesNotMatch(await el('#billing').innerText(),/[a-z]+/i,key)
    const start=await line()
    assert.ok(start>=0&&start<6)
    await seek(.12)
    await el('#try-style').selectOption(['medieval','modern','court','festival'][i%4])
    assert.equal(await line(),start)
    for(let j=0;j<6;j++){
      const n=(start+j)%6
      const seq=liveSequence(key,n)
      const [,ru,en,reply,answer]=clubBits[key][n]
      assert.equal(await line(),n)
      await seek(atLine(seq,.37))
      assert.ok((await caption()).endsWith(ru),key+' '+ru)
      await seek(atLine(seq,1.45))
      assert.ok((await caption()).endsWith(reply),key+' '+reply)
      if(!j){
        await snap(key)
        await film('script')
        await click('[data-line="0"]')
        assert.ok((await caption()).endsWith(ru))
        await seek(atLine(seq,1.45))
      }
      await film('locale')
      assert.equal(await title(),clubTitles[key][1])
      assert.doesNotMatch(await el('#billing').innerText(),/[а-яё]+/i,key)
      const text=await script()
      assert.ok(text[0].endsWith(en)&&text[1].endsWith(answer),key+' '+text)
      assert.ok((await caption()).endsWith(answer),key+' '+answer)
      await film('locale')
      await film('lines')
    }
    if([1,2,4,10].includes(i)){
      await film('enlarge')
      const fit=await el('#preview').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return r.width>120&&r.height>60&&r.left>=-1&&r.top>=-1&&r.bottom<=innerHeight+1
      })
      assert.equal(fit,true,key)
      await snap(key+'-large')
      await film('enlarge')
    }
    console.log(key,clubTitles[key][0])
  }
  await film('search')
  for(const [key,row,k] of [['twins',1,3],['pin',3,1],['early',1,4],['opposition',2,2]]){
    const query=clubBits[key][row][k]
    await el('#query').fill(query)
    await click('[data-clip="bit-'+key+'"]')
    assert.equal(await line(),row,query)
    await film('locale')
  }
  console.log(engine,mode||'dev','72 duets in both languages, 12 titles and pairs, stereo, seeking, search, four sets and six viewports')
})
