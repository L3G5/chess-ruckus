// Inspect the expanded board after a Russian and English swap in a full room.
// For each orientation check the actual 3D projections against the topmost
// DOM nodes. A visible canvas alone does not guarantee a clear corner.
import assert from 'node:assert/strict'
import {lab,portrait,land,tap,press,nav,ready,playing,seat,create,shot,wait} from './lab.mjs'

async function inspectBoard(p,width,height){
  await p.setViewportSize({width,height})
  await wait(p,()=>{
    const {stage,canvas}=game.partner
    const bounds=canvas.getBoundingClientRect()
    return bounds.width>0&&bounds.height>0&&Math.abs(stage.width-bounds.width)<1&&Math.abs(stage.height-bounds.height)<1
  })
  const lang=await p.locator('html').getAttribute('lang')
  const file='after-expanded-'+lang+'-'+width+'x'+height
  await shot(p,file)
  const metrics=await p.evaluate(()=>{
    const {canvas,stage}=game.partner
    const r=canvas.getBoundingClientRect()
    const covered=[]
    for(let i=0;i<64;i++){
      const {x,y}=stage.where(i)
      const top=document.elementFromPoint(x+r.x,y+r.y)
      if(top!==canvas)covered.push(String.fromCharCode(97+(i%8))+(1+(i>>3)))
    }
    const issues=[]
    const areas=['#ask-team','#partner>header b','#b-turn','#partner-expand'].map(selector=>{
      const node=document.querySelector(selector)
      const box=node.getBoundingClientRect()
      if(!box.width||!box.height||box.bottom>r.top+1||box.left<0||box.right>innerWidth||
         node.scrollWidth>node.clientWidth+1&&node.clientWidth>0)issues.push(selector)
      return {box,selector}
    })
    for(let i=0;i<areas.length;i++){
      const {box:a,selector}=areas[i]
      for(const {box:b,selector:other} of areas.slice(i+1)){
        if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&
           Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)issues.push(selector+' overlaps '+other)
      }
    }
    return {covered,issues}
  })
  assert.deepEqual(metrics.covered,[],file+' must expose all 64 square centers')
  assert.deepEqual(metrics.issues,[],file+' must keep the header labels clear of the buttons and board')
  console.log(file,'All 64 squares and header items clear.')
}

await lab(async({open})=>{
  const h=await open('ru',land)
  const link=await create(h,'bughouse','four')
  async function join(lang,size,where){
    const g=await open(lang,size,link)
    await press(g,'apply')
    await seat(g,where)
    return g
  }
  const t=await join('en',portrait,'Bb')
  const x=await join('ru',portrait,'Ab')
  await join('en',land,'Bw')
  await ready(h,4)
  await press(t,'swap-Ab')
  await x.locator('.seat-change').waitFor()
  await shot(t,'fixed-swap-send')
  await shot(x,'fixed-swap-receive')
  for(const player of [t,x])assert(await player.locator('.seat-change strong svg').isVisible())
  await tap(x,'[data-do^="accept-"]')
  await seat(t,'Ab')
  await seat(x,'Bb')
  await press(h,'launch')
  await Promise.all([h,t,x].map(playing))
  for(const p of [h,t]){
    await tap(p,'#partner-expand')
    for(const [w,h] of [[568,320],[667,293],[667,375],[667,376],[844,390],[320,568],[360,640],[361,640],[375,667],[390,844],[1280,800]]){
      await inspectBoard(p,w,h)
    }
    await tap(p,'#partner-expand')
  }
  await t.setViewportSize(portrait)
  await h.reload()
  await h.locator('#join-code').waitFor()
  await nav(x,'room')
  await x.locator('dialog [data-do=retry]').waitFor()
  await shot(x,'fixed-four-no-link')
  assert.equal(await x.locator('.room-seat,.room-title').count(),0)
  await press(x,'leave')
  await shot(x,'fixed-four-leave')
  assert.match(await x.locator('.contents').innerText(),/Попросите ведущего/)
  await press(x,'cancel')
  await nav(t,'room')
  await press(t,'leave')
  await shot(t,'fixed-four-leave-en')
  assert.match(await t.locator('.contents').innerText(),/Ask the host/)
  await press(t,'cancel')
  await press(h,'resume')
  await ready(h,4)
  await ready(x,4)
  await seat(t,'Ab')
  await seat(x,'Bb')
  await shot(x,'fixed-four-recovered')
})
