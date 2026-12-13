// node --import tsx work/russian-comedy/chorus-browser.mjs [dist|file|pages]
import assert from 'node:assert/strict'
import {chorusBits} from '../ru-chorus/index.ts'
import {chorus,chorusTranslations} from './chorus.ts'
import {withReel} from './preview.mjs'

await withReel('chorus',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?clip=mate-photo&set=medieval&take=42&line=0&lang=ru')
  await el('#watch').waitFor()
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  const line=async()=>Number((await el('[data-film=lines]').innerText()).split('/')[0])-1
  const captions=()=>el('#exchange p').evaluateAll(nodes=>nodes.filter(n=>getComputedStyle(n).visibility==='visible').map(n=>n.textContent))
  const title=()=>el('#clip-name').innerText()
  assert.equal(await current(),'mate-photo')
  assert.equal(await line(),0)
  await film('watch')
  await p.waitForFunction(()=>window.buffers.length>0)
  await seek(.74)
  await snap('first')
  await p.keyboard.press('t')
  assert.equal(await current(),'mate-pancake')
  assert.equal(await el('#playhead').inputValue(),'740')
  await seek(.55)
  await snap('next')
  const sizes=[[1216,798],[390,844],[320,568],[568,320],[1440,900],[844,390],[768,1024],[678,815],[360,640],[320,640]]
  let count=0
  for(const end of ['check','mate'])for(const {theme,take,[end]:{id,name}} of chorus){
    const i=count/4
    await view(...sizes[i])
    if(await current()!==id)await click('[data-clip="'+id+'"]')
    assert.equal(await current(),id)
    assert.equal(await title(),chorusTranslations[name])
    await seek(.26)
    const first=await line()
    await el('#try-style').selectOption(['modern','medieval','court','festival'][i%4])
    assert.equal(await line(),first)
    const cut=await p.evaluate(()=>Array.from(document.querySelectorAll('#collection button,[data-film=search],[data-film=compare],#clip-name'))
      .filter(n=>n.offsetWidth).filter(n=>{
        const box=n.getBoundingClientRect()
        const gutter=n.dataset.film==='compare'?5:1
        return box.left<-1||box.right>innerWidth+1||n.scrollWidth>(n.clientWidth||Math.ceil(box.width))+gutter||
          getComputedStyle(n).overflowY==='hidden'&&n.scrollHeight>(n.clientHeight||Math.ceil(box.height))+1
      }).map(n=>n.textContent+' '+n.scrollWidth+'/'+n.clientWidth))
    if(cut.length)console.log(id,cut)
    for(let j=0;j<4;j++){
      const row=(first+j)%4
      const [,ru,en,ru2,en2]=chorusBits[theme][end][row]
      assert.equal(await line(),row)
      await seek(.26)
      const early=await captions()
      assert.ok(early.length===1&&early[0].endsWith(ru),id+' '+early)
      await seek(.75)
      assert.ok((await captions())[1].endsWith(ru2),id)
      if(!j){
        await snap(id)
        if(i===2||i===7){
          await film('enlarge')
          await snap(id+'-large')
          await film('enlarge')
        }
      }
      await film('locale')
      assert.equal(await title(),name)
      const text=await captions()
      assert.ok(text[0].endsWith(en)&&text[1].endsWith(en2),id+' '+text)
      await film('locale')
      await film('lines')
      count++
    }
    console.log(id,'4 readings')
  }
  await film('search')
  await el('#query').fill('вся доска')
  assert.equal(await el('#reel-list [data-clip]').count(),10)
  await el('#query').fill(chorusBits.train.mate[3][3])
  await click('[data-clip=mate-train]')
  assert.equal(await current(),'mate-train')
  assert.equal(await line(),3)
  assert.equal(count,40)
  console.log(engine,mode||'dev',count,'whole board exchanges, both languages, Compare, sound, scrubbing, search, ten screen sizes')
})
