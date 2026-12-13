import { preview } from 'vite'
import { browser } from '../qa/browser.mjs'
import { resolve } from 'node:path'
const path='work/critic-load/screens/'
const v=await preview({base:'/chess-ruckus/',build:{outDir:resolve(path,'dist')},preview:{host:'127.0.0.1',port:5380},logLevel:'warn'})
const b=await browser()
const root=v.resolvedUrls.local[0]
try{
 const p=await b.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
 await p.route(/^https?:/,r=>r.request().url().startsWith(root)?r.continue():r.abort())
 await p.goto(root+'?lang=ru',{waitUntil:'domcontentloaded'})
 await p.locator('#turn').waitFor()
 for(const style of ['festival','modern','court']){
   await p.keyboard.press('c')
   await p.locator('[data-tab=sets]').click()
   await p.locator('[data-value='+style+']').click()
   await p.locator('[data-do=apply]').click()
   await p.waitForLoadState('networkidle')
   for (const [width,height] of [[320,568],[360,800],[375,812],[390,844],[393,873],[412,915],[280,653],[360,900],[320,744]]){
    await p.setViewportSize({width,height})
    const px=await p.evaluate(()=>{
      const rect=q=>document.querySelector(q).getBoundingClientRect()
      const tools=rect('.view-tools').left
      const getText=q=>{let range=new Range();range.selectNodeContents(document.querySelector(q));return range.getBoundingClientRect().right}
      return {textEdge:Math.round(Math.max(getText('#opponent h2'),getText('#opponent p'))-tools),panelEdge:Math.round(rect('#opponent .player-data').right-tools)}
    })
    if(px.panelEdge>0)console.log({style,width,height,...px})
    if(px.textEdge>0)await p.screenshot({path:path+'overlap-'+style+'-'+width+'x'+height+'.png'})
   }
 }
}finally{await b.close();await v.close()}
