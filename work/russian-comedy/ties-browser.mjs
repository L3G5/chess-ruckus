// Exercise the released UI through ordinary controls and shared links.
import assert from 'node:assert/strict'
import {ties,tieTranslations} from './ties.ts'
import {tieBits} from '../ru-ties/index.ts'
import {withReel} from './preview.mjs'

await withReel('ties',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  const line=async()=>Number((await el('[data-film=lines]').innerText()).split('/')[0])-1
  const captions=()=>el('#exchange p').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).visibility==='visible')
    .map(n=>n.textContent))
  const style=el('#try-style')
  const title=()=>el('#clip-name').innerText()
  await p.goto(url+'?clip=draw-stalemate&set=medieval&take=42&line=0&lang=ru')
  await el('#watch').waitFor()
  assert.equal(await current(),'draw-stalemate')
  assert.equal(await line(),0)
  await film('watch')
  await p.waitForFunction(()=>window.buffers.length>0)
  await seek(.445)
  await snap('entry')
  const layouts=[[1260,800],[390,844],[568,320],[320,568]]
  let count=0
  for(const [i,{id,key,name}] of ties.entries()){
    if(i)await p.keyboard.press('t')
    assert.equal(await current(),id)
    assert.equal(await title(),tieTranslations[name])
    const first=await line()
    for(let j=0;j<4;j++){
      const row=(first+j)%4
      const [,ru,en,ru2,en2]=tieBits[key].lines[row]
      await view(...layouts[(i+j)%4])
      await style.selectOption(['medieval','modern','court','festival'][j])
      assert.equal(await line(),row)
      await seek(.27)
      const text=await captions()
      assert.ok(text.length===1&&text[0].endsWith(ru),text)
      await seek([.721,.65,.741,.782][i])
      assert.ok((await captions())[1].endsWith(ru2),[id,...await captions()])
      await snap(id+'-'+j)
      if(!j){
        await film('enlarge')
        await snap(id+'-large')
        await film('enlarge')
      }
      const overflow=await p.evaluate(()=>[...document.querySelectorAll('#exchange p,#clip-name,.transport,#preview')].filter(n=>{
        if(!n.offsetWidth)return false
        const b=n.getBoundingClientRect()
        return b.left< -1||b.right>innerWidth+1||n.scrollWidth>(n.clientWidth||Math.ceil(b.width))+1||
          ['clip','hidden'].includes(getComputedStyle(n).overflowY)&&n.scrollHeight>n.clientHeight+2
      }).map(n=>({name:n.id||n.tagName,w:n.clientWidth,dw:n.scrollWidth-n.clientWidth,dh:n.scrollHeight-n.clientHeight})))
      assert.deepEqual(overflow,[],id+' layout '+j+' '+JSON.stringify(overflow))
      await film('locale')
      assert.equal(await title(),name)
      const english=await captions()
      assert.ok(english[0].endsWith(en)&&english[1].endsWith(en2),english)
      await film('locale')
      await film('lines')
      count++
    }
  }
  await film('search')
  const search=el('#query')
  for(const [word,id] of [['моль','draw-insufficient'],['record skip','draw-threefold'],['маляр','draw-stalemate'],['candle','draw-fifty-move']]){
    await search.fill(word)
    assert.equal(await el('[data-clip="'+id+'"]').count(),1,word)
  }
  await search.fill('вся доска')
  assert.equal(await el('#reel-list [data-clip]').count(),14)
  await search.fill(tieBits.insufficient.lines[1][4])
  await click('[data-clip=draw-insufficient]')
  assert.equal(await line(),1)
  assert.equal(count,16)
  console.log(engine,mode||'dev',count,'draw exchanges, both languages, all styles, Compare, audio, captions, four layouts, search')
})
