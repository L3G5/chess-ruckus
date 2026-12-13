import {visit,setup,square,screenshot,save,seek} from './lab.mjs'
await visit(async({url,open,issues})=>{
 const p=await open('ru','phone')
 const rows=[]
 for (const role of ['n','b','r','q']){
   await p.goto(url+'?clip=promote-'+role+'&set=court&take=18498&lang=ru')
   await p.locator('#watch').waitFor()
   await p.waitForTimeout(370)
   await screenshot(p,'poster-updated-'+role)
   rows.push({mode:'link',role,at:await p.locator('#playhead').inputValue()})
 }
 await p.keyboard.press('Escape')
 const opening=['b2b4','a7a5','b4a5','h7h6','a5a6','h6h5','a6b7','h5h4']
 await setup(p,{opening,options:{speed:'reduced'},seed:18498})
 await square(p,'b7')
 await square(p,'a8')
 await p.locator('[data-do=promote-n]').tap()
 await p.waitForFunction(()=>!game.main.busy)
 await p.locator('#last').tap()
 await p.locator('#playhead').waitFor()
 await p.waitForTimeout(300)
 const at=Number(await p.locator('#playhead').inputValue())
 const times=await p.evaluate(async at=>{
   const {actionTime,clockTime}=await import('/work/choreography/timing.ts')
   return {pose:actionTime(at/1000,true),alternative:Math.round(clockTime(.88,true)*1000)}
 },at)
 await screenshot(p,'poster-reduced-n')
 await seek(p,times.alternative)
 await screenshot(p,'poster-reduced-n-adjust')
 rows.push({mode:'reduced',role:'n',at,...times})
 console.log(rows)
 save('posters',{rows,issues})
})
