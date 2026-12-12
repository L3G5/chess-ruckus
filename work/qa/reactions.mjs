import { launch, go, click } from '../critic-play/lab.mjs'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const out='work/qa/screens/'
mkdirSync(out,{recursive:true})

const positions={
  block:['rnbqkbnr/pppp1ppp/8/4p3/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2','e4','e5'],
  attack:['rnbqkbnr/ppp1pppp/8/3p4/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 2','e4','d5'],
  royal:['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2','Qe2','e7'],
}

await launch(async p=>{
  await p.keyboard.press('n')
  await p.locator('button[data-tab="comedy"]').click()
  const toggle=p.locator('[name=zoomAntics]')
  assert.equal(await toggle.isChecked(),false)
  await toggle.check()
  await p.keyboard.press('Escape')
  assert.equal(await p.evaluate(()=>game.options.zoomAntics),false)
  await p.locator('[data-do="settings"]').click()
  await toggle.check()
  await p.locator('button[data-tab="comedy"]').click()
  assert.equal(await toggle.isChecked(),true)
  await p.locator('button[data-do="apply"]').click()
  assert.equal(await p.evaluate(()=>game.options.zoomAntics),true)

  for(const [name,style,side,interrupt,width=1280,height=800,speed='normal',active=true,cheeky=false] of [
    ['block','modern','b','select'],
    ['attack','medieval','b','select',390,844],
    ['block','court','w','end',390,844],
    ['royal','medieval','w','end',390,844],
    ['royal','festival','w','undo',1280,720,'normal',true,true],
    ['attack','court','w','orbit',320,568],
    ['attack','court','w','skip',1280,800,'reduced'],
    ['attack','court','w','skip',1280,800,'fast'],
    ['attack','court','w','skip',1280,800,'normal',false],
  ]) {
    const [fen,move,selected]=positions[name]
    await p.setViewportSize({width,height})
    await go(p,{style,side,speed,autoZoom:false,zoomAntics:active,cheeky,frequency:'often'},[fen],{noJobs:true,zoom:1.12,yaw:side==='b'?Math.PI:0})
    const row=await p.evaluate(({move,side,cheeky})=>{
      const view=stage.view
      game.director.random=()=>0
      const next=game.match.legal.find(m=>rules.play(game.match.home,m).san===move)
      if(!next)throw Error('Missing '+move)
      game.play(0,next)
      game.jobs=[]
      const at=game.main.finalTime+1
      game.time=at
      game.main.tick(at)
      const turn=game.match.turns[0]
      const zoom=game.main.watchingAntics
      const later=at+(game.main.ends-at)*(turn.scene?.stunt?.kind==='slap'?.42:.35)
      game.time=later
      game.main.tick(later)
      game.voice.tick(later)
      const caption=document.querySelector('#bubble')
      game.disposed=true
      return {zoom,kind:turn.scene?.stunt?.kind,active:game.main.tracking,
        view,busy:game.main.busy,caption:!caption.hidden,detached:caption.classList.contains('detached'),
        line:caption.textContent,expected:turn.scene?.lines[0]?.text,
        clipped:game.main.canvas.classList.contains('closeup'),remaining:game.main.ends-later,buttons:!!game.match.playersTurn}
    },{move,side,cheeky})
    const expected=interrupt!=='skip'
    assert.equal(row.kind,name==='royal'?cheeky?'rude':'mock':'slap')
    assert.equal(row.zoom,expected)
    assert.equal(row.active,expected)
    assert.equal(row.busy,false)
    assert.equal(row.clipped,expected)
    if(expected){
      assert.equal(row.caption,!!row.expected,JSON.stringify(row))
      if(row.caption)assert.ok(row.detached&&row.line.endsWith(row.expected),JSON.stringify(row))
    }
    await p.waitForTimeout(255)
    if(expected)await p.screenshot({path:out+'reaction-'+name+'-'+style+'-'+side+'-'+interrupt+'.png',animations:'disabled'})
    await p.evaluate(()=>{game.disposed=false})
    if(interrupt==='select'){
      assert.equal(row.buttons,true)
      const pointer=await click(p,selected,.15)
      assert.equal(await p.evaluate(()=>rules.squareName(game.selection.square)),selected,JSON.stringify(pointer))
    }
    if(interrupt==='undo')await p.keyboard.press('u')
    if(interrupt==='orbit')await p.keyboard.press('r')
    const result=await p.evaluate(({interrupt})=>{
      const released=!game.main.watchingAntics
      game.time=Math.max(game.main.ends,game.time)+2
      game.main.tick(game.time)
      game.voice.tick(game.time)
      const {view,heading}=stage
      const restored={view,heading,tracking:game.main.tracking,released,className:game.main.canvas.className}
      requestAnimationFrame(game.loop)
      return restored
    },{interrupt})
    assert.equal(result.tracking,false)
    assert.doesNotMatch(result.className,/closeup/)
    if(['undo','orbit','select'].includes(interrupt))assert.equal(result.released,true)
    if(interrupt!=='orbit')assert.deepEqual(result.view,row.view)
    assert.equal(result.heading,result.view.yaw)
    console.log(name,style,side,interrupt,speed,'passed')
  }
})
