import { createServer } from 'vite'
import { browser } from '../qa/browser.mjs'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { project } from './project.mjs'

const root=resolve('work/ru-luggage')
const tag=process.argv[2]||'now'
mkdirSync(root+'/screens',{recursive:true})
process.env.TMPDIR=root+'/.cache/session'
mkdirSync(process.env.TMPDIR,{recursive:true})
const server=await createServer({configFile:false,cacheDir:root+'/.cache',server:{
  host:'127.0.0.1',port:5642,strictPort:true,hmr:false,watch:null},logLevel:'error'})
const styles=(process.env.STYLES||'medieval,modern,court,festival').split(',')
const times=(process.env.TIMES||'.31,.45,.57,.69,.84').split(',').map(Number)
const sizes=(process.env.SIZES||'1440,390').split(',').map(Number)
const scenes=(process.env.SCENES||'library,board').split(',')
const topics=(process.env.TOPICS||'check,mate').split(',')
const moving=Boolean(process.env.MOVING)
const seed=Number(process.env.SEED||42)
let b
try{
  await server.listen()
  b=await browser()
  const page=await b.newPage({hasTouch:true,locale:'en-US'})
  page.on('pageerror',e=>console.error(e.message))
  page.setDefaultTimeout(45000)
  await page.goto(server.resolvedUrls.local[0]+'?lang='+(process.env.RU?'ru':'en'))
  await page.waitForFunction(()=>window.game?.time>0)
  for(const scene of scenes){
    for(const width of sizes){
      await page.setViewportSize({width,height:width>700?900:844})
      await page.waitForTimeout(210)
      if(scene==='library'){
        await page.keyboard.press('l')
        await page.locator('#preview').waitFor()
        await page.evaluate(()=>game.menu.library.pause())
        await page.keyboard.press('f')
        await page.waitForTimeout(150)
      }
      for(const style of styles)for(const topic of topics){
        const mate=topic==='mate'
        const name=[tag,scene,moving?'pan':'front',width,style,topic].join('-')
        const info=await page.evaluate(async({style,scene,mate,seed})=>{
          if(scene==='library'){
            const v=game.menu.library
            v.style=style
            document.querySelector('#try-style').value=style
            const clip=v.clips.find(c=>c.ensemble===0&&(c.answer==='mate')===mate)
            v.load(clip,undefined,seed,false,mate?0:2,0)
            v.pause()
            window.shot=v.theatre.stage
            window.lead=v.theatre.cast.lead.id
            window.advance=(t,moving)=>{
              v.seek(t)
              if(moving)v.theatre.matchFraming({angle:-.55+1.08*t,tilt:.34+.53*t,scale:1.07})
              v.theatre.settle(Infinity)
            }
            return v.theatre.clip.id
          }
          const {play,createPosition,legalMoves}=await import('/work/chess/index.ts')
          const sq=s=>s.charCodeAt(0)-97+(+s[1]-1)*8
          const move=(p,uci)=>legalMoves(p).find(m=>m.from===sq(uci)&&m.to===sq(uci.slice(2)))
          let p=createPosition('standard')
          for(const uci of (mate?['f2f3','e7e5','g2g4']:['b1c3','g8f6','c3d5','a7a6']))p=play(p,move(p,uci)).position
          Object.defineProperty(game,'paused',{configurable:true,get:()=>true})
          game.begin({...game.options,players:'local',side:'w',style,variant:'standard',turnBoard:false,sound:false,
            speed:'normal',frequency:'often'},new Map(),[p])
          game.director.random=()=>0
          game.perform(0,move(p,mate?'d8h4':'d5f6'),1)
          const {start,duration}=game.main.motion
          window.shot=game.main.stage
          function tick(time){game.time=time;game.main.tick(time);game.voice.tick(time)}
          tick(start+duration+.001)
          const take=game.main.company
          if(take?.take!==0||take.mate!==mate)throw new Error('Train missed')
          window.lead=take.actor
          window.advance=(t,moving)=>{
            if(moving)shot.orient(.26-1.04*t,.72+.45*t,1.08)
            tick(take.start+take.duration*t)
          }
          return game.match.turns.at(-1).result.san
        },{style,scene,mate,seed})
        console.log(name,info)
        for(const t of times){
          await page.evaluate(({t,moving})=>window.advance(t,moving),{t,moving})
          const row=await page.evaluate(project)
          console.log(t,JSON.stringify(row))
          if(!process.env.NOSNAP)await page.screenshot({path:root+'/screens/'+name+'-'+Math.round(t*1000)+'.png'})
        }
        if(scene==='board')await page.evaluate(()=>advance(1.01,false))
      }
      if(scene==='library'){
        await page.keyboard.press('Escape')
        await page.keyboard.press('Escape')
        await page.locator('#preview').waitFor({state:'hidden'})
      }
    }
  }
}finally{await b?.close();await server.close()}
