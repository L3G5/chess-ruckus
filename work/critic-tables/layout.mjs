import {lab,start,shot,ready,stamp,move,key,resize} from './lab.mjs'
const screens=[[320,568],[360,640],[375,667],[390,844],[428,926],[568,320],[640,360],[667,375],[844,390],[896,414],[930,430],[768,1024],[820,1180],[1024,768],[1280,720],[1104,625],[960,640],[1280,800],[960,800]]
await lab(async({add})=>{
 const p=await add(undefined,390,844)
 await start(p,'local','four','w',true)
 for(const [from,to] of [['e2','e4'],['d7','d5'],['e4','d5'],['d8','d5']])await move(p,from,to)
 await key(p,'b');await ready(p)
 for(const [from,to] of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']])await move(p,from,to)
 await ready(p)
 const report=[]
 for(const [w,h] of screens){
   await resize(p,w,h)
   await p.waitForTimeout(270)
   const r=await p.evaluate(()=>{
     const box=e=>e.getBoundingClientRect(),name=e=>e.id||e.dataset.do||e.className||e.tagName
     const active=Array.from(document.querySelectorAll('button,#turn,#other,#board,.person,#my-pocket,#them-pocket')).filter(e=>!!box(e).height&&!!box(e).width)
     const inside=e=>{const r=box(e),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t===e||e.contains(t)}
     const occluded=active.filter(e=>e.tagName==='BUTTON'&&!inside(e)).map(name)
     const overflow=active.filter(e=>e.clientWidth+2<e.scrollWidth||e.clientHeight+2<e.scrollHeight).map(name)
     const offscreen=active.filter(e=>{const r=box(e);return r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5}).map(name)
     const overlaps=[]
     for(const a of active)for(const b of active){
        if(a===b||a.contains(b)||b.contains(a)||name(a)>name(b))continue
        const r=box(a),s=box(b)
        const x=Math.min(r.right,s.right)-Math.max(r.left,s.left),y=Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top)
        if(x>3&&y>3)overlaps.push([name(a),name(b),Math.round(x),Math.round(y)])
     }
     const small=active.filter(e=>e.tagName==='BUTTON'&&(box(e).height<23||box(e).width<23)).map(name)
     return {occluded,overflow,offscreen,overlaps,small,slots:[...document.querySelectorAll('#player,#opponent')].map(e=>e.innerText)}
   })
   if(r.occluded.length||r.offscreen.length||r.overlaps.some(pair=>!pair.includes('other'))||[320,568,960].includes(w)){
     report.push({w,h,...r})
     await shot(p,'check-'+w+'-'+h)
   }
 }
 stamp('Layout',JSON.stringify(report))
 stamp('Partner reserve',await p.locator('#partner').ariaSnapshot())
 stamp('Opponent reserve',await p.locator('#them-pocket').ariaSnapshot())
 stamp('Our reserve',await p.locator('#my-pocket').ariaSnapshot())
},5569)
