import {browser} from '../qa/browser.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {createServer} from 'vite'
const dir='work/perception/screens/'
mkdirSync(dir,{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5317,hmr:false,watch:null},logLevel:'warn'})
await server.listen()
const b=await browser()
try {
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.on('pageerror',e=>console.log(e))
 await p.goto(server.resolvedUrls.local[0])
 await p.waitForFunction(()=>window.game?.time>50)
 await p.waitForLoadState('networkidle')
 await p.keyboard.press('l')
 await p.waitForSelector('#preview')
 await p.locator('[data-reel=moves]').click()
 await p.locator('[data-actor=p]').click()
 await p.locator('[data-clip=p0]').click()
 await p.locator('[data-film=queue]').click()
 await p.waitForFunction(()=>game.menu.library.clip.id==='p1')
 await p.waitForFunction(()=>game.menu.library.position===1)
 await p.screenshot({path:dir+'playlist-gap.png'})
 const result=await p.evaluate(()=>{
  const l=game.menu.library
  l.pause();l.playMode()
  const c=l.theatre.stage.canvas
  const {width:w,height:h}=c
  const a=document.createElement('canvas')
  a.width=w*3;a.height=h*5
  const g=a.getContext('2d')
  g.fillStyle='#291e17'
  g.fillRect(0,0,a.width,a.height)
  g.fillStyle='#ffe4a8';g.font='12px sans-serif'
  const rows=[]
  for(const [j,id] of ['p0','p2','p4','p7','p8'].entries()){
    const clip=l.clips.find(clip=>clip.id===id)
    l.theatre.load(clip,'court',43)
    const duration=l.theatre.duration
    rows.push({id,name:clip.name,duration})
    for(const [i,t] of [.35,.54,1].entries()){
      l.theatre.draw(t)
      g.drawImage(c,w*i,h*j,w-1,h-1)
      g.fillText(clip.name+'  '+Math.round(t*100)+'%',w*i+5,h*j+18)
    }
  }
  return {rows,img:a.toDataURL().split(',')[1]}
 })
 console.log(result.rows)
 writeFileSync(dir+'preview-endings.png',Buffer.from(result.img,'base64'))
}finally{await b.close();await server.close()}
