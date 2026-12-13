import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {prepare,playOne} from '../critic-experience/repro.mjs'
import {withReel} from '../russian-comedy/preview.mjs'

const dir='work/phone-comedy/screens/'
mkdirSync(dir,{recursive:true})

await withReel('phone',async({p,view,url,engine,el})=>{
  p.setDefaultTimeout(45000)
  const snap=label=>p.screenshot({path:dir+engine+'-'+label+'.png'})
  const open=async(lang='ru')=>{
    await p.goto(url+'?lang='+lang)
    await p.waitForFunction(()=>window.game?.time>60)
    await p.keyboard.press('Shift')
    // Hold one recorded frame through a screenshot, even on software WebGL.
    return p.evaluate(()=>{
      window.cursor=game.time
      Object.defineProperty(game,'time',{configurable:true,get:()=>cursor,set:()=>{}})
      return game.options.zoomAntics
    })
  }
  const frame=async time=>p.evaluate(async n=>{
    window.cursor=n
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const show=game.main,b=document.getElementById('bubble')
    const {offsetLeft:x,offsetTop:y,offsetWidth:width,offsetHeight:height}=b
    return {scene:game.match.last(0).reaction,frame:[x,y,width,height],hidden:b.hidden,
      text:b.textContent,take:b.classList.contains('take'),skip:!document.getElementById('skip').hidden,
      duration:show.stuntTime,zoom:show.tracking,busy:show.busy,turns:game.match.turns.length,
      delay:Math.round(game.jobs[0]?.readyAt-game.time)}
  },time)
  await view(390,844)
  assert.equal(await open(),true)
  for(const i of [9,13,23]){
    await prepare(p,i)
    const m=await playOne(p,i)
    assert.ok(m.dialogue)
    await frame(m.start+120)
    const a=await frame(m.start+m.duration-485)
    await snap(i+'-reading')
    const b=await frame(m.start+m.duration+220)
    await snap(i+'-wide')
    assert.ok(a.take&&b.take&&!b.hidden&&a.zoom&&!b.zoom,JSON.stringify([a,b]))
    assert.equal(a.text,b.text)
    assert.deepEqual(a.frame,b.frame)
    assert.ok(!b.skip&&!b.busy)
    assert.ok(b.frame[1]<0,JSON.stringify(b))
    await p.evaluate(()=>game.select({square:game.match.home.board.findIndex(p=>p?.role==='k'&&p.color==='w')}))
    const c=await frame(m.start+m.duration+230)
    assert.ok(!c.take&&!c.hidden)
    console.log('fixed caption at',i,a.frame,b.text)
    await frame(m.start+m.duration+3000)
  }
  for(const [i,patch,zoom] of [[10,{},true],[14,{},true],[14,{zoomAntics:false},false]]){
    await prepare(p,i,patch)
    const m=await playOne(p,i)
    const at=m.start+m.duration+1
    const before=await frame(at)
    assert.equal(before.skip,false)
    assert.equal(before.duration,2300)
    const live=await frame(at+960)
    assert.equal(live.zoom,zoom)
    assert.equal(live.duration,2300)
    assert.ok(live.skip&&live.hidden&&live.delay>=1340&&live.delay<=1370,JSON.stringify(live))
    await snap(i+(zoom?'-detail':'-optout'))
    await p.waitForFunction(()=>game.jobs[0]?.move)
    if(i===10)await p.keyboard.press('s')
    else await el('#skip').click()
    const done=await frame(at+965)
    assert.ok(!done.duration&&!done.zoom&&!done.skip&&done.delay<=110,JSON.stringify(done))
    assert.equal(done.turns,i+1)
    assert.equal(done.scene,live.scene)
    const reply=await frame(at+1080)
    assert.equal(reply.turns,i+2)
    assert.ok(reply.busy)
    console.log('skipped',live.scene,zoom,done.delay)
  }
  await prepare(p,5,{zoomAntics:true})
  const m=await playOne(p,5)
  await frame(m.start+m.duration+1)
  const spoken=await frame(m.start+m.duration+1120)
  assert.equal(spoken.duration,3600)
  assert.ok(spoken.zoom&&!spoken.hidden&&spoken.skip,JSON.stringify(spoken))
  await p.keyboard.press('s')
  const saved=await frame(m.start+m.duration+1130)
  assert.ok(!saved.duration&&!saved.skip&&saved.hidden)
  assert.equal(await p.evaluate(()=>game.match.last(0).remarks.length),2)
  await frame(m.start+m.duration+4000)
  for(const [width,height] of [[390,844],[360,740],[1440,900]]){
    await view(width,height)
    await prepare(p,28,{zoomAntics:false})
    await p.keyboard.press('h')
    await el('.history-heading').waitFor()
    await p.waitForFunction(()=>!document.querySelector('dialog').getAnimations().length)
    const pos=await p.evaluate(()=>{
      const list=document.querySelector('.contents')
      const title=list.querySelector('.history-heading')
      const bar=title.getBoundingClientRect()
      return [list.scrollTop,bar.top-list.getBoundingClientRect().top]
    })
    await snap('moves-'+width)
    assert.ok(pos[0]>0&&Math.abs(pos[1])<1,JSON.stringify(pos))
    await p.keyboard.press('Escape')
    await el('.history-heading').waitFor({state:'hidden'})
  }
  assert.equal(await open('en'),false)
  await view(390,844)
  await p.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await open(),false)
  console.log(engine,'portrait defaults, spoken scene, selection and sticky headings passed')
})
