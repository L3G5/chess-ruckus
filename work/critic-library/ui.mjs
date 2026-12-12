import {start,go,shot} from './start.mjs'
await start(async p=>{
 await go(p,{cheeky:true})
 await p.keyboard.press('l')
 await p.waitForSelector('#preview')
 await p.locator('[data-reel=captures]').click()
 await p.locator('[data-actor=q]').click()
 await p.locator('[data-clip="qxn-flirt"]').click()
 await p.evaluate(()=>{ const l=game.menu.library; l.load(l.clip,undefined,964) })
 for(const [width,height] of [[1280,800],[980,710],[768,1024],[740,1024],[412,867],[375,667],[320,568],[280,420],[932,430],[667,375],[568,320]]) {
   await p.setViewportSize({width,height})
   await p.waitForTimeout(250)
   console.log(width,height, await p.evaluate(()=>{
    const labels=['#cinema','.contents','.viewfinder','.transport','.takes-bar','#reel-cast','#reel-list','[data-film=vary]']
    const output=[]
    const view=document.querySelector('.contents').getBoundingClientRect()
    for(const key of labels) {
      const e=document.querySelector(key)
      const r=e.getBoundingClientRect()
      if(key==='.contents'||r.right>view.right+1||r.bottom>view.bottom+1||r.left<view.left-1||e.clientWidth<e.scrollWidth-1) output.push(key+': '+JSON.stringify([e.clientWidth-e.scrollWidth,e.clientHeight-e.scrollHeight,+(view.right-r.right).toFixed(),+(view.bottom-r.bottom).toFixed()]))
    }
    return output
   }))
   await shot(p,'ui-'+width)
 }
 await p.keyboard.press('Escape')
 await p.setViewportSize({width:320,height:568})
 await p.keyboard.press('l')
 await p.waitForTimeout(300)
 await shot(p,'intro')
 await p.keyboard.press('Escape')
 await p.evaluate(()=>{
   const first=game.match.push(0,{from:12,to:28},119)
   game.menu.rehearse(first)
 })
 await p.waitForTimeout(400)
 await shot(p,'replay')
},{isMobile:true,hasTouch:true})
