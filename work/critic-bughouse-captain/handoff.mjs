import {lab,log,move,setup,shot,state,wait} from './lab.mjs'
const mode=process.argv[2]||'full'
await lab('same','w',async({host:p})=>{
 await setup(p,'four','w',false)
 await move(p,'e2','e4','e4')
 await move(p,'d7','d5','d5')
 await move(p,'e4','d5','exd5')
 await p.keyboard.press('b')
 await wait(p,'#turn',/^B/)
 const detail=async()=>p.evaluate(()=>{
   const text=s=>document.querySelector(s)?.innerText
   const frame=document.querySelector('.parcel')
   const end=frame?.getAnimations()[0]?.effect?.getKeyframes().at(-1)?.transform?.match(/translate\(([0-9.-]+)px, ([0-9.-]+)px\)/)
   const other=document.querySelector('#other').getBoundingClientRect()
   const target=end&&[parseFloat(frame.style.left)+Number(end[1]),parseFloat(frame.style.top)+Number(end[2])]
   return {board:text('#turn'),mini:text('#switch-board'),onBoard:text('#my-pocket'),onMini:text('#b-reserve'),
    announced:text('#reserve-live'),glow:Array.from(document.querySelectorAll('.received'),n=>n.id),
    targetInMini:target&&target[0]>=other.left&&target[0]<=other.right&&target[1]>=other.top&&target[1]<=other.bottom}
 })
 log('At switch',await detail())
 await shot(p,mode+'-switch')
 await p.waitForTimeout(900)
 log('After flight',await detail())
 await shot(p,mode+'-after')
 await move(p,'f2','f3','f3')
 await move(p,'e7','e5','e5')
 await move(p,'g2','g4','g4')
 await move(p,'d8','h4','Qh4#')
 await p.locator('dialog.result[open]').waitFor()
 await shot(p,mode+'-mate')
 await p.keyboard.press('Escape')
 await p.keyboard.press('b')
 await p.waitForTimeout(400)
 await shot(p,mode+'-mate-other')
 log(await state(p))
},{full:mode==='full'?[0]:[],sizes:[{width:390,height:844}]})
