import {createServer} from 'vite'
import {browser} from '../qa/browser.mjs'
import { mkdir,writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const base=fileURLToPath(new URL('.',import.meta.url))
await mkdir(base+'screens',{recursive:true})
export async function run(f,{width=390,height=844,locale='ru-RU'}={}){
  const server=await createServer({cacheDir:base+'vite',server:{host:'127.0.0.1',port:0,watch:null,hmr:false},logLevel:'error'})
  let driver
  try{
    await server.listen()
    driver=await browser(['--enable-unsafe-swiftshader'])
    const page=await driver.newPage({viewport:{width,height},isMobile:driver.browserType().name()!=='firefox',hasTouch:true,locale})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>!!window.game&&!game.main.dirty)
    assert.equal(await page.locator('#turn').innerText(),locale==='ru-RU'?'Ваш ход':'Your move')
    await page.evaluate(()=>{
      const events=window.events=[]
      let prev
      function update(){
        const el=q=>document.querySelector(q), txt=q=>el(q)?.innerText
        const t=game.match.turns.at(-1)
        const row={
          n:game.match.turns.length, san:t?.result.san,
          busy:game.main.busy,zoom:game.main.tracking, paused:game.paused,
          action:game.main.motion?.duration, reaction:t?.reaction, routine:t?.routine,
          turn:el('#skip').hidden?txt('#turn'):txt('#skip'),
          spoken:el('#bubble').hidden?'':txt('#bubble'),last:txt('#last'),
          clip:txt('#clip-name'), label:txt('#billing'),
          speech:t?.remarks?.length,
          selected:game.selection?.square
        }
        const key=JSON.stringify(row)
        if(key!==prev)events.push({at:Math.round(game.time),...row})
        prev=key
        requestAnimationFrame(update)
      }
      requestAnimationFrame(update)
    })
    const shot=async(name)=>page.screenshot({path:base+'screens/'+name+'.png'})
    const save=async(name)=>writeFile(base+'screens/'+name+'.json',JSON.stringify(await page.evaluate(()=>events),null,2)+'\n')
    await f(page,shot,save)
    assert.deepEqual(errors,[])
  }finally{
    await driver?.close()
    await server.close()
  }
}

export async function load(page,score='',options={},fen){
  return page.evaluate(async({score,options,fen})=>{
    const {parseSquare,legalMoves,fromFen,toFen}=await import('/work/chess/index.ts')
    const g=game
    g.begin({...g.options,...options},new Map(),fen?[fromFen(fen)]:undefined)
    g.openingAt=0
    g.voice.hide()
    for(const pair of score.split(' ').filter(Boolean)){
      const [from,to]=[parseSquare(pair.slice(0,2)),parseSquare(pair.slice(2,4))]
      const m=legalMoves(g.match.home).find(m=>m.from===from&&m.to===to&&m.promotion===pair[4])
      if(!m)throw new Error('Illegal fixture move '+pair)
      g.match.push(0,m,401+g.match.turns.length)
    }
    g.apply(g.options,new Map(),true)
    return toFen(g.match.home)
  },{score,options,fen})
}

export async function waitTurn(page,ply=0){
  await page.waitForFunction(n=>game.match.turns.length>=n&&!game.main.busy&&!game.paused&&game.match.playersTurn&&!game.main.tracking&&!game.main.dirty,ply)
}

export async function tap(page,square,height=0){
  const {x,y}=await page.evaluate(({square:[file,rank],height})=>{
    const {x,y}=stage.where('abcdefgh'.indexOf(file)+8*(Number(rank)-1),height)
    const rect=document.querySelector('#board').getBoundingClientRect()
    return {x:x+rect.x,y:y+rect.y}
  },{square,height})
  await page.touchscreen.tap(x,y)
}

export async function play(page,uci,afterPick){
  await waitTurn(page)
  const from=uci.slice(0,2), to=uci.slice(2,4)
  const count=await page.evaluate(()=>game.match.turns.length)
  await tap(page,from)
  assert.equal(await page.evaluate(()=>game.selection?.square),'abcdefgh'.indexOf(from[0])+8*(Number(from[1])-1))
  if(afterPick)await afterPick()
  await tap(page,to)
  await page.waitForFunction(n=>game.match.turns.length>n,count)
  return count+1
}
