import assert from 'node:assert/strict'
import { personalPlays } from '../../src/library/rivals.ts'
import { atLine } from './stories.ts'
import { personalSequence, personalTitle, partFor } from './personal.ts'
import { withReel } from './preview.mjs'
import { ru } from '../../src/i18n/index.ts'

await withReel('personal',async({p,engine,mode,el,film,click,snap,view,seek,url})=>{
  await p.goto(url+'?clip=who-pip&set=court&take=42&lang=ru')
  await el('#watch').waitFor()
  const clips=personalPlays()
  const author=()=>el('#clip-name').innerText()
  const current=()=>el('#cinema').getAttribute('data-clip-id')
  const show=async style=>el('#try-style').selectOption(style)
  const caption=()=>el('#exchange .current').textContent()
  const script=()=>el('#script ol [data-line]').allTextContents()
  assert.equal(await author(),personalTitle('Pip','court')[0])
  assert.equal(await current(),'who-pip')
  const paired='[data-parts="duet"]',solo='[data-parts="solo"]'
  assert.equal(await el(paired).innerText(),'В паре')
  assert.equal(await el('[data-reel=solos]').innerText(),'Герои')
  await film('watch')
  await p.waitForFunction(()=>window.buffers.length>0)
  await seek(.24)
  await snap('programme')
  await click(solo)
  assert.equal(await current(),'solo-pip')
  await click(paired)
  assert.equal(await current(),'who-pip')
  const sizes=[[1200,768],[390,844],[320,568],[844,390],[568,320],[768,1024]]
  const visit=process.env.ALL_ACTORS?clips:['Rita','Perry','Taffeta','Lou','Hector','Dom','Vesper','Inky','Flo','Max','Pip','Agnes']
    .map(name=>clips.find(c=>c.personal===name))
  let count=0
  for(const [i,clip] of visit.entries()){
    const {id,role,personal:name,friend}=clip
    await view(...sizes[i%sizes.length])
    if(!await el('[data-clip="'+id+'"]').count())await click('[data-actor="'+role+'"]')
    await click('[data-clip="'+id+'"]')
    assert.equal(await current(),id)
    assert.equal(await el(paired).getAttribute('aria-pressed'),'true')
    const t=await el('#try-style').inputValue()
    const styles=i%5===0||process.env.ALL_ACTORS?['court','modern','medieval','festival']:['medieval','court','modern'].slice(i%3,i%3+1)
    for(const style of styles){
      if(await el('#try-style').inputValue()!==style)await show(style)
      const title=personalTitle(name,style)
      assert.equal(await author(),title[0],name+' '+style)
      assert.equal(await el('[data-clip="'+id+'"] small').innerText(),title[0])
      const parts=partFor(name,style),sequence=personalSequence(name,style)
      for(const line of [0,1,2]){
        const actor=ru(line===1?friend:name)
        await seek(atLine(sequence,line+.485))
        assert.equal((await caption()).trim(),actor+' '+parts[line][0],name+' '+style+' '+line)
        if(line===2)assert.match(await el('#exchange .previous').innerText(),/ходов спустя/)
      }
      assert.doesNotMatch(await el('#billing').innerText(),/[a-zA-Z]{2,}/)
      if(i<8&&style===styles.at(-1)){
        await snap(name)
        await film('script')
        await click('[data-line="1"]')
        assert.ok((await caption()).endsWith(parts[1][0]))
        await film('enlarge')
        await snap(name+'-big')
        await film('enlarge')
      }
      await film('locale')
      assert.equal(await author(),title[1])
      const english=await script()
      assert.equal(english.length,3)
      for(const [n,s] of english.entries())assert.ok(s.endsWith(parts[n][1]))
      assert.equal(await el(paired).innerText(),'With a friend')
      await film('locale')
      count++
    }
    if(i<6){
      await click(solo)
      assert.equal(await current(),'solo-'+name.toLowerCase())
      await click(paired)
      assert.equal(await current(),id)
    }
    console.log(name,count,t)
  }
  await view(1024,650)
  await show('medieval')
  await film('search')
  for(const name of ['Dom','Gail','Oswald','Vee','Pip','Hush']){
    for(const query of [personalTitle(name,'medieval')[0],partFor(name,'medieval')[2][1]]){
      await el('#query').fill(query)
      const id='who-'+name.toLowerCase()
      const key='[data-clip="'+id+'"]'
      await click(key)
      assert.equal(await current(),id)
    }
  }
  console.log(engine,mode||'dev',count,'cast changes with all three lines in both languages, solos, both companies, script, seek, stereo and bilingual title and callback search')
})
