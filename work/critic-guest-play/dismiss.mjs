import {phones,setup,join,tap,act,nav,read,live,move,square,turn,settled} from './phone.mjs'
import assert from 'node:assert/strict'

async function dismiss(p,at,dialog){
  const pt=await p.evaluate(({at,dialog})=>{
    const {canvas,stage}=game.main
    const n=at.charCodeAt(0)-97+(Number(at[1])-1)*8
    const point=stage.where(n,0),rect=canvas.getBoundingClientRect()
    const x=rect.x+point.x,y=rect.y+point.y
    const card=document.querySelector(dialog).getBoundingClientRect()
    return {x,y,outside:x<card.left||x>card.right||y<card.top||y>card.bottom}
  },{at,dialog})
  assert.ok(pt.outside,'Need an exposed legal square')
  await p.touchscreen.tap(pt.x,pt.y)
  await p.locator(dialog+':popover-open').waitFor({state:'hidden'})
  await p.waitForTimeout(500)
  await settled(p)
}

await phones(async open=>{
  const h=await open(),invite=await setup(h,'online')
  const b=await join(await open(invite),'ru')
  const a=await join(await open(invite),'en')
  const w=await join(await open(invite),'ru')
  await act(h,'launch')
  await Promise.all([h,b,a,w].map(live))
  await move(h,'e2','e4')
  await move(a,'d7','d5')
  await move(h,'e4','d5')
  await move(a,'e7','e6')
  await move(h,'d5','e6')
  await move(w,'b1','c3')
  await turn(b)
  await tap(b,'.playable [data-drop="0"]')
  await tap(b,'#tray-open')
  await b.locator('#reserve-card:popover-open').waitFor()
  await dismiss(b,'a3','#reserve-card')
  const after=await read(b,'#last')
  if(after.includes('@'))await turn(w)
  console.log('Dismiss on a3, B White reads',await read(w,'#last'),'B Black reads',after)
  await nav(h,'room')
  assert.match(await read(h,'.room-now'),/1\. Nc3/)
  console.log('Host record',await read(h,'.room-now'))
  await act(h,'cancel')
  assert.equal(await b.locator('nav [data-do=undo]').isVisible(),false)
  assert.equal(after,'1. Nc3')
  if(await b.locator('[data-drop="0"]').getAttribute('aria-pressed')!=='true')
    await tap(b,'[data-drop="0"]')
  await square(b,'c6')
  await turn(w)
  assert.equal(await read(w,'#last'),'1… P@c6')
  // Also try the equivalent on a larger display with the signal popover.
  await a.setViewportSize({width:1024,height:720})
  await turn(a)
  await square(a,'f7',.25)
  await tap(a,'#ask-team')
  await a.locator('#team-card:popover-open').waitFor()
  await dismiss(a,'e6','#team-card')
  console.log('Dismiss on e6, A Black reads',await read(a,'#last'))
  assert.equal(await read(a,'#last'),'3. dxe6')
  if(!await a.locator('#player.picked').count())await square(a,'f7',.25)
  await square(a,'e6')
  await turn(h)
  assert.equal(await read(h,'#last'),'3… fxe6')

  // Enlarging the other board sets unrelated controls to inert. A tap
  // outside Team signals should close only the message card, not the preview.
  await tap(b,'#partner-expand')
  await tap(b,'#ask-team')
  await b.locator('#team-card:popover-open').waitFor()
  const target=await b.evaluate(()=>({
    cover:document.elementFromPoint(4,12)?.id,
    inert:document.querySelector('#pop-shield')?.inert,
  }))
  await b.touchscreen.tap(4,12)
  await b.locator('#team-card:popover-open').waitFor({state:'hidden'})
  await b.waitForTimeout(250)
  const expanded=await b.locator('#partner-expand').getAttribute('aria-expanded')
  console.log('Dismiss on enlarged partner board',target,'still enlarged',expanded)
  assert.equal(expanded,'true')
})
