import {visit,setup,square,screenshot,save} from './lab.mjs'
await visit(async({open,issues})=>{
  const p=await open('en','phone')
  const runs=[]
  await p.evaluate(()=>{
    window.log=[]
    for(const event of ['pointerdown','pointerup','touchend','click'])document.addEventListener(event,e=>{
      log.push([event,e.target.id||e.target.tagName,e.target.closest('button')?.dataset.do,e.clientX,e.clientY,document.querySelector('#modal').open])
    },true)
  })
  for(const [w,h,head] of [[390,844,.6],[390,844,1],[430,932,.55],[360,740,.8],[320,768,.7],[390,920,.7]]){
    await p.setViewportSize({width:w,height:h})
    await setup(p,{opening:['h2h3','b7b5','a2a4','b5a4','h3h4','a4a3','h4h5','a3b2','h5h6']})
    await p.waitForTimeout(320)
    await p.evaluate(()=>log.length=0)
    await square(p,'b2')
    await p.locator('#board').tap({position:await p.evaluate(head=>stage.where(2,head),head)})
    await p.waitForTimeout(340)
    const info=await p.evaluate(()=>({log:[...log],state:game.match.turns.at(-1).result.san,open:game.menu.open}))
    console.log(w,h,head,JSON.stringify(info))
    const name='black-right-'+w+'-'+h+'-'+head
    runs.push({name,...info})
    await screenshot(p,name)
    if(info.open)await p.keyboard.press('Escape')
    save('black-right',{runs,issues})
  }
})
