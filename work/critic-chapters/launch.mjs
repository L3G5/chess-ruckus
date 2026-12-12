import {browser} from '../qa/browser.mjs'
import {createServer} from 'vite'
import {mkdirSync, writeFileSync} from 'node:fs'
const prefix=process.env.COHORT?process.env.COHORT+"-":""
const where = name=>new URL(name,import.meta.url)
export const snap=(page,label)=>page.screenshot({path:where('screens/'+prefix+label+'.png').pathname,timeout:15000})
export const save=(name,out)=>writeFileSync(where(prefix+name+'.json'),JSON.stringify(out,null,2)+'\n')
export async function test(name,action,viewport={width:1120,height:775},lang='ru'){
  mkdirSync(where('screens/'),{recursive:true})
  const server=await createServer({cacheDir:where('vite/').pathname, server:{host:'127.0.0.1',port:0,hmr:false},logLevel:'error'})
  await server.listen()
  const b=await browser()
  const p=await b.newPage({viewport})
  const out={faults:[]}
  p.setDefaultTimeout(18000)
  p.on('pageerror',e=>out.faults.push(e.stack))
  p.on('console',m=>{if(m.type()==='error')out.faults.push(m.text().slice(0,125))})
  try {
    await p.goto(server.resolvedUrls.local[0]+'?lang='+lang)
    await p.waitForFunction(()=>!!window.game)
    await p.evaluate(async()=>{
      const {parseSquare,fromFen,createPosition} = await import('/work/chess/index.ts')
      const {rehearsal}=await import('/work/russian-comedy/serial-positions.ts')
      const {proposeChapter,recordedStory}=await import('/src/game/serial.ts')
      const {series,endings,dialogue,beatFor}=await import('/work/russian-comedy/serials.ts')
      const {Match}=await import('/src/game/match.ts')
      const {defaults}=await import('/src/game/options.ts')
      Object.assign(window,{parseSquare,fromFen,createPosition,rehearsal,proposeChapter,recordedStory,series,endings,dialogue,beatFor,Match,defaults})
      Object.defineProperty(game,'paused',{configurable:true,get(){return true}})
      window.advance=ms=>{
        game.time+=ms
        game.main.tick(game.time)
        game.partner?.tick(game.time)
        game.voice.tick(game.time)
      }
      window.complete=()=>{if(game.main.busy) advance(game.main.finalTime-game.time+.1)}
      window.finishLine=()=>{
        if(game.voice.current)advance(game.voice.speechEnd-game.time+1)
        if(game.voice.current)advance(game.voice.speechEnd-game.time+1)
        advance(1100)
      }
      window.initRun=(id,ending,custom={})=>{
        if(game.menu.open)game.menu.close()
        const {options,start,moves,seeds}=rehearsal(id,ending)
        game.begin({...options,sound:false,...custom},new Map(),[start])
        game.director.random=()=>0
        game.openingAt=0
        Object.assign(window,{moves,seeds})
      }
      window.step=(i,board=0)=>{
        game.perform(board,moves[i],seeds[i])
        const t=game.match.turns.at(-1)
        const proposed=proposeChapter(game.match.turns,t,game.options)
        const before=!!game.main.motion?.waiting
        complete()
        return {san:t.result.san,proposed:proposed?.steps.at(-1)?.moment,scene:t.scene?.serial?.steps.at(-1)?.moment,
         accepted:recordedStory(t,game.options)?.steps.at(-1)?.moment,remarks:t.remarks?.length,
         heard:proposed&&game.director.heard.has(dialogue(proposed.id,proposed.steps.at(-1).moment)[1]),
         cooldown:+(game.voice.cooldown-game.time).toFixed(1),active:!!game.voice.current,before}
      }
    })
    await action(p,out)
  }catch(e){
    out.faults.push(String(e))
    await snap(p,name+'-unexpected').catch(()=>{})
    throw e
  }finally{
    save(name,out)
    await b.close()
    await server.close()
    console.log(name,out.faults)
  }
}
