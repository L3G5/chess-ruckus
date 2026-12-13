import {run,ready,sync,play,hit,snap,phone,tiny,desk,dlg} from './lab.mjs'
import assert from 'node:assert/strict'

const notes=p=>p.evaluate(()=>game.room.frame.signals)
const open=async p=>{
  await p.locator('#ask-team').click()
  await p.locator('#team-card').waitFor()
}
const push=async(p,code)=>{
  await p.locator('[data-signal="'+code+'"]').click()
  await p.locator('#team-card').waitFor({state:'hidden'})
}
const between=async(p,key,need,answer)=>p.waitForFunction(([key,need,answer])=>{
  const note=game.room.frame.signals?.[key]
  return note?.need===need&&note?.answer===answer
},[key,need,answer])
const fit=async p=>{
  await ready(p)
  const broken=await p.evaluate(()=>{
    const $=s=>document.querySelector(s)
    const problems=[]
    for(const id of ['#ask-team','#partner-expand','#b-brief','#other','#turn']){
      const el=$(id)
      if(!el.offsetWidth)continue
      const box=el.getBoundingClientRect(),x=box.x+box.width/2,y=box.y+box.height/2
      if(box.left<0||box.right>innerWidth+1||box.top<0||box.bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1)problems.push([id,box,el.scrollWidth])
      if(id!=='#turn'&&!el.contains(document.elementFromPoint(x,y)))problems.push([id,'covered',document.elementFromPoint(x,y)?.outerHTML.slice(0,100)])
    }
    return problems
  })
  assert.deepEqual(broken,[])
}
if(process.argv.includes('team')){
  await run(async({room,pages})=>{
    const {Ab,Bw}=await room('team','b',[tiny,phone])
    await Promise.all([open(Ab),open(Bw)])
    await Promise.all([push(Ab,'q'),push(Bw,'wait')])
    await between(Bw,'partner','q')
    await between(Ab,'partner','wait')
    assert.equal(await Ab.evaluate(()=>game.room.pending),0)
    assert.equal(await Bw.evaluate(()=>game.room.pending),0)
    await snap(Ab,'team-bots')
    await sync(pages,1)
    await play(Bw,'e2','e4')
    await between(Ab,'partner')
    await between(Ab,'mine','q')
    await open(Bw)
    await push(Bw,'no')
    await between(Ab,'mine','q','no')
    await Ab.locator('nav [data-do=resign]').click()
    await dlg(Ab,'giveup')
    await Promise.all(pages.map(p=>p.waitForSelector('dialog.result[open]')))
    assert.deepEqual(await Promise.all(pages.map(notes)),[undefined,undefined])
    console.log('Two humans and two bots. Requests in both directions, no blocked move, expiry, refusal and end passed')
  },5483)
}else{
  await run(async({room,pages})=>{
    const {Aw,Ab,Bw,Bb}=await room('four')
    for(const p of pages)await fit(p)
    await Promise.all([play(Aw,'e2','e4'),play(Bw,'e2','e4')])
    await sync(pages,2)
    await Promise.all([play(Ab,'d7','d5'),play(Bb,'d7','d5')])
    await sync(pages,4)
    await hit(Aw,'e4')
    await play(Bw,'f1','b5')
    await sync(pages,5)
    assert.match(await Aw.locator('#b-turn').textContent(),/Check/)
    await open(Bb)
    await snap(Bb,'ask-pawn')
    await push(Bb,'p')
    await between(Aw,'partner','p')
    assert.equal(await Aw.evaluate(()=>game.selection?.square),28)
    assert.match(await Aw.locator('#team-live').textContent(),/Pawn/)
    assert.match(await Bb.locator('#team-live').textContent(),/Пешка/)
    for(const p of [Ab,Bw]){
      assert.ok(!Object.values(await notes(p)).some(Boolean))
      assert.equal(await p.locator('#team-live').textContent(),'')
    }
    await snap(Aw,'ally-in-check')
    await open(Aw)
    await snap(Aw,'answer')
    await push(Aw,'yes')
    await between(Bb,'mine','p','yes')
    await snap(Bb,'agreed')
    assert.equal(await Aw.evaluate(()=>game.selection?.square),28)
    await play(Aw,'*','d5')
    await sync(pages,6)
    assert.ok(!(await notes(Bb)).mine)
    assert.match(await Bb.locator('#reserve-live').textContent(),/Пешка/)
    await snap(Bb,'delivered')
    await play(Bb,'@0','c6')
    await sync(pages,7)
    assert.doesNotMatch(await Aw.locator('#b-turn').textContent(),/Check/)
    await Promise.all([open(Bb),open(Aw)])
    await Promise.all([push(Bb,'r'),push(Aw,'b')])
    await between(Aw,'partner','r')
    await between(Bb,'partner','b')
    await Bb.locator('#locale').click()
    assert.match(await Bb.locator('#team-live').textContent(),/Bishop/)
    await Bb.locator('#locale').click()
    for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1440,900],[360,740]]){
      await Bb.setViewportSize({width:w,height:h})
      await Bb.waitForTimeout(180)
      await fit(Bb)
      await snap(Bb,'two-'+w)
      await open(Bb)
      await snap(Bb,'panel-'+w)
      await Bb.keyboard.press('Escape')
      await Bb.locator('#team-card').waitFor({state:'hidden'})
    }
    await open(Aw)
    await push(Aw,'withdraw')
    await between(Bb,'partner')
    await play(Bw,'b5','c6')
    await sync(pages,8)
    await play(Bb,'b7','c6')
    await sync(pages,9)
    await snap(Bb,'sent')
    assert.match(await Aw.locator('#reserve-live').textContent(),/Bishop/)
    await play(Ab,'d8','d5')
    await sync(pages,10)
    await play(Bw,'@0','d7')
    await sync(pages,11)
    await fit(Bb)
    await fit(Aw)
    console.log('Four people. Private requests, check, simultaneous cues, reply, delivery, drop and language switching passed')
  },5482)
}
