/** Compare the same beat across roles on the real theatre camera.
 * Run from the repository root with node work/ceremonies/review.mjs [style...] */
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { browser } from '../qa/browser.mjs'

const out = 'work/ceremonies/screens'
mkdirSync(out, { recursive:true })
const server = await createServer({
  configFile:false, cacheDir:'work/ceremonies/vite', logLevel:'error',
  server:{host:'127.0.0.1', port:5381, hmr:false, watch:null},
})
await server.listen()
let instance
try {
  instance = await browser()
  const page = await instance.newPage({viewport:{width:1280,height:800}})
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(() => window.game?.time > 30)
  await page.keyboard.press('l')
  await page.waitForSelector('#preview')
  const styles=process.argv.slice(2)
  for(const style of styles.length ? styles : ['court','festival','modern','medieval']){
    const result = await page.evaluate(({style,seed})=>{
      const l=game.menu.library, t=l.theatre
      l.pause()
      const sheet=document.createElement('canvas')
      const g=sheet.getContext('2d')
      const preview=document.getElementById('preview')
      const groups=[
        [['drop-p','drop-n','drop-b','drop-r','drop-q'],[.204,.32,.433,.60,.789,.886]],
        [['promote-q','promote-n','promote-b','promote-r'],[.646,.721,.825,.861,.893,.958]],
        [['castle960-king','castle960-rook','castle960'],[.138,.326,.455,.615,.691,.827]],
      ]
      const w=222,h=161,text=18
      sheet.width=groups[0][1].length*w
      sheet.height=groups.reduce((sum,[ids])=>sum+ids.length,0)*(h+text)
      g.fillStyle='#2e2020'
      g.fillRect(0,0,sheet.width,sheet.height)
      g.fillStyle='#f7d6be'
      g.font='14px sans-serif'
      const cw=preview.height*w/h,x=(preview.width-cw)/2
      let y=0
      for(const [ids,ticks] of groups){
        for(const id of ids){
          t.load(l.clips.find(c=>c.id===id),style,seed)
          for(const [i,at] of ticks.entries()){
            t.draw(at)
            g.fillText(id+'   '+at,w*i+6,y+14)
            g.drawImage(preview,x,0,cw,preview.height,w*i,y+text,w-1,h)
          }
          y+=text+h
        }
      }
      return sheet.toDataURL().split(',')[1]
    },{style,seed:Number(process.env.SEED??43)})
    writeFileSync(out+'/'+style+'.png',Buffer.from(result,'base64'))
    console.log(style,'saved')
  }
} finally {
  await instance?.close()
  await server.close()
}
