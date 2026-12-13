import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {lab,log,move,nav,setup,wait} from '../critic-bughouse-captain/lab.mjs'

const reduced=process.argv.includes('reduced')
const desktop=process.argv.includes('desktop')
const ru=process.argv.includes('ru')
const mode=[reduced?'reduced':'full',desktop?'desk':'phone',ru?'ru':'en'].join('-')
const viewport=desktop?{width:1365,height:768}:{width:390,height:844}
const folder='work/room-handoff/screens/'
mkdirSync(folder,{recursive:true})
await lab('same','w',async({host:p})=>{
  if(ru)await nav(p,'locale')
  await setup(p,'four','w',false)
  await move(p,'e2','e4','e4')
  await move(p,'d7','d5','d5')
  // Read the receiving board in the same rendering cycle as the
  // switch. A second WebDriver round trip can outlast the whole arc.
  await p.evaluate(()=>{
    const inspect=()=>{
      const check=mini=>{
        const pocket=document.querySelector('#pockets > [data-color="b"]')
        const target=mini?document.querySelector('#other'):pocket
        const token=document.querySelector('.parcel')
        const motion=token?.getAnimations()[0]
        const end=motion?.effect.getKeyframes().at(-1)
        const shift=end?new DOMMatrix(end.transform):undefined
        const rect=target.getBoundingClientRect()
        const d=shift?Math.hypot(
          parseFloat(token.style.left)+shift.m41-rect.left-rect.width/2,
          parseFloat(token.style.top)+shift.m42-rect.top-rect.height/2):null
        return {announcement:document.querySelector('#reserve-live').textContent,
          marks:[...document.querySelectorAll('.received')].map(x=>x.id),
          target:mini?'partner':pocket.id,d,flights:document.querySelectorAll('.parcel').length,
          duration:motion?.effect.getTiming().duration}
      }
      const first=check(false)
      const change=document.querySelector('#switch-board')
      change.click()
      const second=check(true)
      change.click()
      return [first,second,check(false)]
    }
    const turn=document.querySelector('#turn')
    window.receipt=new Promise((resolve,reject)=>{
      const watch=new MutationObserver(()=>{
        if(!/^B/.test(turn.textContent))return
        watch.disconnect()
        try{resolve(inspect())}catch(error){reject(error)}
      })
      watch.observe(turn,{childList:true,subtree:true,characterData:true})
    })
  })
  await move(p,'e4','d5','exd5')
  await p.keyboard.press('b')
  await wait(p,'#turn',/^B/)
  const observed=await p.evaluate(()=>window.receipt)
  function verify(r){
    log(mode,r)
    assert.match(r.announcement,/B .+ (Pawn|Пешка|пешка)/u)
    assert.deepEqual(r.marks,[r.target])
    assert.equal(r.flights,+!reduced)
    if(!reduced)assert.ok(r.d!==null&&r.d<1,'wrong parcel endpoint')
    return r
  }
  const [first,second,third]=observed.map(verify)
  if(!reduced){
    assert.ok(first.duration>=second.duration&&second.duration>=third.duration)
    assert.ok(first.duration<=810)
  }
  // The stamp must disappear on its original schedule even after a
  // rapid return, with no duplicate accessibility announcement.
  await p.locator('.parcel').waitFor({state:'detached',timeout:2400})
  await p.screenshot({path:folder+mode+'-back.png'})
  await p.locator('.received').first().waitFor({state:'detached',timeout:2400})
  assert.equal(await p.locator('#reserve-live').textContent(),first.announcement)
  log(mode,'deliveries followed three board changes and expired')
},{full:reduced?[]:[0],sizes:[viewport]})
